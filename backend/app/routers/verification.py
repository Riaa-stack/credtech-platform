from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.application import LoanApplication
from app.models.verification import VerificationRecord
from app.auth.deps import get_current_user
from app.schemas.scoring import ApplicationCreateRequest
from app.schemas.verification import (
    VerificationSubmitRequest, VerificationSummary, VerificationRecordOut,
    METHOD_CONFIDENCE_WEIGHTS, ALTERNATIVE_PATH_METHODS,
)

router = APIRouter(prefix="/verification", tags=["verification"])

# A near-zero-document applicant is considered "ready for scoring" once the
# alternative-signal stack clears this bar; full/partial paths need less
# alternative signal because Aadhaar/PAN/DigiLocker already carry weight.
READY_THRESHOLD_BY_TIER = {"full": 60, "partial": 45, "near_zero": 35}


@router.post("/applications", status_code=201)
def create_application(
    body: ApplicationCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.category_config:
        raise HTTPException(400, "Select a category before starting an application.")
    application = LoanApplication(
        user_id=current_user.id,
        borrower_category=body.borrower_category,
        category_config=body.category_config,
        occupation=body.occupation,
        income_type=body.income_type,
        location_type=body.location_type,
        document_level=body.document_level,
        requested_amount=body.requested_amount,
        status="verifying",
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return {"application_id": application.id, "status": application.status}


@router.post("/submit", response_model=VerificationSummary)
def submit_verification(
    body: VerificationSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Mocked verification: no real UIDAI/DigiLocker/liveness-vendor network
    calls happen here (this sandbox has no internet access). Each call is
    scored as PASS unless the payload explicitly signals failure, so the
    flow is demoable end-to-end; wire a real verification provider per
    method before production (see README's integration notes).
    """
    application = (
        db.query(LoanApplication)
        .filter(LoanApplication.id == body.application_id, LoanApplication.user_id == current_user.id)
        .first()
    )
    if not application:
        raise HTTPException(404, "Application not found.")

    payload = body.payload or {}
    passed = payload.get("simulate_failure") is not True
    confidence = METHOD_CONFIDENCE_WEIGHTS[body.method] if passed else 0.0

    record = VerificationRecord(
        user_id=current_user.id,
        application_id=application.id,
        method=body.method.value,
        tier=application.document_level,
        status="passed" if passed else "failed",
        confidence_contribution=confidence,
        raw_meta=payload,
        is_alternative_path=body.method in ALTERNATIVE_PATH_METHODS,
    )
    db.add(record)
    db.commit()

    return _summary(application, db)


@router.get("/applications/{application_id}/summary", response_model=VerificationSummary)
def get_summary(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = (
        db.query(LoanApplication)
        .filter(LoanApplication.id == application_id, LoanApplication.user_id == current_user.id)
        .first()
    )
    if not application:
        raise HTTPException(404, "Application not found.")
    return _summary(application, db)


def _summary(application: LoanApplication, db: Session) -> VerificationSummary:
    records = (
        db.query(VerificationRecord)
        .filter(VerificationRecord.application_id == application.id)
        .all()
    )
    total_confidence = min(100.0, sum(r.confidence_contribution for r in records if r.status == "passed"))
    used_alt_path = any(r.is_alternative_path and r.status == "passed" for r in records)
    threshold = READY_THRESHOLD_BY_TIER.get(application.document_level, 50)

    return VerificationSummary(
        application_id=application.id,
        document_level=application.document_level,
        verification_confidence_score=round(total_confidence, 1),
        records=[VerificationRecordOut.model_validate(r) for r in records],
        is_alternative_path_used=used_alt_path,
        ready_for_scoring=total_confidence >= threshold,
    )
