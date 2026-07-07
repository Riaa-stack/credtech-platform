from typing import Optional
from pydantic import BaseModel


class SchemeOut(BaseModel):
    id: str
    name: str
    tag: str
    eligibility_text: str
    benefit_text: str
    official_url: Optional[str] = None

    class Config:
        from_attributes = True


class VaultDocumentOut(BaseModel):
    id: str
    name: str
    doc_type: str
    size_bytes: int
    status: str
    created_at: str


class UserSettingsOut(BaseModel):
    theme: str
    language: str
    notifications_enabled: bool
    lender_data_sharing_enabled: bool


class UserSettingsUpdate(BaseModel):
    theme: Optional[str] = None
    language: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    lender_data_sharing_enabled: Optional[bool] = None


class LoanOfferOut(BaseModel):
    id: str
    name: str
    roi: str
    max_amount: float
    tenure_months: int
    eligibility_pct: int
    estimated_emi: Optional[float] = None


class ImproveProjectionOut(BaseModel):
    current_score_probability: float
    current_risk_band: str
    projection_30d: float
    projection_60d: float
    projection_90d: float
    note: str
