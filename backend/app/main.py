from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.middleware import RequestLoggingMiddleware
from app.routers import auth, category, verification, scoring, officer, consent, chatbot, admin, borrower_extra, analytics

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description=(
        "CreditSetu backend — explainable AI credit scoring for credit-invisible "
        "borrowers. Real FastAPI + Postgres + JWT auth (borrower/officer/admin) "
        "+ a trained ML pipeline (0.957 test AUC, see app/ml/artifacts/model_metadata.json)."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(RequestLoggingMiddleware)

app.include_router(auth.router)
app.include_router(category.router)
app.include_router(verification.router)
app.include_router(scoring.router)
app.include_router(officer.router)
app.include_router(consent.router)
app.include_router(chatbot.router)
app.include_router(admin.router)
app.include_router(borrower_extra.router)
app.include_router(analytics.router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health():
    from app.ml.scoring_engine import get_metadata
    return {"status": "ok", "model": get_metadata()}
