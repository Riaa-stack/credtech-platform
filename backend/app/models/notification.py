import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, Boolean
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class Notification(Base):
    """Written by real events (an officer decision, a completed scoring
    run, a verification pass/fail) — never a hardcoded feed. `kind` matches
    the frontend's icon config: approved | rejected | docs | comment |
    verify | ai."""

    __tablename__ = "notifications"

    id = Column(String, primary_key=True, default=_uuid)
    recipient_type = Column(String, nullable=False)  # officer | borrower
    recipient_id = Column(String, nullable=False)     # officer.id or user.id
    kind = Column(String, nullable=False)
    title = Column(String, nullable=False)
    body = Column(String, nullable=False)
    related_application_id = Column(String, nullable=True)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow)


def notify(db, recipient_type: str, recipient_id: str, kind: str, title: str, body: str,
           related_application_id: str | None = None):
    n = Notification(
        recipient_type=recipient_type, recipient_id=recipient_id, kind=kind,
        title=title, body=body, related_application_id=related_application_id,
    )
    db.add(n)
    return n
