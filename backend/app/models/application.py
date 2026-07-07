import uuid
import datetime as dt

from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class LoanApplication(Base):
    """One borrower's loan application / scoring context. This is the row
    that scoring, verification, and officer-review all key off."""

    __tablename__ = "loan_applications"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    borrower_category = Column(String)   # e.g. MSME, Individual
    category_config = Column(String)     # e.g. self_employed, freelancer_gig
    occupation = Column(String)
    income_type = Column(String)
    location_type = Column(String)
    document_level = Column(String)      # full | partial | near_zero

    requested_amount = Column(Float, nullable=True)

    # Raw feature snapshot fed to the model at scoring time, so a score is
    # always reproducible/auditable later (dict of the 17 model features)
    feature_snapshot = Column(JSON, nullable=True)

    status = Column(String, default="draft")
    # draft -> verifying -> scored -> eligible/needs_review/improvement_path
    # -> officer_approved / officer_rejected / officer_more_info

    branch_id = Column(String, ForeignKey("branches.id"), nullable=True)

    created_at = Column(DateTime, default=dt.datetime.utcnow)
    updated_at = Column(DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow)

    user = relationship("User", back_populates="applications")
    verifications = relationship("VerificationRecord", back_populates="application", cascade="all, delete-orphan")
    scoring_results = relationship("ScoringResult", back_populates="application", cascade="all, delete-orphan")
    recommendations = relationship("RecommendationLog", back_populates="application", cascade="all, delete-orphan")
    officer_decisions = relationship("OfficerDecision", back_populates="application", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="application")
