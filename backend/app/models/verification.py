import uuid
import datetime as dt

from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class VerificationRecord(Base):
    """One verification step (Aadhaar, PAN, DigiLocker, face+liveness, geo,
    biometric, voter ID, driving licence...). Multiple rows accumulate into
    a running verification-confidence meter for the application, mirroring
    `verification_confidence_score` in the dataset."""

    __tablename__ = "verification_records"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    application_id = Column(String, ForeignKey("loan_applications.id"), nullable=False)

    method = Column(String, nullable=False)
    # aadhaar | pan | digilocker | voter_id | driving_license | face_verification
    # | liveness_detection | geo_location | biometric_auth | community_attestation

    tier = Column(String, nullable=False)  # full | partial | near_zero
    status = Column(String, default="pending")  # pending | passed | failed | flagged
    confidence_contribution = Column(Float, default=0.0)  # 0-100, added to the running meter

    raw_meta = Column(JSON, nullable=True)  # e.g. liveness gesture result, geo consistency flag
    is_alternative_path = Column(Boolean, default=False)  # true for near-zero-doc signals

    created_at = Column(DateTime, default=dt.datetime.utcnow)

    user = relationship("User", back_populates="verifications")
    application = relationship("LoanApplication", back_populates="verifications")
