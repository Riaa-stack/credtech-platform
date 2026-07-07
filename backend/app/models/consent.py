import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean, Integer
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class ConsentRecord(Base):
    """RBI Account Aggregator style consent grant/revoke log. Maps to
    `consent_audit_log.csv`'s `retention_period_days` concept — this is a
    first-class screen in the spec, not buried in settings."""

    __tablename__ = "consent_records"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    consent_type = Column(String, nullable=False)
    # e.g. AA_BANK_DATA, DIGILOCKER_DOCS, ALT_VERIFICATION, GEO_LOCATION

    granted = Column(Boolean, default=True)
    granted_at = Column(DateTime, default=dt.datetime.utcnow)
    revoked_at = Column(DateTime, nullable=True)
    retention_period_days = Column(Integer, default=365)

    user = relationship("User", back_populates="consents")


class PrivacyRequest(Base):
    """DPDP-Act style data export / deletion request."""

    __tablename__ = "privacy_requests"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    request_type = Column(String, nullable=False)  # DATA_EXPORT | DATA_DELETE
    status = Column(String, default="pending")     # pending | processing | completed | rejected
    requested_at = Column(DateTime, default=dt.datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)
    handled_by = Column(String, nullable=True)  # officer_id if a human closed it

    user = relationship("User", back_populates="privacy_requests")
