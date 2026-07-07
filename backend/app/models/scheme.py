import uuid
import datetime as dt

from sqlalchemy import Column, String, DateTime
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class Scheme(Base):
    """Government credit-scheme reference catalog (real scheme names and
    real eligibility criteria — see seed data — not invented placeholders).
    Matched to a borrower by category_config, same field the rest of the
    app already keys off."""

    __tablename__ = "schemes"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    tag = Column(String, nullable=False)          # e.g. "Central", "State", "MSME"
    eligibility_text = Column(String, nullable=False)
    benefit_text = Column(String, nullable=False)
    applicable_category_configs = Column(String, nullable=False)
    # comma-separated category_config values this scheme applies to, or "*" for all
    official_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=dt.datetime.utcnow)
