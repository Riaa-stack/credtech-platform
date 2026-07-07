from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import Officer, User
from app.models.application import LoanApplication
from app.models.scoring import ScoringResult
from app.models.officer_decision import OfficerDecision
from app.models.notification import Notification, notify
from app.models.audit import log_action
from app.auth.security import verify_password, create_access_token
from app.auth.deps import get_current_officer
from app.schemas.officer import OfficerLoginRequest, OfficerOut, DecisionRequest
from app.schemas.auth import TokenResponse

router = APIRouter(prefix="/officer", tags=["officer"])


@router.post("/login", response_model=TokenResponse)
def officer_login(body: OfficerLoginRequest, db: Session = Depends(get_db)):
    """Separate entry point from borrower login, per spec Section 0/5 —
    never mixed into the borrower signup path."""
    officer = (
        db.query(Officer)
        .filter((Officer.employee_id == body.identifier) | (Officer.email == body.identifier))
        .first()
    )
    if not officer or not verify_password(body.password, officer.password_hash):
        raise HTTPException(401, "Incorrect credentials.")
    if not officer.is_active:
        raise HTTPException(403, "Officer account is inactive.")
    token = create_access_token(subject=officer.id, scope="officer")
    return TokenResponse(access_token=token, scope="officer")


@router.get("/me", response_model=OfficerOut)
def me(current_officer: Officer = Depends(get_current_officer)):
    return current_officer


@router.get("/queue")
def applicant_queue(
    risk_band: Optional[str] = Query(None),
    branch_id: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    human_review_only: bool = Query(False),
    current_officer: Officer = Depends(get_current_officer),
    db: Session = Depends(get_db),
):
    """Filterable applicant queue (risk band, category, branch) per spec
    Section 2."""
    q = (
        db.query(LoanApplication, ScoringResult, User)
        .join(User, User.id == LoanApplication.user_id)
        .outerjoin(
            ScoringResult,
            ScoringResult.application_id == LoanApplication.id,
        )
    )
    if branch_id:
        q = q.filter(LoanApplication.branch_id == branch_id)
    if category:
        q = q.filter(LoanApplication.borrower_category == category)

    rows = q.order_by(LoanApplication.created_at.desc()).all()

    # Keep only the latest scoring result per application
    latest_by_app = {}
    for app, score, user in rows:
        prev = latest_by_app.get(app.id)
        if prev is None or (score and score.created_at > prev[1].created_at if prev[1] else True):
            latest_by_app[app.id] = (app, score, user)

    items = []
    for app, score, user in latest_by_app.values():
        if risk_band and (not score or score.risk_band != risk_band):
            continue
        if human_review_only and (not score or not score.requires_human_review):
            continue
        items.append({
            "application_id": app.id,
            "user_name": user.name,
            "borrower_category": app.borrower_category,
            "category_config": app.category_config,
            "document_level": app.document_level,
            "risk_band": score.risk_band if score else None,
            "risk_probability": score.risk_probability if score else None,
            "requires_human_review": score.requires_human_review if score else None,
            "status": app.status,
            "branch_id": app.branch_id,
            "created_at": app.created_at.isoformat(),
        })
    return {"count": len(items), "items": items}


