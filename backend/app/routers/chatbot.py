"""
CreditSetu — Chatbot Router (Real Claude Integration)
-------------------------------------------------------
Two endpoints:
  POST /chatbot/ask          — send a question, get a grounded Claude response
  GET  /chatbot/history/{id} — paginated chat history for an application

Grounding strategy:
  1. Load latest ScoringResult for the application (risk_band, top_reasons)
  2. Load latest RecommendationLog (recommended_actions)
  3. Build a tightly-scoped system prompt that prohibits hallucination outside this data
  4. Call Claude claude-sonnet-4-6 via the Anthropic Messages API
  5. Falls back to the rule-based template if no API key is configured (local dev)
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import get_settings
from app.models.user import User
from app.models.application import LoanApplication
from app.models.scoring import ScoringResult, RecommendationLog
from app.models.chat import ChatMessage
from app.auth.deps import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chatbot", tags=["chatbot"])
settings = get_settings()


class ChatRequest(BaseModel):
    application_id: str
    question: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    grounded_context: dict
    provider: str  # "claude" | "fallback"


@router.post("/ask", response_model=ChatResponse)
def ask(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Grounded credit intelligence chat.
    Answers are scoped to this applicant's own latest score and recommendations.
    Uses Claude claude-sonnet-4-6 if ANTHROPIC_API_KEY is set, otherwise the rule-based fallback.
    """
    application = (
        db.query(LoanApplication)
        .filter(
            LoanApplication.id == body.application_id,
            LoanApplication.user_id == current_user.id,
        )
        .first()
    )
    if not application:
        raise HTTPException(404, "Application not found.")

    score = (
        db.query(ScoringResult)
        .filter(ScoringResult.application_id == application.id)
        .order_by(ScoringResult.created_at.desc())
        .first()
    )
    rec_log = (
        db.query(RecommendationLog)
        .filter(RecommendationLog.application_id == application.id)
        .order_by(RecommendationLog.created_at.desc())
        .first()
    )
    if not score:
        raise HTTPException(
            400,
            "Score this application first (/scoring/score) before chatting about it.",
        )

    context = {
        "applicant_name": current_user.name,
        "risk_band": score.risk_band,
        "risk_probability": round(float(score.risk_probability), 4),
        "confidence": round(float(score.confidence), 4),
        "requires_human_review": score.requires_human_review,
        "engines_agree": score.engines_agree,
        "top_reasons": score.top_reasons or [],
        "recommended_actions": rec_log.recommended_actions if rec_log else [],
        "total_potential_gain": rec_log.total_potential_point_gain if rec_log else 0,
    }

    question = body.question or "Can you explain my credit score and what I should do next?"

    # Save user message
    db.add(
        ChatMessage(
            user_id=current_user.id,
            application_id=application.id,
            role="user",
            content=question,
        )
    )

    # Generate answer
    answer, provider = _call_claude(question, context)

    # Save assistant response
    db.add(
        ChatMessage(
            user_id=current_user.id,
            application_id=application.id,
            role="assistant",
            content=answer,
        )
    )
    db.commit()

    return ChatResponse(answer=answer, grounded_context=context, provider=provider)


