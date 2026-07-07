import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime, Integer, Float
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class RequestLog(Base):
    """One row per API request. This is what backs the admin 'System
    Analytics' chart — real request counts over time, not a fabricated
    trend line. Deliberately minimal (no bodies, no headers) to stay
    lightweight and avoid logging sensitive data."""

    __tablename__ = "request_logs"

    id = Column(String, primary_key=True, default=_uuid)
    method = Column(String, nullable=False)
    path = Column(String, nullable=False)
    status_code = Column(Integer, nullable=False)
    duration_ms = Column(Float, nullable=False)
    created_at = Column(DateTime, default=dt.datetime.utcnow, index=True)
