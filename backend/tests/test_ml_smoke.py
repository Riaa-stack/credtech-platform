"""
Standalone smoke test for the ML core — deliberately has NO dependency on
fastapi/sqlalchemy/etc, so it runs with just `pip install pandas scikit-learn
joblib` (or even in an environment where the full API stack isn't installed
yet) to sanity-check the model + explainability + rule engine + recommendations
before you stand up the full service.

Run with:  python -m tests.test_ml_smoke   (from the project root)
"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pandas as pd
from app.ml.scoring_engine import score_applicant, get_metadata
from app.ml.explain import explain_applicant
from app.ml.cross_validate import cross_check
from app.ml.recommend import build_recommendations

MODEL_FEATURES = [
    "utility_payment_score", "digital_footprint_score", "behavioural_risk_score",
    "savings_score", "merchant_trust_score", "bank_cashflow_score", "fraud_risk_score",
    "verification_confidence_score", "age", "debt_to_income_ratio", "income_expense_ratio",
    "repayment_velocity", "cashflow_trend", "digital_engagement_index",
    "fraud_composite_score", "kyc_confidence_composite", "credit_health_index",
]


def main():
    demo_path = os.path.join(os.path.dirname(__file__), "..", "app", "seed_source", "demo_applicants.csv")
    demo = pd.read_csv(demo_path)

    meta = get_metadata()
    print(f"Model: {meta['algorithm']}, test AUC {meta['test_auc']}, threshold {meta['operating_threshold']}")

    for label, subset in [("risky (label_default=1)", demo[demo.label_default == 1]),
                           ("safe (label_default=0)", demo[demo.label_default == 0])]:
        row = subset.iloc[0]
        features = {f: float(row[f]) for f in MODEL_FEATURES}

        quick = score_applicant(features)
        full = explain_applicant(features, top_k=4)
        validation = cross_check(full, features)
        recs = build_recommendations(explain_applicant(features, top_k=6))

        print(f"\n--- {label} ---")
        print("quick score:", quick)
        print("cross-validation:", validation)
        print("recommended actions:", len(recs["recommended_actions"]),
              "total potential gain:", recs["total_potential_point_gain"])

        assert quick["risk_band"] == full["risk_band"], "quick and full scoring paths disagree on band"

    print("\nAll smoke assertions passed.")


if __name__ == "__main__":
    main()
