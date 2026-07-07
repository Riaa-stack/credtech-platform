from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.application import LoanApplication
from app.models.scoring import ScoringResult, RecommendationLog
from app.auth.deps import get_current_user
from app.schemas.scoring import ScoreRequest, ScoreResponse, RecommendationResponse
from app.ml.explain import explain_applicant
from app.ml.cross_validate import cross_check
from app.ml.recommend import build_recommendations

router = APIRouter(prefix="/scoring", tags=["scoring"])


def _get_owned_application(application_id: str, current_user: User, db: Session) -> LoanApplication:
    if application_id == "default":
        application = (
            db.query(LoanApplication)
            .filter(LoanApplication.user_id == current_user.id)
            .order_by(LoanApplication.created_at.desc())
            .first()
        )
    else:
        application = (
            db.query(LoanApplication)
            .filter(LoanApplication.id == application_id, LoanApplication.user_id == current_user.id)
            .first()
        )
        
    if not application:
        raise HTTPException(404, "Application not found.")
    return application


@router.post("/score", response_model=ScoreResponse)
def score(
    body: ScoreRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = _get_owned_application(body.application_id, current_user, db)
    features = body.features.model_dump()

    ml_result = explain_applicant(features, top_k=4)
    validation = cross_check(ml_result, features)

    result = ScoringResult(
        application_id=application.id,
        risk_probability=ml_result["risk_probability"],
        risk_band=ml_result["risk_band"],
        decision_threshold=ml_result["decision_threshold"],
        confidence=ml_result["confidence"],
        requires_human_review=validation["requires_human_review"],
        model_version=ml_result["model_version"],
        top_reasons=ml_result["top_reasons"],
        rule_engine_band=validation["rule_engine_risk_band"],
        engines_agree=validation["engines_agree"],
        cross_validation_note=validation["note"],
    )
    db.add(result)

    application.feature_snapshot = features
    application.status = (
        "needs_review" if validation["requires_human_review"]
        else ("improvement_path" if ml_result["risk_band"] == "HIGH" else "eligible")
    )
    db.commit()
    # Generate LLM Narrative using Gemini
    llm_summary = None
    from app.ml.llm_service import generate_llm_response
    system_prompt = "You are a financial analyst. Write a concise, one-paragraph empathetic summary (under 60 words) to the borrower explaining their credit risk based on the following top factors. Do not mention mathematical weights directly."
    user_prompt = f"Risk Band: {ml_result['risk_band']}\nTop Factors:\n" + "\n".join([f"- {r['message']} ({r['direction']})" for r in ml_result['top_reasons']])
    
    try:
        llm_summary = generate_llm_response(system_prompt, user_prompt)
        result.llm_summary = llm_summary
        db.commit()
    except Exception:
        pass

    return ScoreResponse(
        application_id=application.id,
        risk_probability=ml_result["risk_probability"],
        risk_band=ml_result["risk_band"],
        decision_threshold=ml_result["decision_threshold"],
        confidence=ml_result["confidence"],
        requires_human_review=validation["requires_human_review"],
        model_version=ml_result["model_version"],
        top_reasons=ml_result["top_reasons"],
        rule_engine_band=validation["rule_engine_risk_band"],
        engines_agree=validation["engines_agree"],
        cross_validation_note=validation["note"],
        llm_summary=llm_summary
    )


@router.get("/applications/{application_id}/latest-score", response_model=ScoreResponse)
def latest_score(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = _get_owned_application(application_id, current_user, db)
    result = (
        db.query(ScoringResult)
        .filter(ScoringResult.application_id == application.id)
        .order_by(ScoringResult.created_at.desc())
        .first()
    )
    if not result:
        raise HTTPException(404, "No score yet for this application.")
    return ScoreResponse(
        application_id=application.id,
        risk_probability=result.risk_probability,
        risk_band=result.risk_band,
        decision_threshold=result.decision_threshold,
        confidence=result.confidence,
        requires_human_review=result.requires_human_review,
        model_version=result.model_version,
        top_reasons=result.top_reasons,
        rule_engine_band=result.rule_engine_band,
        engines_agree=result.engines_agree,
        cross_validation_note=result.cross_validation_note,
        llm_summary=result.llm_summary,
    )


@router.post("/recommend", response_model=RecommendationResponse)
def recommend(
    body: ScoreRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Never a hard rejection — a below-threshold result routes into a
    concrete improvement plan instead (spec: 'help, don't reject')."""
    application = _get_owned_application(body.application_id, current_user, db)
    features = body.features.model_dump()

    ml_result = explain_applicant(features, top_k=6)
    recs = build_recommendations(ml_result)

    log = RecommendationLog(
        application_id=application.id,
        recommended_actions=recs["recommended_actions"],
        total_potential_point_gain=recs["total_potential_point_gain"],
        framing=recs["framing"],
    )
    db.add(log)
    db.commit()

    return RecommendationResponse(application_id=application.id, **recs)

@router.get("/applications/{application_id}/recommendations", response_model=RecommendationResponse)
def get_recommendations(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = _get_owned_application(application_id, current_user, db)
    log = (
        db.query(RecommendationLog)
        .filter(RecommendationLog.application_id == application.id)
        .order_by(RecommendationLog.created_at.desc())
        .first()
    )
    if not log:
        raise HTTPException(404, "No recommendations yet.")
    
    score_res = (
        db.query(ScoringResult)
        .filter(ScoringResult.application_id == application.id)
        .order_by(ScoringResult.created_at.desc())
        .first()
    )
    risk_band = score_res.risk_band if score_res else "UNKNOWN"
        
    return RecommendationResponse(
        application_id=application.id,
        current_risk_band=risk_band,
        recommended_actions=log.recommended_actions,
        total_potential_point_gain=log.total_potential_point_gain,
        framing=log.framing,
    )

