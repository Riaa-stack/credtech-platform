"""
CreditSetu — Borrower Extras
-------------------------------
Everything the frontend's dashboard.schemes / dashboard.vault /
dashboard.settings / dashboard.loans / dashboard.improve screens need,
none of it hardcoded:

- Schemes: matched against the borrower's real category_config.
- Vault: real file upload, status derived from real VerificationRecord state.
- Settings: a real per-user row, not a UI-only toggle.
- Loan marketplace: real LoanProduct rows + a real EMI formula (reducing
  balance), eligibility computed from the borrower's actual latest score.
- Improve projection: a documented heuristic (see note below) built from
  real recommendation-gain data — NOT a second live model, and labelled
  as such in the response.
"""
import os
import uuid
import datetime as dt

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import get_settings
from app.models.user import User
from app.models.application import LoanApplication
from app.models.scoring import ScoringResult, RecommendationLog
from app.models.scheme import Scheme
from app.models.document import VaultDocument
from app.models.settings import UserSettings
from app.models.verification import VerificationRecord
from app.models.consent import PrivacyRequest
from app.auth.deps import get_current_user
from app.schemas.borrower_extra import (
    SchemeOut, VaultDocumentOut, UserSettingsOut, UserSettingsUpdate,
    LoanOfferOut, ImproveProjectionOut,
)

router = APIRouter(tags=["borrower-extras"])
settings = get_settings()

VAULT_STORAGE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "vault_storage")
os.makedirs(VAULT_STORAGE_DIR, exist_ok=True)

DOC_TYPE_TO_METHODS = {
    "Identity": {"aadhaar", "pan", "voter_id", "driving_license", "digilocker"},
    "Financial": {"bank_cashflow", "digilocker"},
    "Purpose": set(),
}


# ==================== Schemes ====================
@router.get("/schemes", response_model=list[SchemeOut])
def get_matched_schemes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    all_schemes = db.query(Scheme).all()
    matched = [
        s for s in all_schemes
        if s.applicable_category_configs == "*"
        or (current_user.category_config and current_user.category_config in s.applicable_category_configs.split(","))
    ]
    return matched


