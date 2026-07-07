"""
Mocked OTP store. This sandbox has no network access to a real SMS/email
gateway (MSG91, Twilio, SES, etc.), so OTPs are generated and held in
memory here, and returned in the API response as `dev_otp` so the flow is
demoable end-to-end. WIRE A REAL GATEWAY before production: replace
`send_otp()`'s body with an actual provider call and stop returning
`dev_otp` in responses.
"""
import random
import datetime as dt

_otp_store: dict[str, tuple[str, dt.datetime]] = {}
OTP_TTL_MINUTES = 10


def send_otp(identifier: str) -> str:
    otp = f"{random.randint(0, 999999):06d}"
    _otp_store[identifier] = (otp, dt.datetime.utcnow() + dt.timedelta(minutes=OTP_TTL_MINUTES))
    return otp


def verify_otp(identifier: str, otp: str) -> bool:
    record = _otp_store.get(identifier)
    if not record:
        return False
    stored_otp, expires_at = record
    if dt.datetime.utcnow() > expires_at:
        del _otp_store[identifier]
        return False
    ok = stored_otp == otp
    if ok:
        del _otp_store[identifier]
    return ok
