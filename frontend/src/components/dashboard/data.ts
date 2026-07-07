export const USER = {
  name: "Riya Sharma",
  firstName: "Riya",
  category: "Women Entrepreneur",
  city: "Bengaluru, KA",
  avatarInitials: "RS",
};

export const CREDSCORE = 742;
export const POTENTIAL_SCORE = 803;

export const KPIS = [
  { key: "identity", label: "Financial Identity", value: "A+", trend: "+3.4%", desc: "Composite trust index", sparkline: [40, 44, 48, 52, 60, 66, 70, 74, 78, 82], accent: "primary" as const },
  { key: "credscore", label: "CredScore", value: "742", trend: "+18 pts", desc: "Out of 900 · Prime band", sparkline: [610, 620, 645, 668, 690, 705, 718, 724, 736, 742], accent: "primary" as const },
  { key: "health", label: "Financial Health", value: "88%", trend: "+2.1%", desc: "Cash-flow resilience", sparkline: [70, 72, 74, 78, 80, 82, 84, 85, 86, 88], accent: "success" as const },
  { key: "approval", label: "Approval Probability", value: "94%", trend: "+6%", desc: "For eligible loan basket", sparkline: [60, 65, 70, 74, 80, 84, 88, 90, 92, 94], accent: "success" as const },
  { key: "fraud", label: "Fraud Risk", value: "Low", trend: "-0.4%", desc: "Deepfake · replay clean", sparkline: [12, 11, 10, 8, 7, 6, 5, 4, 4, 3], accent: "warning" as const },
  { key: "trust", label: "Trust Score", value: "92%", trend: "+1.2%", desc: "Consent + doc quality", sparkline: [78, 80, 82, 84, 86, 88, 89, 90, 91, 92], accent: "primary" as const },
  { key: "idverify", label: "Identity Verification", value: "100%", trend: "Verified", desc: "Aadhaar · PAN · Face", sparkline: [55, 65, 75, 82, 88, 92, 95, 98, 100, 100], accent: "success" as const },
  { key: "behavior", label: "Behavior Score", value: "91", trend: "+4", desc: "UPI · savings rhythm", sparkline: [70, 72, 74, 76, 80, 84, 86, 88, 90, 91], accent: "primary" as const },
];

export const INCOME_TREND = [
  { m: "Jan", income: 42000, expense: 28000, savings: 14000 },
  { m: "Feb", income: 46000, expense: 30000, savings: 16000 },
  { m: "Mar", income: 51000, expense: 31000, savings: 20000 },
  { m: "Apr", income: 48000, expense: 33000, savings: 15000 },
  { m: "May", income: 55000, expense: 34000, savings: 21000 },
  { m: "Jun", income: 61000, expense: 36000, savings: 25000 },
  { m: "Jul", income: 58000, expense: 35000, savings: 23000 },
  { m: "Aug", income: 63000, expense: 37000, savings: 26000 },
  { m: "Sep", income: 67000, expense: 38000, savings: 29000 },
  { m: "Oct", income: 71000, expense: 39000, savings: 32000 },
  { m: "Nov", income: 74000, expense: 40000, savings: 34000 },
  { m: "Dec", income: 78000, expense: 41000, savings: 37000 },
];

export const BEHAVIOR_TREND = [
  { m: "W1", score: 74 }, { m: "W2", score: 77 }, { m: "W3", score: 79 },
  { m: "W4", score: 82 }, { m: "W5", score: 84 }, { m: "W6", score: 86 },
  { m: "W7", score: 88 }, { m: "W8", score: 90 }, { m: "W9", score: 91 },
];

export const CASHFLOW = [
  { m: "Mon", inflow: 4200, outflow: 2600 },
  { m: "Tue", inflow: 3800, outflow: 2400 },
  { m: "Wed", inflow: 5100, outflow: 3100 },
  { m: "Thu", inflow: 4500, outflow: 2800 },
  { m: "Fri", inflow: 6200, outflow: 3400 },
  { m: "Sat", inflow: 5400, outflow: 4100 },
  { m: "Sun", inflow: 3200, outflow: 2200 },
];

export const TXN_MIX = [
  { name: "UPI", value: 58, color: "var(--color-primary)" },
  { name: "Bank Transfer", value: 22, color: "var(--color-secondary)" },
  { name: "Cards", value: 12, color: "var(--color-success)" },
  { name: "Cash", value: 8, color: "var(--color-warning)" },
];

export const INSIGHTS = [
  { id: 1, title: "Excellent savings consistency", desc: "You saved on 26 of the last 30 days — top decile for your cohort.", priority: "high", confidence: 96, icon: "trending-up" },
  { id: 2, title: "Stable UPI behaviour", desc: "Median 14 UPI transactions/week with low variance — indicates steady commerce.", priority: "high", confidence: 92, icon: "wallet" },
  { id: 3, title: "Strong financial discipline", desc: "Zero bounced mandates and no missed EMIs across the last 12 months.", priority: "medium", confidence: 89, icon: "shield" },
  { id: 4, title: "High identity confidence", desc: "Face match 98% · Aadhaar + PAN + DigiLocker verified. Fraud vectors: none.", priority: "high", confidence: 98, icon: "fingerprint" },
  { id: 5, title: "Low fraud risk", desc: "Deepfake likelihood 0.4%. No screen-replay or SIM-swap signals.", priority: "low", confidence: 94, icon: "shield-check" },
  { id: 6, title: "Moderate cash withdrawals", desc: "22% of outflows in cash — reducing this can lift CredScore by ~18 pts.", priority: "medium", confidence: 81, icon: "alert" },
];