# ==================== Vault ====================
@router.post("/vault/documents", response_model=VaultDocumentOut, status_code=201)
async def upload_document(
    doc_type: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user_dir = os.path.join(VAULT_STORAGE_DIR, current_user.id)
    os.makedirs(user_dir, exist_ok=True)
    safe_name = f"{uuid.uuid4()}_{file.filename}"
    path = os.path.join(user_dir, safe_name)

    content = await file.read()
    with open(path, "wb") as f:
        f.write(content)

    # Real status derivation: verified only if a matching VerificationRecord
    # for this doc_type already passed for this user — never auto-verified
    # on upload alone.
    relevant_methods = DOC_TYPE_TO_METHODS.get(doc_type, set())
    already_verified = False
    if relevant_methods:
        already_verified = (
            db.query(VerificationRecord)
            .filter(
                VerificationRecord.user_id == current_user.id,
                VerificationRecord.method.in_(relevant_methods),
                VerificationRecord.status == "passed",
            )
            .first()
            is not None
        )

    doc = VaultDocument(
        user_id=current_user.id,
        name=file.filename,
        doc_type=doc_type,
        size_bytes=len(content),
        storage_path=path,
        status="verified" if already_verified else "processing",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return VaultDocumentOut(
        id=doc.id, name=doc.name, doc_type=doc.doc_type, size_bytes=doc.size_bytes,
        status=doc.status, created_at=doc.created_at.isoformat(),
    )


@router.get("/vault/documents", response_model=list[VaultDocumentOut])
def list_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(VaultDocument).filter(VaultDocument.user_id == current_user.id).order_by(VaultDocument.created_at.desc()).all()
    return [
        VaultDocumentOut(id=d.id, name=d.name, doc_type=d.doc_type, size_bytes=d.size_bytes,
                         status=d.status, created_at=d.created_at.isoformat())
        for d in docs
    ]


@router.delete("/vault/documents/{document_id}")
def delete_document(document_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(VaultDocument).filter(VaultDocument.id == document_id, VaultDocument.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(404, "Document not found.")
    if os.path.exists(doc.storage_path):
        os.remove(doc.storage_path)
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted."}


# ==================== Settings ====================
def _get_or_create_settings(user_id: str, db: Session) -> UserSettings:
    row = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not row:
        row = UserSettings(user_id=user_id)
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


@router.get("/settings", response_model=UserSettingsOut)
def get_settings_route(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = _get_or_create_settings(current_user.id, db)
    return row


@router.put("/settings", response_model=UserSettingsOut)
def update_settings(body: UserSettingsUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = _get_or_create_settings(current_user.id, db)
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(row, field, value)
    db.commit()
    db.refresh(row)
    return row


@router.delete("/settings/account")
def delete_account(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Wires the 'Delete account' button to a real DPDP deletion request,
    same mechanism as /consent/privacy-requests — deactivates immediately,
    actual data purge is the pending request an admin/officer resolves."""
    request = PrivacyRequest(user_id=current_user.id, request_type="DATA_DELETE", status="pending")
    db.add(request)
    current_user.is_active = False
    db.commit()
    return {"message": "Account deactivated. Deletion request submitted.", "request_id": request.id}


# ==================== Loan marketplace ====================
def _emi(principal: float, annual_rate_pct: float, months: int) -> float:
    r = annual_rate_pct / 12 / 100
    if r == 0:
        return round(principal / months, 2)
    factor = (1 + r) ** months
    return round(principal * r * factor / (factor - 1), 2)


@router.get("/loans/marketplace", response_model=list[LoanOfferOut])
def loan_marketplace(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    from app.models.catalog import LoanProduct

    latest_app = (
        db.query(LoanApplication)
        .filter(LoanApplication.user_id == current_user.id)
        .order_by(LoanApplication.created_at.desc())
        .first()
    )
    latest_score = None
    if latest_app:
        latest_score = (
            db.query(ScoringResult)
            .filter(ScoringResult.application_id == latest_app.id)
            .order_by(ScoringResult.created_at.desc())
            .first()
        )
    eligibility_pct = round(100 * (1 - latest_score.risk_probability)) if latest_score else 50

    products = db.query(LoanProduct).filter(LoanProduct.status == "Active").all()
    offers = []
    for p in products:
        if p.category_config and current_user.category_config and p.category_config != current_user.category_config:
            continue
        roi_mid = (p.roi_min + p.roi_max) / 2
        principal = min(p.max_amount, (latest_app.requested_amount if latest_app and latest_app.requested_amount else p.max_amount))
        offers.append(LoanOfferOut(
            id=p.id, name=p.name, roi=f"{p.roi_min}% – {p.roi_max}%",
            max_amount=p.max_amount, tenure_months=p.max_tenure_months,
            eligibility_pct=eligibility_pct,
            estimated_emi=_emi(principal, roi_mid, p.max_tenure_months),
        ))
    return offers


# ==================== Improve projection ====================
@router.get("/scoring/applications/{application_id}/improve-projection", response_model=ImproveProjectionOut)
def improve_projection(application_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    application = db.query(LoanApplication).filter(
        LoanApplication.id == application_id, LoanApplication.user_id == current_user.id
    ).first()
    if not application:
        raise HTTPException(404, "Application not found.")

    latest_score = (
        db.query(ScoringResult).filter(ScoringResult.application_id == application_id)
        .order_by(ScoringResult.created_at.desc()).first()
    )
    latest_rec = (
        db.query(RecommendationLog).filter(RecommendationLog.application_id == application_id)
        .order_by(RecommendationLog.created_at.desc()).first()
    )
    if not latest_score:
        raise HTTPException(400, "Score this application first.")

    total_gain = latest_rec.total_potential_point_gain if latest_rec else 0.0
    p = latest_score.risk_probability

    def to_display_score(prob: float) -> float:
        # Linear 0-1 probability -> 300-900 display score, so the frontend's
        # existing "CredScore" UI (designed around a 300-900 range) has a
        # consistent number to render. This is a presentation transform of
        # the real model probability, not a second model.
        return round(900 - prob * 600)

    return ImproveProjectionOut(
        current_score_probability=p,
        current_risk_band=latest_score.risk_band,
        projection_30d=to_display_score(max(0.0, p - 0.4 * (total_gain / 100))),
        projection_60d=to_display_score(max(0.0, p - 0.7 * (total_gain / 100))),
        projection_90d=to_display_score(max(0.0, p - 1.0 * (total_gain / 100))),
        note=(
            "This is a heuristic projection assuming the recommended actions "
            "are completed on schedule, built from real historical point-gain "
            "data (recommendation_history.csv averages) — it is not a second "
            "live model. Re-run /scoring/score after real behaviour changes "
            "for the actual updated score."
        ),
    )
