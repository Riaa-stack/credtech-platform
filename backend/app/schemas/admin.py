from typing import Optional
from pydantic import BaseModel, EmailStr


class AdminLoginRequest(BaseModel):
    email: str
    password: str


class AdminOut(BaseModel):
    id: str
    name: str
    email: EmailStr

    class Config:
        from_attributes = True


class OfficerCreateRequest(BaseModel):
    employee_id: str
    name: str
    email: EmailStr
    password: str
    role: str = "Loan Officer"
    branch_id: Optional[str] = None


class LoanProductCreateRequest(BaseModel):
    name: str
    roi_min: float
    roi_max: float
    max_amount: float
    max_tenure_months: int = 36
    category_config: Optional[str] = None
    status: str = "Active"


class PartnerBankCreateRequest(BaseModel):
    name: str
    code: str
    branch_count: int = 0
    status: str = "Active"


class AIModelCreateRequest(BaseModel):
    name: str
    model_type: str
    version: str
    accuracy_metric_name: str = "Test AUC-ROC"
    accuracy_value: float
    status: str = "Live"
