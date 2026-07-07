import uuid
import datetime as dt

from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class ScoringResult(Base):
    """One scoring run for an application: ML output + rule-engine
    cross-check, stored so an officer/auditor can see exactly what the
    model said and why, not just the final band."""

    __tablename__ = "scoring_results"

    id = Column(String, primary_key=True, default=_uuid)
    application_id = Column(String, ForeignKey("loan_applications.id"), nullable=False)

    risk_probability = Column(Float, nullable=False)
    risk_band = Column(String, nullable=False)          # LOW | MEDIUM | HIGH
    decision_threshold = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)           # 0-1, distance from decision boundary
    requires_human_review = Column(Boolean, default=False)
    model_version = Column(String)

    top_reasons = Column(JSON, nullable=True)  # list of {feature, direction, weight, message}

    rule_engine_band = Column(String, nullable=True)
    engines_agree = Column(Boolean, nullable=True)
    cross_validation_note = Column(String, nullable=True)
    llm_summary = Column(String, nullable=True)

    created_at = Column(DateTime, default=dt.datetime.utcnow)

    application = relationship("LoanApplication", back_populates="scoring_results")


class RecommendationLog(Base):
    """'Help, don't reject' action plan generated from a ScoringResult's
    hurting factors, grounded in real historical point-gain data."""

    __tablename__ = "recommendation_logs"

    id = Column(String, primary_key=True, default=_uuid)
    application_id = Column(String, ForeignKey("loan_applications.id"), nullable=False)

    recommended_actions = Column(JSON, nullable=False)
    total_potential_point_gain = Column(Float, default=0.0)
    framing = Column(String)  # not_eligible_yet_here_is_your_path | eligible_here_is_how_to_improve_terms

    created_at = Column(DateTime, default=dt.datetime.utcnow)

    application = relationship("LoanApplication", back_populates="recommendations")
