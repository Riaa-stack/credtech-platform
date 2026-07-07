from typing import Optional
from pydantic import BaseModel


class ConsentGrantRequest(BaseModel):
    consent_type: str  # AA_BANK_DATA | DIGILOCKER_DOCS | ALT_VERIFICATION | GEO_LOCATION


class ConsentOut(BaseModel):
    id: str
    consent_type: str
    granted: bool
    retention_period_days: int

    class Config:
        from_attributes = True


class PrivacyRequestCreate(BaseModel):
    request_type: str  # DATA_EXPORT | DATA_DELETE


class PrivacyRequestOut(BaseModel):
    id: str
    request_type: str
    status: str

    class Config:
        from_attributes = True