export const POSITIVE_FACTORS = [
  { label: "Stable monthly income", weight: 24 },
  { label: "Regular savings pattern", weight: 19 },
  { label: "Verified identity", weight: 15 },
  { label: "Consistent digital payments", weight: 13 },
  { label: "Long UPI history", weight: 9 },
];

export const NEGATIVE_FACTORS = [
  { label: "Irregular monthly expenses", weight: 8 },
  { label: "Seasonal income variance", weight: 6 },
  { label: "Cash withdrawals share", weight: 4 },
];

export const LOANS = [
  { id: "edu", name: "Education Loan", eligibility: "₹8,00,000", roi: "9.4%", emi: "₹8,320", approval: 92, tenure: "5 yr" },
  { id: "personal", name: "Personal Loan", eligibility: "₹3,50,000", roi: "12.9%", emi: "₹7,940", approval: 88, tenure: "3 yr" },
  { id: "business", name: "Business Loan", eligibility: "₹15,00,000", roi: "11.5%", emi: "₹32,900", approval: 81, tenure: "5 yr" },
  { id: "wcapital", name: "Working Capital", eligibility: "₹6,00,000", roi: "13.2%", emi: "₹20,140", approval: 76, tenure: "3 yr" },
  { id: "women", name: "Women Entrepreneur", eligibility: "₹10,00,000", roi: "8.9%", emi: "₹20,720", approval: 94, tenure: "5 yr" },
  { id: "msme", name: "MSME Loan", eligibility: "₹25,00,000", roi: "10.2%", emi: "₹53,410", approval: 84, tenure: "5 yr" },
];

export const SCHEMES = [
  { id: "mudra", name: "PM Mudra Loan", tag: "Micro Enterprise", benefit: "Up to ₹10L collateral-free", eligibility: "Non-farm income activity" },
  { id: "standup", name: "Stand-Up India", tag: "Women / SC-ST", benefit: "₹10L–₹1Cr for greenfield ventures", eligibility: "Women entrepreneur ≥ 18 yrs" },
  { id: "svanidhi", name: "PM SVANidhi", tag: "Street Vendor", benefit: "₹10K–₹50K working capital", eligibility: "Urban street vendors" },
  { id: "pmegp", name: "PMEGP", tag: "Manufacturing", benefit: "15–35% subsidy on project cost", eligibility: "Age ≥ 18, VIII pass for ≥ ₹10L project" },
  { id: "startup", name: "Startup India Seed", tag: "Innovation", benefit: "Up to ₹50L seed grant", eligibility: "DPIIT-recognised startup" },
  { id: "msmeSch", name: "CGTMSE for MSME", tag: "Credit Guarantee", benefit: "Collateral-free up to ₹5Cr", eligibility: "Registered MSME" },
];

export const IMPROVE_SUGGESTIONS = [
  { label: "Increase monthly savings to ≥ 30% of income", impact: 18, timeline: "30 days" },
  { label: "Reduce unnecessary cash withdrawals below 10%", impact: 14, timeline: "60 days" },
  { label: "Maintain avg. account balance ≥ ₹25,000", impact: 11, timeline: "60 days" },
  { label: "Verify DigiLocker for academic + vehicle docs", impact: 9, timeline: "30 days" },
  { label: "Enable Account Aggregator on secondary bank", impact: 9, timeline: "30 days" },
];

export const TIMELINE = [
  { id: 1, title: "Identity Verified", when: "Today · 09:12", status: "done" },
  { id: 2, title: "Documents Verified", when: "Today · 09:18", status: "done" },
  { id: 3, title: "Behaviour Analysed", when: "Today · 09:24", status: "done" },
  { id: 4, title: "Financial Identity Created", when: "Today · 09:26", status: "done" },
  { id: 5, title: "CredScore Generated", when: "Today · 09:27", status: "done" },
  { id: 6, title: "Eligible Loans Curated", when: "Today · 09:28", status: "done" },
  { id: 7, title: "Future Improvements Modelled", when: "In progress", status: "active" },
];

export const NOTIFICATIONS = [
  { id: 1, kind: "loan", title: "Loan pre-approval", body: "Women Entrepreneur Loan pre-approved up to ₹10L @ 8.9%.", when: "2m ago" },
  { id: 2, kind: "ai", title: "AI Suggestion", body: "Move ₹5,000 to RD to unlock +12 pts on CredScore.", when: "1h ago" },
  { id: 3, kind: "verify", title: "Verification Alert", body: "DigiLocker session refresh due in 7 days.", when: "3h ago" },
  { id: 4, kind: "scheme", title: "Scheme Update", body: "Stand-Up India eligibility broadened for FY26.", when: "Yesterday" },
  { id: 5, kind: "security", title: "Security Alert", body: "New sign-in from Chrome · Bengaluru. Was that you?", when: "Yesterday" },
];

export const DOCUMENTS = [
  { id: 1, name: "Aadhaar.pdf", type: "Identity", size: "412 KB", status: "verified" },
  { id: 2, name: "PAN.pdf", type: "Identity", size: "180 KB", status: "verified" },
  { id: 3, name: "Udyam-Registration.pdf", type: "Business", size: "298 KB", status: "verified" },
  { id: 4, name: "Bank-Statement-6M.pdf", type: "Financial", size: "1.4 MB", status: "verified" },
  { id: 5, name: "GST-Return-Q3.pdf", type: "Financial", size: "612 KB", status: "processing" },
  { id: 6, name: "Shop-Photo.jpg", type: "Business", size: "820 KB", status: "verified" },
];