@router.get("/applications/{application_id}")
def applicant_detail(
    application_id: str,
    current_officer: Officer = Depends(get_current_officer),
    db: Session = Depends(get_db),
):
    """Full explainability + confidence breakdown + recommended terms for
    one applicant, plus prior officer decisions."""
    application = db.query(LoanApplication).filter(LoanApplication.id == application_id).first()
    if not application:
        raise HTTPException(404, "Application not found.")

    user = db.query(User).filter(User.id == application.user_id).first()
    latest_score = (
        db.query(ScoringResult)
        .filter(ScoringResult.application_id == application_id)
        .order_by(ScoringResult.created_at.desc())
        .first()
    )
    decisions = (
        db.query(OfficerDecision)
        .filter(OfficerDecision.application_id == application_id)
        .order_by(OfficerDecision.created_at.desc())
        .all()
    )

    return {
        "application_id": application.id,
        "user": {"id": user.id, "name": user.name, "mobile": user.mobile, "email": user.email},
        "borrower_category": application.borrower_category,
        "category_config": application.category_config,
        "document_level": application.document_level,
        "occupation": application.occupation,
        "requested_amount": application.requested_amount,
        "status": application.status,
        "score": None if not latest_score else {
            "risk_probability": latest_score.risk_probability,
            "risk_band": latest_score.risk_band,
            "confidence": latest_score.confidence,
            "requires_human_review": latest_score.requires_human_review,
            "top_reasons": latest_score.top_reasons,
            "rule_engine_band": latest_score.rule_engine_band,
            "engines_agree": latest_score.engines_agree,
            "cross_validation_note": latest_score.cross_validation_note,
        },
        "decisions": [
            {"decision": d.decision, "notes": d.notes, "officer_id": d.officer_id, "created_at": d.created_at.isoformat()}
            for d in decisions
        ],
    }


@router.get("/applications/{application_id}/memo")
def application_memo(
    application_id: str,
    current_officer: Officer = Depends(get_current_officer),
    db: Session = Depends(get_db),
):
    """Generates an LLM Underwriting Memo for the officer."""
    application = db.query(LoanApplication).filter(LoanApplication.id == application_id).first()
    if not application:
        raise HTTPException(404, "Application not found.")
    
    score = (
        db.query(ScoringResult)
        .filter(ScoringResult.application_id == application.id)
        .order_by(ScoringResult.created_at.desc())
        .first()
    )
    if not score:
        return {"memo": "No score available for this applicant yet."}

    from app.ml.llm_service import generate_llm_response
    
    prompt = (
        "You are a Senior Underwriter. Write a crisp, 1-paragraph summary memo (max 80 words) for a loan officer reviewing this applicant. "
        "Highlight the primary risk level, any major fraud/anomaly signals, and key financial strengths or weaknesses."
    )
    context = (
        f"Applicant Category: {application.borrower_category}\n"
        f"Requested Amount: {application.requested_amount}\n"
        f"Risk Band: {score.risk_band} (prob: {score.risk_probability})\n"
        f"Needs Human Review: {score.requires_human_review}\n"
    )
    if score.top_reasons:
        context += "Factors:\n" + "\n".join([f"- {r.get('message','')} ({r.get('direction','')})" for r in score.top_reasons])
        
    try:
        memo = generate_llm_response(prompt, context)
        if memo:
            return {"memo": memo.strip()}
    except Exception as e:
        pass
    
    return {"memo": "LLM Generation failed or is unavailable."}


@router.post("/decide")
def decide(
    body: DecisionRequest,
    current_officer: Officer = Depends(get_current_officer),
    db: Session = Depends(get_db),
):
    application = db.query(LoanApplication).filter(LoanApplication.id == body.application_id).first()
    if not application:
        raise HTTPException(404, "Application not found.")
    if body.decision not in {"approve", "reject", "request_info"}:
        raise HTTPException(400, "decision must be approve | reject | request_info")

    decision = OfficerDecision(
        application_id=application.id,
        officer_id=current_officer.id,
        decision=body.decision,
        notes=body.notes,
    )
    db.add(decision)

    application.status = {
        "approve": "officer_approved",
        "reject": "officer_rejected",
        "request_info": "officer_more_info",
    }[body.decision]

    notif_kind = {"approve": "approved", "reject": "rejected", "request_info": "docs"}[body.decision]
    notif_title = {"approve": "Application approved", "reject": "Application decision made",
                   "request_info": "More information requested"}[body.decision]
    notify(db, "borrower", application.user_id, notif_kind, notif_title,
           body.notes or f"Your application status is now: {application.status}.",
           related_application_id=application.id)
    log_action(db, "officer", current_officer.id, current_officer.name,
               f"{body.decision} on application {application.id}")

    db.commit()

    return {"message": "Decision recorded.", "application_id": application.id, "status": application.status}


