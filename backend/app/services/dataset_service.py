"""
CreditSetu — Dataset Service
------------------------------
Central loader for all 14 production dataset folders.
Loads CSV files lazily (on first request), caches aggregated statistics
in memory. Uses DATASETS_PATH env variable to locate the datasets root.

All 14 model datasets are covered:
  model1_identity   — login/session/OTP/security events
  model2_customer360 — borrower profile, employment, education, business
  model3_kyc         — KYC verification data
  model4_financial   — financial data
  model5_credit_risk — credit history, loan history, utilization, defaults
  model6_ai_scoring  — training/inference logs (background_sample already bundled)
  model7_xai         — explainability / reason codes
  model8_fraud       — fraud flags, risk events, device/location fraud
  model9_credit_improvement — recommendations (already bundled as JSON artifacts)
  model10_repayment  — repayment behavior
  model11_officer    — officer/branch data (already in seed_source/)
  model12_banking_bot — chatbot conversation data
  model13_analytics  — portfolio analytics
  model14_governance — DPDP consent, audit governance
"""
import os
import logging
from functools import lru_cache
from typing import Optional

import pandas as pd
import numpy as np

from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

# ── Cache dict: model_key -> dict of {csv_stem: DataFrame or summary_dict}
_cache: dict[str, dict] = {}


def _datasets_root() -> str:
    return settings.DATASETS_PATH


def _model_dir(model: str) -> str:
    return os.path.join(_datasets_root(), model)


def _load_csv(model: str, filename: str, nrows: Optional[int] = None) -> Optional[pd.DataFrame]:
    """Load a single CSV from a model folder. Returns None if file missing."""
    path = os.path.join(_model_dir(model), filename)
    if not os.path.exists(path):
        logger.warning(f"Dataset file not found: {path}")
        return None
    try:
        df = pd.read_csv(path, nrows=nrows, low_memory=False)
        logger.info(f"Loaded {path} ({len(df)} rows)")
        return df
    except Exception as e:
        logger.error(f"Failed to load {path}: {e}")
        return None


def _safe_mean(series) -> Optional[float]:
    try:
        val = series.mean()
        return round(float(val), 4) if not pd.isna(val) else None
    except Exception:
        return None


