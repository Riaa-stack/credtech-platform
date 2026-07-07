from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class SignupStart(BaseModel):
    name: str
    mobile: str = Field(..., min_length=10, max_length=15)


class OTPVerify(BaseModel):
    mobile: str
    otp: str


class EmailStartRequest(BaseModel):
    mobile: str
    email: EmailStr


class SignupComplete(BaseModel):
    mobile: str
    email: EmailStr
    password: str = Field(..., min_length=8)


class EmailOTPVerify(BaseModel):
    email: EmailStr
    otp: str


class LoginRequest(BaseModel):
    identifier: str  # mobile or email
    password: str


class OTPLoginRequest(BaseModel):
    mobile: str
    otp: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    scope: str


class UserOut(BaseModel):
    id: str
    name: str
    mobile: str
    email: Optional[EmailStr] = None
    mobile_verified: bool
    email_verified: bool
    category: Optional[str] = None
    category_config: Optional[str] = None
    document_level: Optional[str] = None
    re_kyc_required: bool

    class Config:
        from_attributes = True
