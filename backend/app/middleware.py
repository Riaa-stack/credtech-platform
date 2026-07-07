"""
CreditSetu — Request Logging Middleware
-------------------------------------------
Writes one RequestLog row per API call. This is what the admin 'System
Analytics' chart reads from — a real, growing time series of actual
traffic, not a fabricated trend line. Deliberately excludes bodies/headers
to stay lightweight and avoid logging anything sensitive.
"""
import time

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

from app.database import SessionLocal
from app.models.request_log import RequestLog

# Don't log the health check or docs — they'd dominate the chart with noise.
EXCLUDED_PATHS = {"/health", "/docs", "/redoc", "/openapi.json"}


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start) * 1000

        if request.url.path not in EXCLUDED_PATHS:
            db = SessionLocal()
            try:
                db.add(RequestLog(
                    method=request.method,
                    path=request.url.path,
                    status_code=response.status_code,
                    duration_ms=round(duration_ms, 2),
                ))
                db.commit()
            except Exception:
                db.rollback()
            finally:
                db.close()

        return response
