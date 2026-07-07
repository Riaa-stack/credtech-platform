import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class AuditLog(Base):
    """Written every time an admin or officer takes an action that changes
    state (decision, product added, officer added, etc.) — real audit
    trail, not a hardcoded list."""

    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=_uuid)
    actor_type = Column(String, nullable=False)  # admin | officer
    actor_id = Column(String, nullable=False)
    actor_name = Column(String, nullable=False)
    action = Column(String, nullable=False)      # human-readable, e.g. "Added loan product: MSME Loan"
    created_at = Column(DateTime, default=dt.datetime.utcnow)


def log_action(db, actor_type: str, actor_id: str, actor_name: str, action: str):
    entry = AuditLog(actor_type=actor_type, actor_id=actor_id, actor_name=actor_name, action=action)
    db.add(entry)
    return entry