@router.get("/human-review-queue")
def human_review_queue(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    """Mandatory screen per spec — applications flagged requires_human_review,
    not optional given the dataset explicitly tracks this field."""
    rows = (
        db.query(LoanApplication, ScoringResult, User)
        .join(ScoringResult, ScoringResult.application_id == LoanApplication.id)
        .join(User, User.id == LoanApplication.user_id)
        .filter(ScoringResult.requires_human_review == True)  # noqa: E712
        .order_by(ScoringResult.created_at.desc())
        .all()
    )
    return {
        "count": len(rows),
        "items": [
            {
                "application_id": app.id,
                "user_name": user.name,
                "risk_band": score.risk_band,
                "rule_engine_band": score.rule_engine_band,
                "cross_validation_note": score.cross_validation_note,
                "status": app.status,
            }
            for app, score, user in rows
        ],
    }


# ---------------- Fraud center (real, from feature_snapshot + verification records) ----------------
@router.get("/fraud/overview")
def fraud_overview(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    """
    Portfolio-wide fraud signal summary, all computed from real stored data:
      - overall_fraud_score: 100 - avg(fraud_composite_score) across scored
        applications (fraud_composite_score is 0-1, higher = safer — same
        verified semantics as fraud_risk_score, see cross_validate.py).
      - per-method verification failure rate: real pass/fail counts from
        VerificationRecord, grouped by method — this is what the frontend's
        'face / fakeDoc / duplicate / gps / device' signal tiles map to as
        closely as the data allows (no device-fingerprinting or duplicate-
        applicant detection exists in this dataset, so those two are
        reported as "not enough data" rather than a fabricated number).
    """
    from app.models.verification import VerificationRecord

    apps_with_snapshot = (
        db.query(LoanApplication)
        .filter(LoanApplication.feature_snapshot.isnot(None))
        .all()
    )
    fraud_composite_vals = [
        a.feature_snapshot.get("fraud_composite_score") for a in apps_with_snapshot
        if a.feature_snapshot and a.feature_snapshot.get("fraud_composite_score") is not None
    ]
    overall_fraud_score = round(100 * (1 - (sum(fraud_composite_vals) / len(fraud_composite_vals)))) \
        if fraud_composite_vals else None

    method_rows = (
        db.query(VerificationRecord.method, VerificationRecord.status, func.count(VerificationRecord.id))
        .group_by(VerificationRecord.method, VerificationRecord.status)
        .all()
    )
    by_method: dict[str, dict[str, int]] = {}
    for method, status, count in method_rows:
        by_method.setdefault(method, {}).setdefault(status, 0)
        by_method[method][status] += count

    signals = []
    label_map = {
        "face_verification": "Face verification", "liveness_detection": "Liveness detection",
        "geo_location": "Geo-location consistency", "aadhaar": "Aadhaar document checks",
        "pan": "PAN document checks", "digilocker": "DigiLocker document checks",
    }
    for method, counts in by_method.items():
        total = sum(counts.values())
        failed = counts.get("failed", 0)
        fail_rate = round(100 * failed / total, 1) if total else 0.0
        signals.append({
            "key": method, "label": label_map.get(method, method),
            "status": "clear" if fail_rate == 0 else "watch",
            "value": fail_rate, "sample_size": total,
        })

    return {
        "overall_fraud_score": overall_fraud_score,
        "signals": signals,
        "note": "duplicate-applicant and device-fingerprint signals are not "
                "available in this dataset — omitted rather than faked.",
    }


@router.get("/fraud/cases")
def fraud_cases(top_n: int = 10, current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    """Top applications by fraud exposure (100 - fraud_risk_score), same
    computation as the admin fraud-analytics endpoint, scoped for officers."""
    apps = (
        db.query(LoanApplication, User)
        .join(User, User.id == LoanApplication.user_id)
        .filter(LoanApplication.feature_snapshot.isnot(None))
        .all()
    )
    scored = []
    for app, user in apps:
        fraud_risk_score = (app.feature_snapshot or {}).get("fraud_risk_score")
        if fraud_risk_score is None:
            continue
        scored.append({
            "application_id": app.id, "applicant": user.name,
            "category": app.borrower_category, "score": round(100 - float(fraud_risk_score), 1),
        })
    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_n]


# ---------------- Notifications (real, written by actual events) ----------------
@router.get("/notifications")
def list_notifications(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    rows = (
        db.query(Notification)
        .filter(Notification.recipient_type == "officer", Notification.recipient_id == current_officer.id)
        .order_by(Notification.created_at.desc())
        .all()
    )
    return [
        {"id": n.id, "kind": n.kind, "title": n.title, "body": n.body,
         "read": n.read, "when": n.created_at.isoformat(),
         "related_application_id": n.related_application_id}
        for n in rows
    ]


@router.post("/notifications/mark-all-read")
def mark_all_read(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    db.query(Notification).filter(
        Notification.recipient_type == "officer", Notification.recipient_id == current_officer.id
    ).update({"read": True})
    db.commit()
    return {"message": "All notifications marked read."}


# ---------------- Reports (real, aggregated from ScoringResult + OfficerDecision) ----------------
@router.get("/reports/kpis")
def report_kpis(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    total_decisions = db.query(func.count(OfficerDecision.id)).scalar()
    approved = db.query(func.count(OfficerDecision.id)).filter(OfficerDecision.decision == "approve").scalar()
    rejected = db.query(func.count(OfficerDecision.id)).filter(OfficerDecision.decision == "reject").scalar()
    total_amount = db.query(func.coalesce(func.sum(LoanApplication.requested_amount), 0.0)) \
        .join(OfficerDecision, OfficerDecision.application_id == LoanApplication.id) \
        .filter(OfficerDecision.decision == "approve").scalar()
    return {
        "total_decisions": total_decisions,
        "approved": approved,
        "rejected": rejected,
        "approval_rate_pct": round(100 * approved / total_decisions, 1) if total_decisions else 0.0,
        "total_disbursed_amount": total_amount,
    }


@router.get("/reports/trend")
def report_trend(days: int = 30, current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    import datetime as dt
    since = dt.datetime.utcnow() - dt.timedelta(days=days)
    rows = (
        db.query(
            func.date(OfficerDecision.created_at).label("day"),
            OfficerDecision.decision,
            func.count(OfficerDecision.id),
        )
        .filter(OfficerDecision.created_at >= since)
        .group_by(func.date(OfficerDecision.created_at), OfficerDecision.decision)
        .all()
    )
    by_day: dict[str, dict[str, int]] = {}
    for day, decision, count in rows:
        by_day.setdefault(str(day), {"approved": 0, "rejected": 0, "request_info": 0})
        key = {"approve": "approved", "reject": "rejected", "request_info": "request_info"}[decision]
        by_day[str(day)][key] = count
    return [{"day": d, **v} for d, v in sorted(by_day.items())]


@router.get("/reports/officer-performance")
def officer_performance(current_officer: Officer = Depends(get_current_officer), db: Session = Depends(get_db)):
    officers = db.query(Officer).all()
    result = []
    for o in officers:
        decisions = db.query(OfficerDecision).filter(OfficerDecision.officer_id == o.id).all()
        if not decisions:
            continue
        approved = sum(1 for d in decisions if d.decision == "approve")
        result.append({
            "name": o.name,
            "reviews": len(decisions),
            "approval_rate": round(100 * approved / len(decisions), 1),
        })
    return result
