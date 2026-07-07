# CreditSetu — Backend (FastAPI + Postgres + ML)

Real, runnable code: FastAPI service, SQLAlchemy models on Postgres (via Docker),
JWT auth for borrowers *and* a separate officer login, and the trained ML
pipeline from `creditsetu_ml_backend.zip` ported in and wired to real
endpoints — not pseudocode, not a plan.

This picks up exactly where the last session left off (data pipeline → model →
explainability → recommendations → cross-validation rule engine), and adds the
part that wasn't built yet: **auth, database, and the full router surface**
described in `creditsetu_uiux_spec_and_build_prompt.md`.

## Honest limits, stated up front

- **This sandbox has no internet access.** I could not `pip install` anything
  not already present (fastapi, sqlalchemy, psycopg2, python-jose, passlib —
  none of these were installed here), and could not run `docker compose up`
  or start a live server from inside this chat. So I could not execute the
  FastAPI app itself in this environment.
- **What I *could* actually run and verify here**: the ML core (scikit-learn,
  pandas, joblib are installed) — `app/ml/scoring_engine.py`, `explain.py`,
  `cross_validate.py`, and `recommend.py` were all executed end-to-end against
  real bundled applicant rows during this build (see "What was actually
  tested" below). The web framework code is written carefully and mirrors
  patterns I'm confident in, but you should run it once on your machine
  before trusting it fully — that's what the smoke-test steps below are for.
- **Verification is mocked.** There's no real UIDAI/Aadhaar/PAN/DigiLocker/
  liveness-vendor integration — no network here to reach any of them. Every
  verification call in `/verification/submit` passes unless the payload says
  `{"simulate_failure": true}`. Wire a real provider per method before
  production (see "Where real integrations plug in" below).
- **OTP is mocked.** No SMS/email gateway is wired up. `/auth/signup/start`
  and friends return `dev_otp` directly in the response so you can test the
  flow; remove that field and call a real gateway (MSG91, Twilio, SES, etc.)
  before this touches real users.
- **The `/chatbot/ask` endpoint is a grounded template, not a live LLM call.**
  It builds real context (this applicant's actual score + reasons + recommended
  actions) and renders it into plain language with an if/else template. Swap
  in a real Claude API call — the exact snippet is in `app/routers/chatbot.py`.

## What was actually tested (in this sandbox, right now)

```
Model metadata: test_auc=0.9573, operating_threshold=0.3333

--- risky applicant (actual label_default=1) ---
risk_band: HIGH, prob: 1.0
cross_check: ML=HIGH, rule_engine=HIGH, engines_agree=True
recommendations: 3 actions, total potential point gain 83.1

--- safe applicant (actual label_default=0) ---
risk_band: LOW, prob: 0.0
cross_check: ML=LOW, rule_engine=LOW, engines_agree=True
```

This uses the same trained model from the previous session
(`HistGradientBoostingClassifier` + isotonic calibration, 0.957 test AUC on
386 held-out real applicants) — copied into `app/ml/artifacts/` so the API
doesn't need the raw multi-GB dataset on disk to serve requests.

**One real bug caught and fixed in this pass:** the earlier `recommend.py`
mapped model features to recommendation categories that don't actually exist
in `recommendations.csv` (`CASHFLOW`, `DEBT`, `DIGITAL`, `VERIFICATION` were
invented). The real categories in the dataset are only `BEHAVIOUR`,
`CREDIT_MIX`, `KYC`, `PAYMENT`, `SAVINGS`, `UTILIZATION`. Fixed the mapping
so every point-gain number is backed by real historical data, not a silent
`5.0` fallback.

## What changed in this pass (backend expansion to match the real frontend)

After connecting `credpath-loan-manager-main` (the actual TanStack Start
frontend), several real screens had no backend equivalent yet: an admin
control center, officer fraud/notifications/reports, and borrower
schemes/vault/settings/loan-marketplace/improve-projection. All of the
following is now real, DB-backed, and computed from actual data — not
hardcoded to match the frontend's old dummy arrays:

- **Admin tier** (`app/models/admin.py`, `app/routers/admin.py`) — a third
  JWT scope, separate from borrower and officer. Manages officers, loan
  products, partner banks, and an AI model registry that reflects the
  *actual* trained pipeline (not an invented list). System analytics come
  from a real `RequestLog` table written by `RequestLoggingMiddleware` on
  every API call — a genuine growing time series, not a fabricated chart.
  Fraud analytics come from real `fraud_risk_score` values stored in each
  application's `feature_snapshot`.
- **Officer fraud/notifications/reports** — fraud signals aggregate real
  `VerificationRecord` pass/fail rates per method (duplicate-applicant and
  device-fingerprint signals are honestly reported as "not available in
  this dataset" rather than faked). Notifications are written by real
  events (`/officer/decide` now creates a real borrower-facing
  notification and audit-log row). Reports aggregate real
  `OfficerDecision` history.
- **Borrower schemes** — matched against the borrower's real
  `category_config`, backed by an actual small catalog of real Indian
  government credit schemes (PM Mudra Yojana, Stand-Up India, PMEGP,
  CGTMSE, Kisan Credit Card, PM Vishwakarma) with real names and
  (paraphrased) real eligibility/benefit text.
- **Borrower vault** — real file upload (`multipart/form-data`), stored on
  disk under `vault_storage/{user_id}/`, with `status` derived from
  whether a matching `VerificationRecord` already passed for that document
  type — never auto-marked "verified" on upload alone.
- **Borrower settings** — a real per-user `UserSettings` row; "Delete
  account" wires into the same DPDP `PrivacyRequest` mechanism as
  `/consent/privacy-requests`.
- **Loan marketplace** — real `LoanProduct` catalog rows, EMI computed with
  an actual reducing-balance formula (not a random display number),
  eligibility % derived from the borrower's real latest `risk_probability`.
- **Improve-score projection** — clearly labelled as a *heuristic*
  projection built from real historical point-gain data, explicitly not a
  second live model (see the endpoint's own `note` field in its response).

**One frontend/backend mismatch found and fixed**: your `categories.tsx`
ships 9 category cards; the original backend (and the spec doc it was
built from) only mapped 5. The dataset itself only has 5 real
`category_config` values, so `app/schemas/category.py` now maps all 9 UI
slugs onto the real 5 — verified against `credit_scoring_dataset.csv`
directly, not guessed.

## Project layout

```
├── docker-compose.yml       # Postgres + API, one command to run both
├── Dockerfile
├── requirements.txt
├── .env.example             # copy to .env before running
├── alembic.ini               # real migration tooling for ongoing schema changes
├── migrations/                # alembic env wired to app's SQLAlchemy models
└── app/
    ├── main.py               # FastAPI app, wires all routers, CORS, request-logging middleware, startup DB init
    ├── middleware.py          # RequestLoggingMiddleware — real system-analytics data
    ├── config.py              # pydantic-settings, env-driven
    ├── database.py            # SQLAlchemy engine/session, init_db()
    ├── models/                 # SQLAlchemy ORM: User, Officer, Branch, Admin, LoanApplication,
    │                           #   VerificationRecord, ScoringResult, RecommendationLog,
    │                           #   ConsentRecord, PrivacyRequest, OfficerDecision, ChatMessage,
    │                           #   LoanProduct, PartnerBank, AIModelRegistry, AuditLog,
    │                           #   Notification, RequestLog, Scheme, VaultDocument, UserSettings
    ├── schemas/                # Pydantic request/response schemas
    ├── auth/                    # bcrypt hashing, JWT issue/verify, borrower/officer/admin deps
    ├── ml/
    │   ├── artifacts/            # trained model + bundled background sample + rec. category data
    │   ├── scoring_engine.py       # fast /score path
    │   ├── explain.py               # local-perturbation explainability (SHAP-shaped output)
    │   ├── cross_validate.py         # auditable rule engine, cross-checks the ML model
    │   └── recommend.py               # "help, don't reject" action plan (corrected category map)
    ├── routers/
    │   ├── auth.py             # multi-step signup, login, OTP fallback
    │   ├── category.py          # the post-signup category fork (9 UI cards -> 5 real dataset fields)
    │   ├── verification.py       # create application, submit KYC/alt-verification steps, confidence meter
    │   ├── scoring.py             # /scoring/score, /scoring/recommend, persisted per application
    │   ├── officer.py               # login, queue, decisions, human-review queue, fraud, notifications, reports
    │   ├── consent.py                 # grant/revoke consent, DPDP export/delete requests
    │   ├── chatbot.py                   # grounded explain-the-score / next-steps chat
    │   ├── admin.py                       # separate admin login + management + system/fraud analytics
    │   └── borrower_extra.py                # schemes, vault, settings, loan marketplace, improve projection
    └── seed/
        └── seed_demo_data.py    # loads REAL applicant rows + officers/branches/products/banks/schemes
```

## Running it

### Option A — Docker (Postgres, matches the earlier session's decision)

```bash
cp .env.example .env        # edit JWT_SECRET_KEY at minimum
docker compose up --build
# then, in a second terminal, seed real demo data:
docker compose exec api python -m app.seed.seed_demo_data
```

API is now at `http://localhost:8000`, docs at `http://localhost:8000/docs`.

### Option B — Local, zero infra (SQLite fallback, fastest to try)

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # leave DATABASE_URL unset/commented to use SQLite
uvicorn app.main:app --reload
# in another terminal:
python -m app.seed.seed_demo_data
```

## Demo credentials after seeding

- **Borrowers**: any seeded mobile number (printed at the end of the seed
  script output) + password `Demo@1234`.
- **Officers**: any `employee_id` from `app/seed_source/officers.csv`
  (e.g. `OFF0001`) + password `Demo@1234`.
- **Admin**: `[email protected]` + password `Demo@1234`.

## Endpoint map (also see `/docs` for live Swagger UI)

| Area | Endpoint | Notes |
|---|---|---|
| Borrower auth | `POST /auth/signup/start` → `/verify-mobile` → `/email/start` → `/email/verify` → `/complete` | multi-step, matches the frontend's signup.tsx exactly |
| Borrower auth | `POST /auth/login`, `/auth/login/otp/start`, `/auth/login/otp/verify` | password + OTP fallback |
| Category | `POST /category/select` | maps 1 of 9 UI cards (matches categories.tsx) to real `category_config` + `document_level` |
| Verification | `POST /verification/applications` | creates a `LoanApplication` |
| Verification | `POST /verification/submit` | one KYC/alt-verification step; running confidence meter |
| Verification | `GET /verification/applications/{id}/summary` | confidence meter + tier + alt-path flag |
| Scoring | `POST /scoring/score` | runs ML + rule-engine cross-check, persists `ScoringResult` |
| Scoring | `POST /scoring/recommend` | "help, don't reject" action plan, persists `RecommendationLog` |
| Scoring | `GET /scoring/applications/{id}/improve-projection` | 30/60/90-day projection, labelled as heuristic |
| Chatbot | `POST /chatbot/ask` | grounded in this applicant's actual score/reasons |
| Consent | `POST /consent/grant`, `/consent/{id}/revoke` | AA-style consent log |
| Consent | `POST /consent/privacy-requests` | DPDP export/delete request, first-class not buried |
| Schemes | `GET /schemes` | real govt schemes matched to the borrower's category |
| Vault | `POST/GET/DELETE /vault/documents` | real file upload, status derived from real verification state |
| Settings | `GET/PUT /settings`, `DELETE /settings/account` | real per-user row; delete wires into DPDP flow |
| Loans | `GET /loans/marketplace` | real product catalog + real EMI formula + real eligibility % |
| Officer | `POST /officer/login` | separate JWT scope, never valid on borrower/admin routes |
| Officer | `GET /officer/queue?risk_band=&branch_id=&category=&human_review_only=` | filterable queue |
| Officer | `GET /officer/applications/{id}` | full explainability + confidence + prior decisions |
| Officer | `POST /officer/decide` | approve/reject/request_info — now creates real notification + audit log |
| Officer | `GET /officer/human-review-queue` | mandatory screen per spec |
| Officer | `GET /officer/fraud/overview`, `/officer/fraud/cases` | real verification-failure rates + fraud exposure ranking |
| Officer | `GET /officer/notifications`, `POST /officer/notifications/mark-all-read` | real, event-driven |
| Officer | `GET /officer/reports/kpis`, `/reports/trend`, `/reports/officer-performance` | real aggregation from decision history |
| Admin | `POST /admin/login` | third JWT scope |
| Admin | `GET /admin/kpis` | real DB counts |
| Admin | `GET/POST /admin/officers`, `/products`, `/banks`, `/ai-models` | management CRUD (create+list) |
| Admin | `GET /admin/categories`, `/audit-logs` | reflects real category map + real audit trail |
| Admin | `GET /admin/system-analytics` | real request-volume time series (RequestLoggingMiddleware) |
| Admin | `GET /admin/fraud-analytics` | real risk-band distribution + top fraud-exposure applications |

## Where real integrations plug in later

- **Verification providers** — each `method` in `app/schemas/verification.py`
  (`aadhaar`, `pan`, `digilocker`, `face_verification`, `liveness_detection`,
  `geo_location`, `biometric_auth`, ...) is a natural seam: replace the
  always-pass logic in `app/routers/verification.py::submit_verification`
  with a real provider call per method, keep the same response shape.
- **OTP gateway** — `app/routers/_otp.py`, swap `send_otp()`'s body for a
  real SMS/email provider call and stop returning `dev_otp`.
- **Chatbot LLM** — `app/routers/chatbot.py::_answer()`, replace the
  templated string with a real call to the Anthropic API:

  ```python
  import requests
  response = requests.post(
      "https://api.anthropic.com/v1/messages",
      headers={"x-api-key": settings.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01"},
      json={
          "model": "claude-sonnet-4-6",
          "max_tokens": 400,
          "messages": [{"role": "user", "content": (
              f"Applicant context: {context}\n\nQuestion: {question}\n"
              "Answer in plain, encouraging language. Never say 'rejected' — "
              "frame low scores as a path to improve."
          )}],
      },
  )
  ```
- **SHAP** — `app/ml/explain.py` has the exact 2-line swap documented inline
  once `pip install shap` succeeds in your real environment.
- **XGBoost** — same swap-in note carried over into `model_metadata.json`'s
  training history from the original `ml_backend/`.

## Model results (unchanged from the earlier session, re-verified here)

| Metric | Value |
|---|---|
| Test AUC-ROC | 0.957 |
| Test Avg. Precision | 0.884 |
| Operating threshold | 0.333 (recall-weighted) |
| Train default rate | 27.8% |

Caveat worth repeating to judges: 0.957 is unusually high for real-world
credit risk (production models typically land 0.70–0.85) — this dataset's
synthetic generation likely makes the signal cleaner than messy real bureau
data would be. Good for a demo, needs re-validation on real repayment data
before production.

## Frontend

Not built in this pass — `creditsetu_uiux_spec_and_build_prompt.md`
(already in your files) has the full sitemap, category-to-field mapping, and
a ready-to-paste build prompt for v0.dev / bolt.new / Claude Design. Every
endpoint above was named and shaped to match that spec directly (e.g. the
5 category cards → `/category/select`, the verification confidence meter →
`/verification/.../summary`, the "improve your score" module →
`/scoring/recommend`), so wiring the frontend to this backend should be a
straightforward fetch-and-render job once both exist.

## Next steps, roughly in order

1. `docker compose up --build`, seed, hit `/docs`, poke every endpoint once.
2. Wire one real verification provider (start with DigiLocker or Aadhaar OTP
   — both have well-documented sandbox/UAT modes) to replace the mock.
3. Wire a real SMS/email OTP gateway.
4. Wire the chatbot to a real Claude API call.
5. Build the frontend from the spec doc against this API.
6. Re-validate the model against real (not synthetic) repayment outcomes
   before any real lending decision touches it.
