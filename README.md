# CredTech Platform
**Explainable AI Credit Scoring & Marketplace for Next-Billion Borrowers**

CredTech is a modern, full-stack platform designed to extend fair, explainable credit to credit-invisible borrowers using AI. It bridges the gap between borrowers, loan officers, and system administrators with three dedicated portals.

---

## Quick Start Guide

### Prerequisites
- **Node.js** (v18+)
- **Python** (3.10+)

### 1. Starting the Backend (FastAPI + SQLite + ML Models)
The backend manages authentication, database operations, and runs the AI scoring engine (HistGradientBoostingClassifier).

`ash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

pip install -r requirements.txt

# Run the database seed script to populate demo data (users, officers, applications, etc.)
python -m app.seed.seed_demo_data

# Start the FastAPI server
python -m uvicorn app.main:app --reload
`
*The backend will run on http://127.0.0.1:8000.*

### 2. Starting the Frontend (React + Vite + TailwindCSS)
The frontend serves the UI for Borrowers, Officers, and Admins.

`ash
cd frontend
npm install

# Start the Vite development server
npm run dev
`
*The frontend will run on http://localhost:8081 (or whichever port Vite allocates).*

---

## Portals & Demo Login Credentials

The platform is divided into three distinct roles. Make sure you use the correct login page for each role.

### 1. Borrower (End-User) Portal
Borrowers can view their AI CredScore, explore the Explainable AI (XAI) factors pulling their score up or down, interact with the CredGuide Chatbot, and apply for loans on the marketplace.
- **Login URL:** http://localhost:8081/login
- **Phone Number:** 9593303705 (or click "Phone" tab and use 9219540831)
- **Password:** Demo@1234

### 2. Loan Officer Console
Officers have a dedicated console to review loan applications, verify submitted documents, and analyze the AI Underwriting Memos and fraud checks before approving loans.
- **Login URL:** http://localhost:8081/officer-login
- **Email:** officer.mumbai@credtech.in
- **Password:** Demo@1234

### 3. System Admin Console
Administrators manage system-wide settings, view top-level KPIs, and oversee the AI Model Registry and audit logs.
- **Login URL:** http://localhost:8081/admin-login
- **Email:** dmin@credtech.in
- **Password:** Admin@123456

---

## Key Features

- **Explainable AI (XAI):** Borrowers and Officers can see exactly *why* a decision was made. Using SHAP waterfall charts, the AI breaks down the top positive and negative factors influencing the score.
- **Financial Identity Passport:** A dynamic, beautiful profile summarizing the borrower's risk band and KYC status.
- **Loan Marketplace:** A side-by-side comparison tool allowing borrowers to select up to 3 loans and view amount, interest, tenure, and processing fees.
- **CredGuide AI Chatbot:** An intelligent assistant embedded in the borrower dashboard to answer contextual questions about their financial health.
- **Officer Queue:** Real-time application tracking with ML-generated risk probability and confidence metrics.

---

## Tech Stack
- **Frontend:** React, Vite, TailwindCSS v4, Framer Motion, Recharts, Lucide Icons, Shadcn UI
- **Backend:** FastAPI, SQLAlchemy, Pydantic, Passlib, SQLite
- **Machine Learning:** Scikit-Learn, Pandas, NumPy, Joblib (Models trained and exported locally)
