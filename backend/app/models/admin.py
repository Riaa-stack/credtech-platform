import uuid
import datetime as dt

from sqlalchemy import Column, String, Boolean, DateTime
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class Admin(Base):
    """System administrator — a separate tier above Officer, its own JWT
    scope ('admin'), never valid on borrower or officer-only routes.
    Manages officers, loan products, partner banks, the AI model registry,
    categories, and views audit logs + system/fraud analytics."""

    __tablename__ = "admins"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)
