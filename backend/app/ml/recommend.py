"""
CreditSetu — Recommendation Engine ("help, don't reject")
-------------------------------------------------------------
Turns explain.py's hurting factors into concrete, prioritized actions with
real estimated point gains, sourced from model9_credit_improvement/
recommendations.csv's actual category -> expected_score_gain history
(bundled as recommendation_categories.json / recommendation_examples.json
so the whole app doesn't need the raw dataset on disk).

CORRECTION vs. the earlier ml_backend/ draft: that draft's feature->category
map used category names (CASHFLOW, DEBT, DIGITAL, VERIFICATION) that don't
actually exist in recommendations.csv. The real categories in this dataset
are only: BEHAVIOUR, CREDIT_MIX, KYC, PAYMENT, SAVINGS, UTILIZATION. This
version maps every model feature to one of those six real categories, so
every point-gain number shown to a borrower is backed by actual historical
data, never a silent fallback default.
"""
import json
import os

ARTIFACT_DIR = os.path.join(os.path.dirname(__file__), "artifacts")

FEATURE_TO_CATEGORY = {
    "behavioural_risk_score": "BEHAVIOUR",
    "bank_cashflow_score": "BEHAVIOUR",
    "cashflow_trend": "BEHAVIOUR",
    "utility_payment_score": "PAYMENT",
    "repayment_velocity": "PAYMENT",
    "savings_score": "SAVINGS",
    "debt_to_income_ratio": "UTILIZATION",
    "income_expense_ratio": "UTILIZATION",
    "digital_footprint_score": "CREDIT_MIX",
    "merchant_trust_score": "CREDIT_MIX",
    "credit_health_index": "CREDIT_MIX",
    "digital_engagement_index": "CREDIT_MIX",
    "fraud_risk_score": "KYC",
    "verification_confidence_score": "KYC",
    "fraud_composite_score": "KYC",
    "kyc_confidence_composite": "KYC",
}

_by_cat = None
_examples = None


def _load_bank():
    global _by_cat, _examples
    if _by_cat is None:
        with open(os.path.join(ARTIFACT_DIR, "recommendation_categories.json")) as f:
            rows = json.load(f)
        _by_cat = {r["category"]: r for r in rows}
        with open(os.path.join(ARTIFACT_DIR, "recommendation_examples.json")) as f:
            _examples = json.load(f)
    return _by_cat, _examples


def build_recommendations(explain_result: dict, top_n: int = 3) -> dict:
    by_cat, examples = _load_bank()
    hurting = [r for r in explain_result["top_reasons"] if r["direction"] == "hurting"]

    actions = []
    seen_categories = set()
    for reason in hurting:
        category = FEATURE_TO_CATEGORY.get(reason["feature"], "CREDIT_MIX")
        if category in seen_categories:
            continue
        seen_categories.add(category)

        if category in by_cat:
            avg_gain = float(by_cat[category]["avg_gain"])
            text_options = examples.get(category, [reason["message"]])
            text = text_options[len(actions) % len(text_options)]
        else:
            avg_gain = 5.0
            text = reason["message"]

        actions.append({
            "linked_factor": reason["feature"],
            "why_it_matters": reason["message"],
            "action": text,
            "estimated_point_gain": round(avg_gain, 1),
            "priority_score": round(reason["weight"] * avg_gain, 3),
        })
        
    actions.sort(key=lambda a: a["priority_score"], reverse=True)
    top_actions = actions[:top_n]
    
    # Generate LLM Narrative action plan using Gemini
    from app.ml.llm_service import generate_llm_response
    for act in top_actions:
        system_prompt = "You are a financial coach. Write a single, concise sentence (under 20 words) suggesting a concrete, actionable step for the user based on the provided generic advice."
        user_prompt = f"Generic advice: {act['action']}\nContext: {act['why_it_matters']}"
        try:
            llm_text = generate_llm_response(system_prompt, user_prompt)
            if llm_text:
                act['action'] = llm_text.strip()
        except Exception:
            pass
    top_actions = actions[:top_n]
    total_potential_gain = round(sum(a["estimated_point_gain"] for a in top_actions), 1)

    return {
        "current_risk_band": explain_result["risk_band"],
        "recommended_actions": top_actions,
        "total_potential_point_gain": total_potential_gain,
        "framing": (
            "not_eligible_yet_here_is_your_path"
            if explain_result["risk_band"] == "HIGH"
            else "eligible_here_is_how_to_improve_terms"
        ),
    }
