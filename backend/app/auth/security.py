"""
CreditSetu — Security primitives
-----------------------------------
Password hashing (bcrypt via passlib) + JWT issue/verify (python-jose).
Borrower tokens and officer tokens carry a `scope` claim so a borrower
JWT can never be replayed against officer-only routes and vice versa —
the spec is explicit that these are separate auth flows, never mixed.
"""
import datetime as dt
from typing import Optional

from jose import jwt, JWTError
from passlib.context import CryptContext

from app.config import get_settings

settings = get_settings()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject: str, scope: str, expires_minutes: Optional[int] = None) -> str:
    """scope is 'borrower', 'officer', or 'admin' — enforced on every protected route."""
    default_minutes = {
        "officer": settings.OFFICER_TOKEN_EXPIRE_MINUTES,
        "admin": settings.ADMIN_TOKEN_EXPIRE_MINUTES,
    }.get(scope, settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    expire_minutes = expires_minutes or default_minutes
    expire = dt.datetime.utcnow() + dt.timedelta(minutes=expire_minutes)
    payload = {"sub": subject, "scope": scope, "exp": expire, "iat": dt.datetime.utcnow()}
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
    except JWTError as e:
        raise ValueError(f"invalid token: {e}")
