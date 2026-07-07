import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class OfficerDecision(Base):
    """An officer's action on an application: approve / reject / request
    more info, plus notes. Powers the officer dashboard's applicant-detail
    and human-review queue screens."""

    __tablename__ = "officer_decisions"

    id = Column(String, primary_key=True, default=_uuid)
    application_id = Column(String, ForeignKey("loan_applications.id"), nullable=False)
    officer_id = Column(String, ForeignKey("officers.id"), nullable=False)

    decision = Column(String, nullable=False)  # approve | reject | request_info
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)

    application = relationship("LoanApplication", back_populates="officer_decisions")
    officer = relationship("Officer", back_populates="decisions")