def _build_system_prompt(context: dict) -> str:
    reasons_text = ""
    for r in context["top_reasons"][:4]:
        sign = "✅ helping" if r.get("direction") == "helping" else "⚠️ hurting"
        reasons_text += f"\n  - {r.get('message', r.get('feature'))} ({sign}, weight: {r.get('weight', 0):.1f})"

    actions_text = ""
    for i, a in enumerate(context["recommended_actions"][:3], 1):
        actions_text += (
            f"\n  {i}. {a.get('action', '')} — "
            f"estimated +{a.get('estimated_point_gain', 0):.0f} points — "
            f"{a.get('why_it_matters', '')}"
        )

    return f"""You are CredGuide, an empathetic AI credit assistant for CredTech India.
Your ONLY job is to explain this specific applicant's credit score and recommend improvements.

APPLICANT DATA (do not invent anything outside this):
- Name: {context['applicant_name']}
- Risk Band: {context['risk_band']} (probability: {context['risk_probability']:.1%})
- Confidence: {context['confidence']:.1%}
- Needs Human Review: {context['requires_human_review']}
- ML + Rule Engine Agree: {context['engines_agree']}

TOP FACTORS AFFECTING THE SCORE:{reasons_text}

RECOMMENDED IMPROVEMENT ACTIONS:{actions_text}
- Total potential score gain: +{context['total_potential_gain']:.0f} points
RULES:
1. Always be warm, encouraging, and use simple language (8th grade level)
2. Never mention competitor banks or products
3. Never invent data not in the APPLICANT DATA section above
4. If asked about something outside credit/finance, politely redirect
5. Never give investment advice; only credit improvement steps
6. India-first context: mention UPI, Aadhaar, DigiLocker, CIBIL, RBI where relevant
7. Keep responses concise (max 200 words) and actionable
8. Never say "I don't know" — use the provided data to answer specifically

Respond in the same language as the user's question (default: English)."""


def _call_claude(question: str, context: dict) -> tuple[str, str]:
    """Try Gemini 2.5 Flash; fall back to template if API key missing."""
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        return _fallback_answer(question, context), "fallback"
    
    from app.ml.llm_service import generate_llm_response
    system_prompt = _build_system_prompt(context)
    answer = generate_llm_response(system_prompt, question)
    
    if answer:
        logger.info("Gemini responded successfully.")
        return answer, "gemini"
    else:
        logger.warning("Gemini failed — using fallback.")
        return _fallback_answer(question, context), "fallback"

def _fallback_answer(question: Optional[str], context: dict) -> str:
    """Rule-based grounded fallback for when Gemini is unavailable."""
    band = context["risk_band"]
    top_reasons = context.get("top_reasons") or []
    top = top_reasons[0]["message"] if top_reasons else "your overall financial profile"
    actions = context.get("recommended_actions") or []
    name = context.get("applicant_name", "there")

    if band == "HIGH":
        action = actions[0]["action"] if actions else "build consistent savings over the next 60 days"
        gain = actions[0].get("estimated_point_gain") if actions else None
        gain_text = f" (worth roughly +{gain:.0f} points)" if gain else ""
        return (
            f"Hi {name}! Your profile needs a bit more strengthening right now. "
            f"The biggest factor holding you back: **{top}**. "
            f"The top action I recommend: **{action}**{gain_text}. "
            f"This is not a rejection — keep using CredTech and your score updates as you take these steps. 💪"
        )
    if band == "MEDIUM":
        action = actions[0]["action"] if actions else "reduce cash withdrawals below 10% of outflows"
        gain = actions[0].get("estimated_point_gain") if actions else None
        gain_text = f" (+{gain:.0f} pts)" if gain else ""
        return (
            f"Hi {name}! Your profile is on the boundary — a loan officer may review it. "
            f"The factor to focus on: **{top}**. "
            f"Best next step: **{action}**{gain_text}. This could move you to clearly eligible. ✅"
        )
    # LOW risk
    return (
        f"Great news, {name}! Your profile looks strong — **{top}** is working in your favour. "
        f"You're in the {'LOW' if band == 'LOW' else 'eligible'} risk band with a high approval probability. "
        f"You should now visit the Loan Marketplace to see curated offers for your profile. 🎉"
    )


@router.get("/history/{application_id}")
def history(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return full chat history for an application, oldest-first."""
    messages = (
        db.query(ChatMessage)
        .filter(
            ChatMessage.application_id == application_id,
            ChatMessage.user_id == current_user.id,
        )
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return [
        {
            "role": m.role,
            "content": m.content,
            "created_at": m.created_at.isoformat(),
        }
        for m in messages
    ]
