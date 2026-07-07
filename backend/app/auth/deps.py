from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.security import decode_token
from app.models.user import User, Officer
from app.models.admin import Admin

# Three separate token URLs so Swagger UI / clients never conflate borrower,
# officer, and admin scopes — each is a fully separate auth flow.
borrower_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)
officer_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/officer/login", auto_error=False)
admin_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/admin/login", auto_error=False)


def _unauthorized(detail="Could not validate credentials"):
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail,
                          headers={"WWW-Authenticate": "Bearer"})


def get_current_user(token: str = Depends(borrower_oauth2_scheme), db: Session = Depends(get_db)) -> User:
    if not token:
        raise _unauthorized("Not authenticated")
    try:
        payload = decode_token(token)
    except ValueError:
        raise _unauthorized()
    if payload.get("scope") != "borrower":
        raise _unauthorized("This token is not a borrower token")
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user or not user.is_active:
        raise _unauthorized("User not found or inactive")
    return user


def get_current_officer(token: str = Depends(officer_oauth2_scheme), db: Session = Depends(get_db)) -> Officer:
    if not token:
        raise _unauthorized("Not authenticated")
    try:
        payload = decode_token(token)
    except ValueError:
        raise _unauthorized()
    if payload.get("scope") != "officer":
        raise _unauthorized("This token is not an officer token")
    officer = db.query(Officer).filter(Officer.id == payload["sub"]).first()
    if not officer or not officer.is_active:
        raise _unauthorized("Officer not found or inactive")
    return officer


def get_current_admin(token: str = Depends(admin_oauth2_scheme), db: Session = Depends(get_db)) -> Admin:
    if not token:
        raise _unauthorized("Not authenticated")
    try:
        payload = decode_token(token)
    except ValueError:
        raise _unauthorized()
    if payload.get("scope") != "admin":
        raise _unauthorized("This token is not an admin token")
    admin = db.query(Admin).filter(Admin.id == payload["sub"]).first()
    if not admin or not admin.is_active:
        raise _unauthorized("Admin not found or inactive")
    return admin
