import uuid
import datetime as dt

from sqlalchemy import Column, String, Boolean, DateTime, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class User(Base):
    """A borrower. Maps to your dataset's borrower_profile / category_config
    concepts (Section 1 of the UI/UX spec)."""

    __tablename__ = "users"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    mobile = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=True)
    password_hash = Column(String, nullable=False)

    mobile_verified = Column(Boolean, default=False)
    email_verified = Column(Boolean, default=False)

    # Category selection fork (Section 1 of the spec)
    category = Column(String, nullable=True)  # UI label, e.g. "gig_worker"
    category_config = Column(String, nullable=True)  # dataset value, e.g. "freelancer_gig"
    document_level = Column(String, nullable=True)  # full | partial | near_zero

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)
    updated_at = Column(DateTime, default=dt.datetime.utcnow, onupdate=dt.datetime.utcnow)

    # Re-KYC tracking (spec calls this out explicitly)
    kyc_expiry_date = Column(DateTime, nullable=True)
    re_kyc_required = Column(Boolean, default=False)

    applications = relationship("LoanApplication", back_populates="user", cascade="all, delete-orphan")
    verifications = relationship("VerificationRecord", back_populates="user", cascade="all, delete-orphan")
    consents = relationship("ConsentRecord", back_populates="user", cascade="all, delete-orphan")
    privacy_requests = relationship("PrivacyRequest", back_populates="user", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


class Branch(Base):
    __tablename__ = "branches"

    id = Column(String, primary_key=True, default=_uuid)
    branch_code = Column(String, unique=True, index=True)  # e.g. BR001
    branch_name = Column(String, nullable=False)
    city = Column(String)
    state = Column(String)
    branch_type = Column(String)

    officers = relationship("Officer", back_populates="branch")


class Officer(Base):
    """Lender / officer login — a separate auth flow from borrowers,
    never mixed into the borrower signup path (spec Section 0 / Section 5)."""

    __tablename__ = "officers"

    id = Column(String, primary_key=True, default=_uuid)
    employee_id = Column(String, unique=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="Loan Officer")  # Loan Officer | Branch Manager | Compliance
    branch_id = Column(String, ForeignKey("branches.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)

    branch = relationship("Branch", back_populates="officers")
    decisions = relationship("OfficerDecision", back_populates="officer")
