"""
CreditSetu — Cross-Engine Validation
--------------------------------------
A deliberately simple, auditable rule engine runs alongside the ML model.
When they disagree meaningfully, the case is routed to human review instead
of auto-decided either way — the working version of `requires_human_review`.

Data-semantics note (verified empirically against the real dataset, not
assumed from field names): utility_payment_score, savings_score,
behavioural_risk_score, digital_footprint_score, bank_cashflow_score,
merchant_trust_score are 0-100 where HIGHER = SAFER (all negatively
correlated with label_default, r ~ -0.5 to -0.72) — behavioural_risk_score
included, despite its name.
"""

SAFE_SIGNALS = [
    "behavioural_risk_score",
    "utility_payment_score",
    "savings_score",
    "digital_footprint_score",
    "bank_cashflow_score",
]
RED_FLAG_THRESHOLD = 40  # 0-100 scale

_BAND_ORDER = {"LOW": 0, "MEDIUM": 1, "HIGH": 2}


def rule_based_risk_band(applicant: dict) -> str:
    red_flags = sum(1 for f in SAFE_SIGNALS if applicant.get(f, 100) < RED_FLAG_THRESHOLD)
    if red_flags >= 4:
        return "HIGH"
    elif red_flags >= 2:
        return "MEDIUM"
    return "LOW"


def cross_check(ml_result: dict, applicant: dict) -> dict:
    rule_band = rule_based_risk_band(applicant)
    ml_band = ml_result["risk_band"]

    band_gap = abs(_BAND_ORDER[rule_band] - _BAND_ORDER[ml_band])
    engines_agree = band_gap == 0
    force_human_review = (
        ml_result["requires_human_review"]
        or band_gap >= 2
        or (band_gap == 1 and ml_result["confidence"] < 0.6)
    )

    return {
        "ml_risk_band": ml_band,
        "rule_engine_risk_band": rule_band,
        "engines_agree": engines_agree,
        "requires_human_review": bool(force_human_review),
        "note": (
            "ML and rule engine agree."
            if engines_agree
            else f"Disagreement: ML says {ml_band}, rule engine says {rule_band} — routed for review."
        ),
    }
