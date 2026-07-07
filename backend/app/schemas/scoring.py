from typing import Optional
from pydantic import BaseModel, Field


class ApplicationCreateRequest(BaseModel):
    borrower_category: str
    category_config: str
    occupation: str
    income_type: str
    location_type: str
    document_level: str
    requested_amount: Optional[float] = None


class ApplicantFeatures(BaseModel):
    """Same 17-feature contract the ML backend already validated against
    the real dataset. Scales verified empirically, not assumed from field
    names (see model_metadata.json / README)."""
    utility_payment_score: float = Field(..., ge=0, le=100)
    digital_footprint_score: float = Field(..., ge=0, le=100)
    behavioural_risk_score: float = Field(..., ge=0, le=100)
    savings_score: float = Field(..., ge=0, le=100)
    merchant_trust_score: float = Field(..., ge=0, le=100)
    bank_cashflow_score: float = Field(..., ge=0, le=100)
    fraud_risk_score: float = Field(..., ge=0, le=100)
    verification_confidence_score: float = Field(..., ge=0, le=100)
    age: float
    debt_to_income_ratio: float
    income_expense_ratio: float
    repayment_velocity: float = Field(..., ge=0, le=1)
    cashflow_trend: float = Field(..., ge=-1, le=1)
    digital_engagement_index: float = Field(..., ge=0, le=1)
    fraud_composite_score: float = Field(..., ge=0, le=1)
    kyc_confidence_composite: float = Field(..., ge=0, le=1)
    credit_health_index: float = Field(..., ge=0, le=1)


class ScoreRequest(BaseModel):
    application_id: str
    features: ApplicantFeatures


class ReasonOut(BaseModel):
    feature: str
    direction: str  # helping | hurting
    weight: float
    message: str


class ScoreResponse(BaseModel):
    application_id: str
    risk_probability: float
    risk_band: str
    decision_threshold: float
    confidence: float
    requires_human_review: bool
    model_version: str
    top_reasons: list[ReasonOut]
    rule_engine_band: str
    engines_agree: bool
    cross_validation_note: str
    llm_summary: Optional[str] = None


class RecommendedAction(BaseModel):
    linked_factor: str
    why_it_matters: str
    action: str
    estimated_point_gain: float
    priority_score: float


class RecommendationResponse(BaseModel):
    application_id: str
    current_risk_band: str
    recommended_actions: list[RecommendedAction]
    total_potential_point_gain: float
    framing: str
