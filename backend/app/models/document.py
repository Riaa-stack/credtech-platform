import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, Integer, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class VaultDocument(Base):
    """A document the borrower uploaded to their vault. `status` starts as
    'processing' and flips to 'verified' only when a matching
    VerificationRecord for the same doc type actually passed — never
    auto-marked verified on upload alone."""

    __tablename__ = "vault_documents"

    id = Column(String, primary_key=True, default=_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)

    name = Column(String, nullable=False)
    doc_type = Column(String, nullable=False)  # Identity | Financial | Purpose | Other
    size_bytes = Column(Integer, default=0)
    storage_path = Column(String, nullable=False)
    status = Column(String, default="processing")  # processing | verified | rejected

    created_at = Column(DateTime, default=dt.datetime.utcnow)

    user = relationship("User")
