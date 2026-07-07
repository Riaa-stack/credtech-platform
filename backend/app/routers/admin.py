import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.admin import Admin
from app.models.user import User, Officer, Branch
from app.models.application import LoanApplication
from app.models.scoring import ScoringResult
from app.models.catalog import LoanProduct, PartnerBank, AIModelRegistry
from app.models.audit import AuditLog, log_action
from app.models.request_log import RequestLog
from app.auth.security import hash_password, verify_password, create_access_token
from app.auth.deps import get_current_admin
from app.schemas.auth import TokenResponse
from app.schemas.admin import (
    AdminLoginRequest, AdminOut, OfficerCreateRequest,
    LoanProductCreateRequest, PartnerBankCreateRequest, AIModelCreateRequest,
)
from app.schemas.category import CATEGORY_MAP

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/login", response_model=TokenResponse)
def admin_login(body: AdminLoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == body.email).first()
    if not admin or not verify_password(body.password, admin.password_hash):
        raise HTTPException(401, "Incorrect credentials.")
    if not admin.is_active:
        raise HTTPException(403, "Admin account is inactive.")
    token = create_access_token(subject=admin.id, scope="admin")
    return TokenResponse(access_token=token, scope="admin")


@router.get("/me", response_model=AdminOut)
def me(current_admin: Admin = Depends(get_current_admin)):
    return current_admin


@router.get("/kpis")
def kpis(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    """Real counts straight from the database — no placeholder numbers."""
    total_officers = db.query(func.count(Officer.id)).scalar()
    total_borrowers = db.query(func.count(User.id)).scalar()
    total_applications = db.query(func.count(LoanApplication.id)).scalar()
    approved = db.query(func.count(LoanApplication.id)).filter(LoanApplication.status == "officer_approved").scalar()
    rejected = db.query(func.count(LoanApplication.id)).filter(LoanApplication.status == "officer_rejected").scalar()
    high_risk = db.query(func.count(ScoringResult.id)).filter(ScoringResult.risk_band == "HIGH").scalar()
    total_requested = db.query(func.coalesce(func.sum(LoanApplication.requested_amount), 0.0)).scalar()

    return {
        "total_officers": total_officers,
        "total_borrowers": total_borrowers,
        "total_applications": total_applications,
        "approved": approved,
        "rejected": rejected,
        "high_risk_scored": high_risk,
        "total_requested_amount": total_requested,
    }


# ---------------- Officers ----------------
@router.get("/officers")
def list_officers(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    rows = db.query(Officer, Branch).outerjoin(Branch, Branch.id == Officer.branch_id).all()
    return [
        {
            "id": o.id, "employee_id": o.employee_id, "name": o.name, "role": o.role,
            "branch_name": b.branch_name if b else None,
            "status": "Active" if o.is_active else "On Leave",
        }
        for o, b in rows
    ]


@router.post("/officers", status_code=201)
def add_officer(body: OfficerCreateRequest, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    if db.query(Officer).filter(Officer.employee_id == body.employee_id).first():
        raise HTTPException(400, "employee_id already exists.")
    officer = Officer(
        employee_id=body.employee_id, name=body.name, email=body.email,
        password_hash=hash_password(body.password), role=body.role, branch_id=body.branch_id,
    )
    db.add(officer)
    log_action(db, "admin", current_admin.id, current_admin.name, f"Added officer: {body.name} ({body.employee_id})")
    db.commit()
    return {"message": "Officer added.", "officer_id": officer.id}


# ---------------- Loan products ----------------
@router.get("/products")
def list_products(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(LoanProduct).all()


@router.post("/products", status_code=201)
def add_product(body: LoanProductCreateRequest, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    product = LoanProduct(**body.model_dump())
    db.add(product)
    log_action(db, "admin", current_admin.id, current_admin.name, f"Added loan product: {body.name}")
    db.commit()
    db.refresh(product)
    return product


# ---------------- Partner banks ----------------
@router.get("/banks")
def list_banks(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(PartnerBank).all()


@router.post("/banks", status_code=201)
def add_bank(body: PartnerBankCreateRequest, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    bank = PartnerBank(**body.model_dump())
    db.add(bank)
    log_action(db, "admin", current_admin.id, current_admin.name, f"Added partner bank: {body.name}")
    db.commit()
    db.refresh(bank)
    return bank


# ---------------- AI model registry ----------------
@router.get("/ai-models")
def list_models(current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(AIModelRegistry).all()


@router.post("/ai-models", status_code=201)
def add_model(body: AIModelCreateRequest, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    model = AIModelRegistry(**body.model_dump())
    db.add(model)
    log_action(db, "admin", current_admin.id, current_admin.name, f"Deployed AI model: {body.name} v{body.version}")
    db.commit()
    db.refresh(model)
    return model


# ---------------- Categories (read-only, reflects the real category map) ----------------
@router.get("/categories")
def list_categories(current_admin: Admin = Depends(get_current_admin)):
    return [
        {"slug": slug.value, "category_config": cfg, "document_level": doc_level}
        for slug, (cfg, doc_level) in CATEGORY_MAP.items()
    ]


# ---------------- Audit logs ----------------
@router.get("/audit-logs")
def audit_logs(limit: int = 50, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    rows = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        {"id": r.id, "action": r.action, "actor": r.actor_name, "actor_type": r.actor_type,
         "when": r.created_at.isoformat()}
        for r in rows
    ]


# ---------------- System analytics (real request volume, from RequestLoggingMiddleware) ----------------
@router.get("/system-analytics")
def system_analytics(days: int = 7, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    since = dt.datetime.utcnow() - dt.timedelta(days=days)
    rows = (
        db.query(func.date(RequestLog.created_at).label("day"), func.count(RequestLog.id).label("requests"))
        .filter(RequestLog.created_at >= since)
        .group_by(func.date(RequestLog.created_at))
        .order_by(func.date(RequestLog.created_at))
        .all()
    )
    return [{"day": str(r.day), "requests": r.requests} for r in rows]


# ---------------- Fraud analytics (real, from ScoringResult + feature_snapshot) ----------------
@router.get("/fraud-analytics")
def fraud_analytics(top_n: int = 10, current_admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    """
    Risk distribution: counts of the latest ScoringResult per application by
    risk_band — real portfolio composition, not invented percentages.

    Top fraud cases: fraud_risk_score is one of the model's 17 real features,
    0-100, where HIGHER = SAFER (verified empirically — see
    app/ml/cross_validate.py's data-semantics note). So exposure here is
    computed as (100 - fraud_risk_score), taken straight from each
    application's stored feature_snapshot.
    """
    band_counts = dict(
        db.query(ScoringResult.risk_band, func.count(ScoringResult.id))
        .group_by(ScoringResult.risk_band)
        .all()
    )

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
        exposure = round(100 - float(fraud_risk_score), 1)
        scored.append({
            "application_id": app.id, "applicant": user.name,
            "category": app.borrower_category, "score": exposure,
        })
    scored.sort(key=lambda x: x["score"], reverse=True)

    return {
        "risk_distribution": [{"name": k, "value": v} for k, v in band_counts.items()],
        "top_fraud_cases": scored[:top_n],
    }
