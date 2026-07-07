import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import get_settings
from app.models.user import User
from app.models.consent import ConsentRecord, PrivacyRequest
from app.auth.deps import get_current_user
from app.schemas.consent import ConsentGrantRequest, ConsentOut, PrivacyRequestCreate, PrivacyRequestOut

router = APIRouter(prefix="/consent", tags=["consent"])
settings = get_settings()


@router.post("/grant", response_model=ConsentOut, status_code=201)
def grant_consent(
    body: ConsentGrantRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = ConsentRecord(
        user_id=current_user.id,
        consent_type=body.consent_type,
        granted=True,
        retention_period_days=settings.CONSENT_RETENTION_DAYS,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("", response_model=list[ConsentOut])
def list_consents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(ConsentRecord).filter(ConsentRecord.user_id == current_user.id).all()


@router.post("/{consent_id}/revoke", response_model=ConsentOut)
def revoke_consent(consent_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = (
        db.query(ConsentRecord)
        .filter(ConsentRecord.id == consent_id, ConsentRecord.user_id == current_user.id)
        .first()
    )
    if not record:
        raise HTTPException(404, "Consent record not found.")
    record.granted = False
    record.revoked_at = dt.datetime.utcnow()
    db.commit()
    db.refresh(record)
    return record


@router.post("/privacy-requests", response_model=PrivacyRequestOut, status_code=201)
def create_privacy_request(
    body: PrivacyRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Visible 'revoke consent / delete my data' action (spec: first-class
    screen, not buried in settings) — maps to privacy_requests.csv's
    DATA_EXPORT / deletion request types."""
    request = PrivacyRequest(user_id=current_user.id, request_type=body.request_type, status="pending")
    db.add(request)
    db.commit()
    db.refresh(request)
    return request


@router.get("/privacy-requests", response_model=list[PrivacyRequestOut])
def list_privacy_requests(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(PrivacyRequest).filter(PrivacyRequest.user_id == current_user.id).all()
