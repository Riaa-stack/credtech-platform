"""
CreditSetu — Scoring Engine
------------------------------
Loads the trained model + bundled background sample ONCE at process start
(module-level singletons) and exposes a simple score_applicant() call used
by the /scoring router. This is the same HistGradientBoostingClassifier +
isotonic calibration trained in the original ml_backend/ against your real
dataset (0.957 test AUC — see model_metadata.json in this artifacts/ dir).
"""
import json
import os
import joblib
import numpy as np
import pandas as pd

ARTIFACT_DIR = os.path.join(os.path.dirname(__file__), "artifacts")

_model = None
_feats = None
_meta = None
_background = None


def _load():
    global _model, _feats, _meta, _background
    if _model is None:
        _model = joblib.load(os.path.join(ARTIFACT_DIR, "default_risk_model.joblib"))
        _feats = joblib.load(os.path.join(ARTIFACT_DIR, "feature_list.joblib"))
        with open(os.path.join(ARTIFACT_DIR, "model_metadata.json")) as f:
            _meta = json.load(f)
        _background = pd.read_csv(os.path.join(ARTIFACT_DIR, "background_sample.csv"))
    return _model, _feats, _meta, _background


def get_metadata() -> dict:
    _, _, meta, _ = _load()
    return meta


def get_feature_list() -> list:
    _, feats, _, _ = _load()
    return feats


def score_applicant(features: dict) -> dict:
    """Returns risk_probability + risk_band only (fast path for /score)."""
    model, feats, meta, _ = _load()
    X = pd.DataFrame([features])[feats]
    proba = float(model.predict_proba(X)[:, 1][0])
    threshold = meta["operating_threshold"]
    band = "HIGH" if proba >= threshold else ("MEDIUM" if proba >= threshold * 0.6 else "LOW")
    return {
        "risk_probability": round(proba, 4),
        "risk_band": band,
        "decision_threshold": threshold,
        "model_version": meta["model_version"],
    }