def _safe_pct(series, label: str) -> dict:
    try:
        counts = series.value_counts(normalize=True) * 100
        return {str(k): round(float(v), 2) for k, v in counts.head(10).items()}
    except Exception:
        return {}


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 1 — Identity & Authentication
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_identity_analytics() -> dict:
    if "identity" in _cache:
        return _cache["identity"]

    m = "model1_identity"
    result = {}

    # Login history
    df_login = _load_csv(m, "login_history.csv", nrows=5000)
    if df_login is not None:
        result["total_logins"] = len(df_login)
        result["login_success_rate"] = _safe_pct(
            df_login.get("login_status", df_login.iloc[:, 0]), "status"
        )
        # If there's a 'login_method' column
        if "login_method" in df_login.columns:
            result["login_methods"] = _safe_pct(df_login["login_method"], "method")

    # Security events
    df_sec = _load_csv(m, "security_events.csv", nrows=5000)
    if df_sec is not None:
        result["total_security_events"] = len(df_sec)
        if "event_type" in df_sec.columns:
            result["security_event_types"] = _safe_pct(df_sec["event_type"], "type")
        if "severity" in df_sec.columns:
            result["security_severity_dist"] = _safe_pct(df_sec["severity"], "severity")

    # OTP logs
    df_otp = _load_csv(m, "otp_logs.csv", nrows=5000)
    if df_otp is not None:
        result["total_otp_events"] = len(df_otp)
        if "status" in df_otp.columns:
            result["otp_success_rate"] = _safe_pct(df_otp["status"], "status")

    # Session logs
    df_sess = _load_csv(m, "session_logs.csv", nrows=5000)
    if df_sess is not None:
        result["total_sessions"] = len(df_sess)
        if "session_duration_seconds" in df_sess.columns:
            result["avg_session_duration_sec"] = _safe_mean(df_sess["session_duration_seconds"])

    # Biometric
    df_bio = _load_csv(m, "biometric_auth.csv", nrows=3000)
    if df_bio is not None:
        result["total_biometric_auths"] = len(df_bio)
        if "auth_result" in df_bio.columns:
            result["biometric_success_rate"] = _safe_pct(df_bio["auth_result"], "result")

    # Device info
    df_dev = _load_csv(m, "device_information.csv", nrows=3000)
    if df_dev is not None:
        result["total_devices"] = len(df_dev)
        if "device_type" in df_dev.columns:
            result["device_types"] = _safe_pct(df_dev["device_type"], "device_type")
        if "os_type" in df_dev.columns:
            result["os_distribution"] = _safe_pct(df_dev["os_type"], "os_type")

    # Blocked devices
    df_blocked = _load_csv(m, "blocked_devices.csv")
    if df_blocked is not None:
        result["blocked_devices_count"] = len(df_blocked)

    _cache["identity"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 2 — Customer 360
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_customer360_analytics() -> dict:
    if "customer360" in _cache:
        return _cache["customer360"]

    m = "model2_customer360"
    result = {}

    df_borrow = _load_csv(m, "borrower_profile.csv", nrows=5000)
    if df_borrow is not None:
        result["total_borrowers"] = len(df_borrow)
        for col in ["gender", "city", "state", "category_config", "document_level", "age_group"]:
            if col in df_borrow.columns:
                result[f"borrower_{col}_dist"] = _safe_pct(df_borrow[col], col)
        if "age" in df_borrow.columns:
            result["avg_age"] = _safe_mean(df_borrow["age"])

    df_emp = _load_csv(m, "employment_history.csv", nrows=5000)
    if df_emp is not None:
        result["employment_records"] = len(df_emp)
        for col in ["employment_type", "income_type", "sector"]:
            if col in df_emp.columns:
                result[f"employment_{col}_dist"] = _safe_pct(df_emp[col], col)
        if "monthly_income" in df_emp.columns:
            result["avg_monthly_income"] = _safe_mean(df_emp["monthly_income"])

    df_biz = _load_csv(m, "business_profile.csv", nrows=3000)
    if df_biz is not None:
        result["business_profiles"] = len(df_biz)
        for col in ["business_type", "business_age_years"]:
            if col in df_biz.columns:
                result[f"business_{col}_dist"] = _safe_pct(df_biz[col], col)

    df_edu = _load_csv(m, "education_profile.csv", nrows=3000)
    if df_edu is not None:
        result["education_records"] = len(df_edu)
        if "education_level" in df_edu.columns:
            result["education_dist"] = _safe_pct(df_edu["education_level"], "education_level")

    _cache["customer360"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 5 — Credit Risk
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_credit_risk_analytics() -> dict:
    if "credit_risk" in _cache:
        return _cache["credit_risk"]

    m = "model5_credit_risk"
    result = {}

    df_hist = _load_csv(m, "credit_history.csv", nrows=5000)
    if df_hist is not None:
        result["credit_history_records"] = len(df_hist)
        if "credit_score" in df_hist.columns:
            result["avg_credit_score"] = _safe_mean(df_hist["credit_score"])
            score = df_hist["credit_score"].dropna()
            result["credit_score_bands"] = {
                "poor_300_579": int((score < 580).sum()),
                "fair_580_669": int(((score >= 580) & (score < 670)).sum()),
                "good_670_739": int(((score >= 670) & (score < 740)).sum()),
                "very_good_740_799": int(((score >= 740) & (score < 800)).sum()),
                "exceptional_800_plus": int((score >= 800).sum()),
            }

    df_loan = _load_csv(m, "loan_history.csv", nrows=5000)
    if df_loan is not None:
        result["loan_history_records"] = len(df_loan)
        for col in ["loan_type", "loan_status", "lender_type"]:
            if col in df_loan.columns:
                result[f"loan_{col}_dist"] = _safe_pct(df_loan[col], col)
        if "loan_amount" in df_loan.columns:
            result["avg_loan_amount"] = _safe_mean(df_loan["loan_amount"])

    df_util = _load_csv(m, "credit_utilization.csv", nrows=5000)
    if df_util is not None:
        if "utilization_rate" in df_util.columns:
            result["avg_credit_utilization_pct"] = _safe_mean(df_util["utilization_rate"] * 100
                                                               if df_util["utilization_rate"].max() <= 1
                                                               else df_util["utilization_rate"])

    df_default = _load_csv(m, "default_history.csv", nrows=5000)
    if df_default is not None:
        result["default_records"] = len(df_default)
        if "default_status" in df_default.columns:
            result["default_status_dist"] = _safe_pct(df_default["default_status"], "status")

    df_score_hist = _load_csv(m, "credit_score_history.csv", nrows=5000)
    if df_score_hist is not None:
        result["score_history_records"] = len(df_score_hist)
        if "credit_score" in df_score_hist.columns:
            monthly = df_score_hist.groupby(
                df_score_hist.columns[1] if len(df_score_hist.columns) > 1 else df_score_hist.index
            )["credit_score"].mean() if "credit_score" in df_score_hist.columns else None
            if monthly is not None:
                result["avg_score_trend"] = _safe_mean(df_score_hist["credit_score"])

    df_settle = _load_csv(m, "settlement_history.csv")
    if df_settle is not None:
        result["settlement_records"] = len(df_settle)

    df_mix = _load_csv(m, "credit_mix.csv", nrows=3000)
    if df_mix is not None:
        if "credit_type" in df_mix.columns:
            result["credit_mix_dist"] = _safe_pct(df_mix["credit_type"], "credit_type")

    df_coll = _load_csv(m, "collection_history.csv", nrows=3000)
    if df_coll is not None:
        result["collection_records"] = len(df_coll)

    _cache["credit_risk"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 6 — AI Scoring Analytics
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_ai_scoring_analytics() -> dict:
    if "ai_scoring" in _cache:
        return _cache["ai_scoring"]

    m = "model6_ai_scoring"
    result = {}

    df_score = _load_csv(m, "credit_scoring_dataset.csv", nrows=5000)
    if df_score is not None:
        result["total_scored_applications"] = len(df_score)
        if "label_default" in df_score.columns:
            result["overall_default_rate_pct"] = round(float(df_score["label_default"].mean() * 100), 2)
        if "category_config" in df_score.columns:
            result["category_distribution"] = _safe_pct(df_score["category_config"], "cat")
        # Feature averages
        feature_cols = [
            "utility_payment_score", "behavioural_risk_score", "bank_cashflow_score",
            "savings_score", "fraud_risk_score", "digital_footprint_score"
        ]
        result["feature_averages"] = {}
        for col in feature_cols:
            if col in df_score.columns:
                result["feature_averages"][col] = _safe_mean(df_score[col])

    df_inf = _load_csv(m, "inference_logs.csv", nrows=5000)
    if df_inf is not None:
        result["inference_log_records"] = len(df_inf)
        if "risk_band" in df_inf.columns:
            result["risk_band_distribution"] = _safe_pct(df_inf["risk_band"], "band")
        if "risk_probability" in df_inf.columns:
            result["avg_risk_probability"] = _safe_mean(df_inf["risk_probability"])

    df_pred = _load_csv(m, "prediction_logs.csv", nrows=5000)
    if df_pred is not None:
        result["prediction_log_records"] = len(df_pred)
        if "model_decision" in df_pred.columns:
            result["model_decision_dist"] = _safe_pct(df_pred["model_decision"], "decision")

    df_train = _load_csv(m, "training_dataset.csv", nrows=2000)
    if df_train is not None:
        result["training_rows"] = len(df_train)

    df_test = _load_csv(m, "testing_dataset.csv")
    if df_test is not None:
        result["testing_rows"] = len(df_test)

    df_val = _load_csv(m, "validation_dataset.csv")
    if df_val is not None:
        result["validation_rows"] = len(df_val)

    _cache["ai_scoring"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 7 — XAI Analytics
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_xai_analytics() -> dict:
    if "xai" in _cache:
        return _cache["xai"]

    m = "model7_xai"
    result = {"model": "model7_xai"}

    # List all CSVs in the folder and load what's available
    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs[:5]:  # Load first 5
            df = _load_csv(m, csv_file, nrows=2000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                result[csv_file.replace(".csv", "_columns")] = list(df.columns[:10])
    else:
        result["status"] = "Dataset folder not found"

    _cache["xai"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 8 — Fraud Intelligence
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_fraud_analytics() -> dict:
    if "fraud" in _cache:
        return _cache["fraud"]

    m = "model8_fraud"
    result = {}

    df_flags = _load_csv(m, "fraud_flags.csv", nrows=5000)
    if df_flags is not None:
        result["total_fraud_flags"] = len(df_flags)
        for col in ["fraud_type", "flag_status", "risk_level"]:
            if col in df_flags.columns:
                result[f"fraud_flag_{col}_dist"] = _safe_pct(df_flags[col], col)
        if "fraud_score" in df_flags.columns:
            result["avg_fraud_score"] = _safe_mean(df_flags["fraud_score"])

    df_risk = _load_csv(m, "risk_events.csv", nrows=5000)
    if df_risk is not None:
        result["total_risk_events"] = len(df_risk)
        for col in ["event_type", "severity", "resolution_status"]:
            if col in df_risk.columns:
                result[f"risk_event_{col}_dist"] = _safe_pct(df_risk[col], col)

    df_dev_fraud = _load_csv(m, "device_fraud.csv", nrows=3000)
    if df_dev_fraud is not None:
        result["device_fraud_records"] = len(df_dev_fraud)

    df_dup = _load_csv(m, "duplicate_identity.csv")
    if df_dup is not None:
        result["duplicate_identity_records"] = len(df_dup)

    df_id_fraud = _load_csv(m, "identity_fraud.csv", nrows=3000)
    if df_id_fraud is not None:
        result["identity_fraud_records"] = len(df_id_fraud)
        for col in ["fraud_method", "detection_method"]:
            if col in df_id_fraud.columns:
                result[f"identity_fraud_{col}_dist"] = _safe_pct(df_id_fraud[col], col)

    df_loc_fraud = _load_csv(m, "location_fraud.csv", nrows=3000)
    if df_loc_fraud is not None:
        result["location_fraud_records"] = len(df_loc_fraud)

    df_txn_fraud = _load_csv(m, "transaction_fraud.csv", nrows=3000)
    if df_txn_fraud is not None:
        result["transaction_fraud_records"] = len(df_txn_fraud)

    df_resol = _load_csv(m, "fraud_resolution.csv", nrows=3000)
    if df_resol is not None:
        result["fraud_resolution_records"] = len(df_resol)
        if "resolution_outcome" in df_resol.columns:
            result["resolution_outcome_dist"] = _safe_pct(df_resol["resolution_outcome"], "outcome")

    _cache["fraud"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 10 — Repayment Analytics
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_repayment_analytics() -> dict:
    if "repayment" in _cache:
        return _cache["repayment"]

    m = "model10_repayment"
    result = {"model": "model10_repayment"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                # Look for repayment-specific columns
                for col in ["repayment_status", "on_time", "days_late", "payment_method"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)
                if "amount_paid" in df.columns:
                    result[f"{csv_file.replace('.csv', '')}_avg_amount_paid"] = _safe_mean(df["amount_paid"])

    _cache["repayment"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 12 — Banking Bot Analytics
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_chatbot_analytics() -> dict:
    if "chatbot" in _cache:
        return _cache["chatbot"]

    m = "model12_banking_bot"
    result = {"model": "model12_banking_bot"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                for col in ["intent", "category", "sentiment", "resolution_status"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)

    _cache["chatbot"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 13 — Portfolio Analytics
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_portfolio_analytics() -> dict:
    if "portfolio" in _cache:
        return _cache["portfolio"]

    m = "model13_analytics"
    result = {"model": "model13_analytics"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                for col in ["metric_name", "category", "region", "period"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)
                for col in ["metric_value", "value", "amount"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_avg_{col}"] = _safe_mean(df[col])

    _cache["portfolio"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 14 — Governance / DPDP
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_governance_analytics() -> dict:
    if "governance" in _cache:
        return _cache["governance"]

    m = "model14_governance"
    result = {"model": "model14_governance"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                for col in ["consent_type", "request_type", "status", "action_type"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)

    _cache["governance"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 3 — KYC
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_kyc_analytics() -> dict:
    if "kyc" in _cache:
        return _cache["kyc"]

    m = "model3_kyc"
    result = {"model": "model3_kyc"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                for col in ["kyc_status", "verification_method", "document_type", "kyc_level"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)

    _cache["kyc"] = result
    return result


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# MODEL 4 — Financial Data
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
def get_financial_analytics() -> dict:
    if "financial" in _cache:
        return _cache["financial"]

    m = "model4_financial"
    result = {"model": "model4_financial"}

    model_path = _model_dir(m)
    if os.path.exists(model_path):
        csvs = [f for f in os.listdir(model_path) if f.endswith(".csv")]
        result["available_files"] = csvs
        for csv_file in csvs:
            df = _load_csv(m, csv_file, nrows=5000)
            if df is not None:
                result[csv_file.replace(".csv", "_rows")] = len(df)
                for col in ["income_type", "transaction_type", "account_type"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_{col}_dist"] = _safe_pct(df[col], col)
                for col in ["amount", "balance", "monthly_income", "monthly_expense"]:
                    if col in df.columns:
                        result[f"{csv_file.replace('.csv', '')}_avg_{col}"] = _safe_mean(df[col])

    _cache["financial"] = result
    return result


def clear_cache():
    """Clear all cached analytics (useful for testing or force-refresh)."""
    _cache.clear()
    logger.info("Dataset analytics cache cleared.")


def get_all_dataset_summary() -> dict:
    """Quick summary of all available datasets — used by /analytics/summary endpoint."""
    root = _datasets_root()
    summary = {}
    if not os.path.exists(root):
        return {"error": f"DATASETS_PATH not found: {root}"}

    for folder in sorted(os.listdir(root)):
        folder_path = os.path.join(root, folder)
        if os.path.isdir(folder_path):
            csvs = [f for f in os.listdir(folder_path) if f.endswith(".csv")]
            total_size_mb = sum(
                os.path.getsize(os.path.join(folder_path, f)) for f in csvs
            ) / 1_000_000
            summary[folder] = {
                "csv_count": len(csvs),
                "files": csvs,
                "total_size_mb": round(total_size_mb, 2),
            }
    return summary
