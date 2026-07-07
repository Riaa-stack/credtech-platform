import uuid
import datetime as dt

from sqlalchemy import Column, String, Float, DateTime, Integer
from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class LoanProduct(Base):
    """A lendable product an admin configures (name, rate range, cap). Real
    rows an officer/borrower-facing marketplace reads from — no invented
    numbers baked into the frontend."""

    __tablename__ = "loan_products"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    roi_min = Column(Float, nullable=False)   # annual %, e.g. 8.5
    roi_max = Column(Float, nullable=False)
    max_amount = Column(Float, nullable=False)
    max_tenure_months = Column(Integer, default=36)
    category_config = Column(String, nullable=True)  # best-fit category, null = any
    status = Column(String, default="Active")  # Active | Draft | Paused
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class PartnerBank(Base):
    __tablename__ = "partner_banks"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False)
    branch_count = Column(Integer, default=0)
    status = Column(String, default="Active")
    created_at = Column(DateTime, default=dt.datetime.utcnow)


class AIModelRegistry(Base):
    """Registry row per deployed scoring/rule/fraud model, so the admin
    'AI Models' tab reflects what's actually running, not a mocked list."""

    __tablename__ = "ai_model_registry"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String, nullable=False)
    model_type = Column(String, nullable=False)  # e.g. "Default Risk Classifier"
    version = Column(String, nullable=False)
    accuracy_metric_name = Column(String, default="Test AUC-ROC")
    accuracy_value = Column(Float, nullable=False)
    status = Column(String, default="Live")  # Live | Beta | Draft | Retired
    deployed_at = Column(DateTime, default=dt.datetime.utcnow)
