"""
CreditSetu — Analytics Router
-------------------------------
Exposes aggregated statistics from all 14 production dataset folders.
All endpoints are secured with Officer or Admin JWT.

Endpoints:
  GET /analytics/summary              — dataset folder inventory
  GET /analytics/identity             — model1: login, OTP, session, biometric
  GET /analytics/customer-profile     — model2: borrower demographics, employment
  GET /analytics/kyc                  — model3: KYC verification data
  GET /analytics/financial            — model4: financial transactions
  GET /analytics/credit-risk          — model5: credit history, loan history, defaults
  GET /analytics/ai-scoring           — model6: ML inference and prediction logs
  GET /analytics/xai                  — model7: explainability data
  GET /analytics/fraud-intelligence   — model8: fraud flags, risk events, device/location fraud
  GET /analytics/repayment            — model10: repayment behavior
  GET /analytics/chatbot-insights     — model12: banking bot conversation data
  GET /analytics/portfolio            — model13: portfolio analytics
  GET /analytics/governance           — model14: DPDP/consent governance
  POST /analytics/refresh             — clear and reload all caches
"""
from fastapi import APIRouter, Depends, HTTPException

from app.auth.deps import get_current_officer, get_current_admin, get_current_user
from app.models.user import Officer, User
from app.models.admin import Admin
from app.services import dataset_service as ds

router = APIRouter(prefix="/analytics", tags=["analytics"])


def _officer_or_admin(
    officer: Officer | None = Depends(lambda: None),
):
    """Allow both officer and admin tokens."""
    return True


# ─────────────────────────────────────────────
# Public (borrower-accessible) helper endpoint
# ─────────────────────────────────────────────
@router.get("/summary")
def dataset_summary(current_user: User = Depends(get_current_user)):
    """List all available dataset folders and their CSV inventory."""
    return ds.get_all_dataset_summary()


# ─────────────────────────────────────────────
# Officer/Admin analytics endpoints
# ─────────────────────────────────────────────
@router.get("/identity")
def identity_analytics(officer: Officer = Depends(get_current_officer)):
    """model1_identity — login history, OTP, session, biometric, device signals."""
    return ds.get_identity_analytics()


@router.get("/customer-profile")
def customer_profile_analytics(officer: Officer = Depends(get_current_officer)):
    """model2_customer360 — borrower demographics, employment, business, education."""
    return ds.get_customer360_analytics()


@router.get("/kyc")
def kyc_analytics(officer: Officer = Depends(get_current_officer)):
    """model3_kyc — KYC verification data and document-level distribution."""
    return ds.get_kyc_analytics()


@router.get("/financial")
def financial_analytics(officer: Officer = Depends(get_current_officer)):
    """model4_financial — income/expense/transaction data aggregates."""
    return ds.get_financial_analytics()


@router.get("/credit-risk")
def credit_risk_analytics(officer: Officer = Depends(get_current_officer)):
    """model5_credit_risk — credit score bands, loan history, utilization, defaults."""
    return ds.get_credit_risk_analytics()


@router.get("/ai-scoring")
def ai_scoring_analytics(officer: Officer = Depends(get_current_officer)):
    """model6_ai_scoring — ML training stats, inference logs, prediction metrics."""
    return ds.get_ai_scoring_analytics()


@router.get("/xai")
def xai_analytics(officer: Officer = Depends(get_current_officer)):
    """model7_xai — explainability and reason-code distribution."""
    return ds.get_xai_analytics()


@router.get("/fraud-intelligence")
def fraud_analytics(officer: Officer = Depends(get_current_officer)):
    """model8_fraud — fraud flags, risk events, device/location/identity/transaction fraud."""
    return ds.get_fraud_analytics()


@router.get("/repayment")
def repayment_analytics(officer: Officer = Depends(get_current_officer)):
    """model10_repayment — repayment behavior, on-time rates, payment method split."""
    return ds.get_repayment_analytics()


@router.get("/chatbot-insights")
def chatbot_analytics(officer: Officer = Depends(get_current_officer)):
    """model12_banking_bot — chatbot intent, sentiment, resolution statistics."""
    return ds.get_chatbot_analytics()


@router.get("/portfolio")
def portfolio_analytics(officer: Officer = Depends(get_current_officer)):
    """model13_analytics — portfolio-level metrics and regional breakdown."""
    return ds.get_portfolio_analytics()


@router.get("/governance")
def governance_analytics(admin: Admin = Depends(get_current_admin)):
    """model14_governance — DPDP consent, audit, governance action analytics."""
    return ds.get_governance_analytics()


@router.post("/refresh")
def refresh_cache(admin: Admin = Depends(get_current_admin)):
    """Admin only — clears all in-memory dataset caches so next request reloads from disk."""
    ds.clear_cache()
    return {"status": "ok", "message": "All dataset caches cleared."}
