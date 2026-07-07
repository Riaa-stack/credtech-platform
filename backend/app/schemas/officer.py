from typing import Optional
from pydantic import BaseModel, EmailStr


class OfficerLoginRequest(BaseModel):
    identifier: str  # employee_id or email
    password: str


class OfficerOut(BaseModel):
    id: str
    employee_id: str
    name: str
    email: EmailStr
    role: str
    branch_id: Optional[str] = None

    class Config:
        from_attributes = True


class ApplicantQueueItem(BaseModel):
    application_id: str
    user_name: str
    borrower_category: str
    risk_band: Optional[str] = None
    requires_human_review: Optional[bool] = None
    status: str
    branch_id: Optional[str] = None
    created_at: str


class DecisionRequest(BaseModel):
    application_id: str
    decision: str  # approve | reject | request_info
    notes: Optional[str] = None
