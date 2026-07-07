"""
CreditSetu — Explainability
------------------------------
Same local-perturbation approach validated in the original ml_backend/
(SHAP wasn't installable there — no network — so this mirrors SHAP's
interventional idea: swap one feature for background values, measure the
shift in predicted risk). Swap-in note for real SHAP is documented below.

Output shape matches your dataset's ai_explainability.csv / reason_codes.csv
so a frontend built against the mock data needs no changes when this goes live.
"""
import numpy as np
import pandas as pd

from app.ml.scoring_engine import _load

FEATURE_REASON_MAP = {
    "behavioural_risk_score": (
        "Your day-to-day financial behaviour looks stable",
        "Some recent financial behaviour patterns look risky",
    ),
    "utility_payment_score": (
        "You pay utility bills consistently and on time",
        "Utility bill payments have been irregular",
    ),
    "bank_cashflow_score": (
        "Your bank account shows healthy, positive cashflow",
        "Your bank cashflow has been tight or negative recently",
    ),
    "savings_score": (
        "You maintain a regular savings habit",
        "Building a small regular savings habit would help",
    ),
    "fraud_risk_score": (
        "No unusual account or device risk signals found",
        "Some account activity needed extra verification",
    ),
    "digital_footprint_score": (
        "Your digital payment activity (UPI/apps) is strong",
        "Limited digital payment history was available",
    ),
    "verification_confidence_score": (
        "Your identity was verified with high confidence",
        "Identity was verified through an alternative path with lower confidence",
    ),
    "debt_to_income_ratio": (
        "Your existing debt is well within your income",
        "Existing debt is high relative to your income",
    ),
    "credit_health_index": (
        "Your overall credit health looks strong",
        "Your overall credit health has room to improve",
    ),
    "repayment_velocity": (
        "You tend to repay obligations promptly",
        "Repayments have been slower than typical",
    ),
    "cashflow_trend": (
        "Your cashflow trend is improving over time",
        "Your cashflow trend has been declining",
    ),
    "merchant_trust_score": (
        "Your UPI merchant network looks trustworthy",
        "Limited trusted-merchant transaction history was found",
    ),
    "income_expense_ratio": (
        "Your income comfortably covers your expenses",
        "Expenses are running close to or above income",
    ),
    "digital_engagement_index": (
        "Strong overall digital engagement supports your profile",
        "Limited digital engagement data was available",
    ),
    "fraud_composite_score": (
        "Composite fraud checks came back clean",
        "Composite fraud checks flagged items for review",
    ),
    "kyc_confidence_composite": (
        "KYC checks were completed with high confidence",
        "KYC confidence was lower than ideal — consider adding a document",
    ),
    "age": ("", ""),
}


def _local_contributions(model, X_row, X_background, feats, n_samples=200, seed=42):
    import shap
    
    # Extract the underlying LightGBM/HistGradientBoosting model from CalibratedClassifierCV if wrapped
    base_model = getattr(model, "estimator", model)
    if hasattr(base_model, "base_estimator"):
        base_model = base_model.base_estimator
        
    # Unpack FrozenEstimator from scikit-learn 1.5+
    if hasattr(base_model, "estimator"):
        base_model = base_model.estimator

    explainer = shap.TreeExplainer(base_model)
    shap_values = explainer.shap_values(X_row)
    
    # LightGBM binary classification shap_values might be a list (one for each class)
    # or a single array representing the positive class log odds.
    if isinstance(shap_values, list):
        sv = shap_values[1][0]
    else:
        sv = shap_values[0]
        
    base_pred = model.predict_proba(X_row)[:, 1][0]
    
    # The sum of SHAP values + expected_value = model output (in log odds).
    # For our simple JSON output, we map the shap values directly into the dict.
    contributions = dict(zip(feats, sv))
    return contributions, float(base_pred)


def explain_applicant(applicant_features: dict, top_k: int = 4) -> dict:
    model, feats, meta, background = _load()
    X_row = pd.DataFrame([applicant_features])[feats]

    contributions, risk_prob = _local_contributions(model, X_row, background[feats], feats)
    ranked = sorted(contributions.items(), key=lambda kv: abs(kv[1]), reverse=True)

    reasons = []
    for feat, contrib in ranked[:top_k]:
        pos_text, neg_text = FEATURE_REASON_MAP.get(feat, (feat, feat))
        if contrib > 0:
            reasons.append({"feature": feat, "direction": "hurting", "weight": round(abs(contrib), 4),
                             "message": neg_text or feat})
        else:
            reasons.append({"feature": feat, "direction": "helping", "weight": round(abs(contrib), 4),
                             "message": pos_text or feat})

    threshold = meta["operating_threshold"]
    confidence = 2 * abs(risk_prob - 0.5)
    requires_human_review = confidence < 0.35 or abs(risk_prob - threshold) < 0.05

    band = "HIGH" if risk_prob >= threshold else ("MEDIUM" if risk_prob >= threshold * 0.6 else "LOW")
    llm_summary = f"Based on the analysis of your profile, the AI determined your risk band as {band}. "
    if reasons:
        helpers = [r["message"] for r in reasons if r["direction"] == "helping"]
        hurters = [r["message"] for r in reasons if r["direction"] == "hurting"]
        
        if helpers:
            llm_summary += "Positively, " + ", ".join([h.lower() for h in helpers[:2]]) + ". "
        if hurters:
            llm_summary += "However, " + ", ".join([h.lower() for h in hurters[:2]]) + " requires attention."
    else:
        llm_summary += "There were no significant factors pulling your score in either direction."

    return {
        "risk_probability": round(risk_prob, 4),
        "risk_band": band,
        "decision_threshold": threshold,
        "top_reasons": reasons,
        "llm_summary": llm_summary,
        "confidence": round(float(confidence), 4),
        "requires_human_review": bool(requires_human_review),
        "model_version": meta["model_version"],
    }
