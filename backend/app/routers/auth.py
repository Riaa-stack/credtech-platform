from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import get_settings
from app.models.user import User
from app.auth.security import hash_password, verify_password, create_access_token
from app.auth.deps import get_current_user
from app.schemas.auth import (
    SignupStart, OTPVerify, SignupComplete, EmailOTPVerify, EmailStartRequest,
    LoginRequest, OTPLoginRequest, TokenResponse, UserOut,
)
from pydantic import BaseModel

settings = get_settings()


class MobileOnly(BaseModel):
    mobile: str


from app.routers._otp import send_otp, verify_otp

router = APIRouter(prefix="/auth", tags=["auth"])


def _maybe_otp(otp: str) -> dict:
    """Only include dev_otp in response when EXPOSE_DEV_OTP=true (local dev)."""
    base = {"message": "OTP sent."}
    if settings.EXPOSE_DEV_OTP:
        base["dev_otp"] = otp
    return base


@router.post("/signup/start")
def signup_start(body: SignupStart, db: Session = Depends(get_db)):
    """Step 1: name + mobile → send OTP. Creates a not-yet-verified user row."""
    existing = db.query(User).filter(User.mobile == body.mobile).first()
    if existing and existing.mobile_verified:
        raise HTTPException(400, "This mobile number is already registered.")
    if not existing:
        existing = User(name=body.name, mobile=body.mobile, password_hash="", email=None)
        db.add(existing)
    else:
        existing.name = body.name
    db.commit()
    otp = send_otp(body.mobile)
    result = _maybe_otp(otp)
    result["message"] = "OTP sent to mobile."
    return result


@router.post("/signup/verify-mobile", response_model=UserOut)
def signup_verify_mobile(body: OTPVerify, db: Session = Depends(get_db)):
    """Step 2: OTP verify → mark mobile verified."""
    if not verify_otp(body.mobile, body.otp):
        raise HTTPException(400, "Invalid or expired OTP.")
    user = db.query(User).filter(User.mobile == body.mobile).first()
    if not user:
        raise HTTPException(404, "No signup in progress for this mobile number.")
    user.mobile_verified = True
    db.commit()
    db.refresh(user)
    return user


@router.post("/signup/email/start")
def signup_email_start(body: EmailStartRequest, db: Session = Depends(get_db)):
    """Step 3: email → send OTP to email."""
    user = db.query(User).filter(User.mobile == body.mobile).first()
    if not user or not user.mobile_verified:
        raise HTTPException(400, "Verify your mobile number first.")
    existing_email = db.query(User).filter(User.email == body.email, User.id != user.id).first()
    if existing_email:
        raise HTTPException(400, "This email is already registered.")
    user.email = body.email
    db.commit()
    otp = send_otp(body.email)
    result = _maybe_otp(otp)
    result["message"] = "OTP sent to email."
    return result


@router.post("/signup/email/verify", response_model=UserOut)
def signup_email_verify(body: EmailOTPVerify, db: Session = Depends(get_db)):
    """Step 4: email OTP verify."""
    if not verify_otp(body.email, body.otp):
        raise HTTPException(400, "Invalid or expired OTP.")
    user = db.query(User).filter(User.email == body.email).first()
    if not user:
        raise HTTPException(404, "No signup in progress for this email.")
    user.email_verified = True
    db.commit()
    db.refresh(user)
    return user


@router.post("/signup/complete", response_model=TokenResponse)
def signup_complete(body: SignupComplete, db: Session = Depends(get_db)):
    """Step 5: password creation → account is live, returns a session token."""
    user = db.query(User).filter(User.mobile == body.mobile).first()
    if not user:
        raise HTTPException(404, "No signup in progress for this mobile number.")
    if not user.mobile_verified:
        raise HTTPException(400, "Verify your mobile number first.")
    if body.email != user.email or not user.email_verified:
        raise HTTPException(400, "Verify your email first.")
    user.password_hash = hash_password(body.password)
    db.commit()
    token = create_access_token(subject=user.id, scope="borrower")
    return TokenResponse(access_token=token, scope="borrower")


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter((User.mobile == body.identifier) | (User.email == body.identifier))
        .first()
    )
    if not user or not user.password_hash or not verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect credentials.")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is inactive.")
    token = create_access_token(subject=user.id, scope="borrower")
    return TokenResponse(access_token=token, scope="borrower")


@router.post("/login/otp/start")
def login_otp_start(body: MobileOnly, db: Session = Depends(get_db)):
    """OTP fallback for returning users."""
    user = db.query(User).filter(User.mobile == body.mobile).first()
    if not user:
        raise HTTPException(404, "No account found for this mobile number.")
    otp = send_otp(body.mobile)
    result = _maybe_otp(otp)
    result["message"] = "OTP sent."
    return result


@router.post("/login/otp/verify", response_model=TokenResponse)
def login_otp_verify(body: OTPLoginRequest, db: Session = Depends(get_db)):
    if not verify_otp(body.mobile, body.otp):
        raise HTTPException(400, "Invalid or expired OTP.")
    user = db.query(User).filter(User.mobile == body.mobile).first()
    if not user:
        raise HTTPException(404, "Account not found.")
    token = create_access_token(subject=user.id, scope="borrower")
    return TokenResponse(access_token=token, scope="borrower")


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user
