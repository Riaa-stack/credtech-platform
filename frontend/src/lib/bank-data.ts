// Mock data for the extended banking workflow (loan eligibility, application,
// officer + admin dashboards). Kept separate from the borrower dashboard data
// so no existing module is touched.

export const ELIGIBILITY = {
  credScore: 742,
  identityTrust: 92,
  financialStability: 88,
  fraudRisk: "Low" as const,
  approvalProbability: 94,
  eligibleAmount: 350000,
  riskLevel: "Low" as const,
  recommendedLoan: "Education Loan",
  interestRange: "8.5% – 10.2%",
};

export const ELIGIBILITY_METRICS = [
  { key: "credscore", label: "CredScore", value: "742", sub: "/ 900 · Prime", pct: 82, accent: "primary" as const },
  { key: "identity", label: "Identity Trust Score", value: "92%", sub: "Aadhaar · PAN · Face", pct: 92, accent: "primary" as const },
  { key: "stability", label: "Financial Stability", value: "88%", sub: "Cash-flow resilience", pct: 88, accent: "success" as const },
  { key: "fraud", label: "Fraud Risk", value: "Low", sub: "0.4% deepfake signal", pct: 12, accent: "warning" as const },
  { key: "approval", label: "Approval Probability", value: "94%", sub: "For eligible basket", pct: 94, accent: "success" as const },
];

export const AI_EXPLANATION = [
  { label: "Stable monthly income", weight: 24, dir: "up" as const },
  { label: "Consistent savings rhythm", weight: 19, dir: "up" as const },
  { label: "Verified digital identity", weight: 15, dir: "up" as const },
  { label: "Clean repayment history", weight: 12, dir: "up" as const },
  { label: "Cash withdrawal share", weight: 8, dir: "down" as const },
  { label: "Seasonal income variance", weight: 6, dir: "down" as const },
];

export const LOAN_PURPOSES = [
  "Education Loan", "Personal Loan", "Business Loan", "Working Capital",
  "Home Loan", "Vehicle Loan", "MSME Loan", "Women Entrepreneur Loan",
];

export const OCCUPATIONS = [
  "Salaried", "Self-employed", "Business Owner", "Freelancer", "Professional", "Student",
];

export const BRANCHES = [
  "Bengaluru – MG Road", "Bengaluru – Whitefield", "Mumbai – Andheri",
  "Delhi – Connaught Place", "Hyderabad – Gachibowli", "Pune – Kothrud",
];

export const TENURES = ["12 months", "24 months", "36 months", "48 months", "60 months"];

// ---------- Loan status tracker ----------
export const STATUS_STEPS = [
  { id: 1, title: "Application Submitted", note: "Received & queued", when: "Today · 10:02", status: "done" as const },
  { id: 2, title: "AI Verification", note: "Signals validated", when: "Today · 10:04", status: "done" as const },
  { id: 3, title: "OCR Completed", note: "Documents parsed", when: "Today · 10:06", status: "done" as const },
  { id: 4, title: "Fraud Detection", note: "No risk vectors found", when: "Today · 10:07", status: "done" as const },
  { id: 5, title: "CredScore Generated", note: "742 · Prime band", when: "Today · 10:08", status: "done" as const },
  { id: 6, title: "Officer Review", note: "Assigned to A. Menon", when: "In progress", status: "active" as const },
  { id: 7, title: "Final Approval", note: "Awaiting decision", when: "Pending", status: "pending" as const },
  { id: 8, title: "Loan Disbursement", note: "To verified account", when: "Pending", status: "pending" as const },
];

export const OFFICER_COMMENTS = [
  { id: 1, author: "Arjun Menon", role: "Credit Officer", when: "Today · 10:15", body: "Profile looks strong. Verifying income documents against bank statement." },
  { id: 2, author: "System", role: "AI Assistant", when: "Today · 10:16", body: "SHAP analysis attached. Approval probability 94%, recommended limit ₹3,50,000." },
];

// ---------- Officer dashboard ----------
export const OFFICER = { name: "Arjun Menon", id: "OFF-2041", branch: "Bengaluru – MG Road", initials: "AM" };

export const OFFICER_KPIS = [
  { key: "pending", label: "Pending Applications", value: "48", trend: "+6", accent: "primary" as const },
  { key: "today", label: "Today's Reviews", value: "17", trend: "+3", accent: "secondary" as const },
  { key: "approved", label: "Approved", value: "312", trend: "+12", accent: "success" as const },
  { key: "rejected", label: "Rejected", value: "54", trend: "-2", accent: "warning" as const },
  { key: "risk", label: "High Risk", value: "9", trend: "+1", accent: "warning" as const },
  { key: "avg", label: "Average CredScore", value: "718", trend: "+8", accent: "primary" as const },
  { key: "total", label: "Total Loan Requested", value: "₹4.2Cr", trend: "+9%", accent: "success" as const },
];

export const LOAN_PIPELINE = [
  { m: "Mon", submitted: 22, reviewed: 18, approved: 12 },
  { m: "Tue", submitted: 28, reviewed: 20, approved: 15 },
  { m: "Wed", submitted: 31, reviewed: 26, approved: 19 },
  { m: "Thu", submitted: 26, reviewed: 22, approved: 16 },
  { m: "Fri", submitted: 35, reviewed: 30, approved: 24 },
  { m: "Sat", submitted: 19, reviewed: 16, approved: 11 },
  { m: "Sun", submitted: 12, reviewed: 9, approved: 6 },
];

export const APPS_BY_CATEGORY = [
  { name: "Education", value: 28, color: "var(--color-primary)" },
  { name: "Business", value: 24, color: "var(--color-secondary)" },
  { name: "Personal", value: 20, color: "var(--color-success)" },
  { name: "MSME", value: 16, color: "var(--color-warning)" },
  { name: "Vehicle", value: 12, color: "var(--color-danger)" },
];

export const RISK_DISTRIBUTION = [
  { name: "Low", value: 62, color: "var(--color-success)" },
  { name: "Medium", value: 27, color: "var(--color-warning)" },
  { name: "High", value: 11, color: "var(--color-danger)" },
];

export const DAILY_REVIEWS = [
  { m: "W1", reviews: 62 }, { m: "W2", reviews: 74 }, { m: "W3", reviews: 68 },
  { m: "W4", reviews: 88 }, { m: "W5", reviews: 96 }, { m: "W6", reviews: 84 },
];

// ---------- Application queue ----------
type Risk = "Low" | "Medium" | "High";
type Priority = "High" | "Medium" | "Low";
export interface Application {
  id: string;
  applicant: string;
  initials: string;
  category: string;
  amount: number;
  credScore: number;
  risk: Risk;
  verification: "Verified" | "Pending" | "Flagged";
  priority: Priority;
  city: string;
}

export const APPLICATIONS: Application[] = [
  { id: "APP-90421", applicant: "Riya Sharma", initials: "RS", category: "Education", amount: 350000, credScore: 742, risk: "Low", verification: "Verified", priority: "High", city: "Bengaluru" },
  { id: "APP-90418", applicant: "Karan Patel", initials: "KP", category: "Business", amount: 1500000, credScore: 688, risk: "Medium", verification: "Pending", priority: "High", city: "Ahmedabad" },
  { id: "APP-90415", applicant: "Meera Nair", initials: "MN", category: "MSME", amount: 2500000, credScore: 705, risk: "Medium", verification: "Verified", priority: "Medium", city: "Kochi" },
  { id: "APP-90410", applicant: "Aditya Rao", initials: "AR", category: "Personal", amount: 250000, credScore: 640, risk: "High", verification: "Flagged", priority: "High", city: "Hyderabad" },
  { id: "APP-90407", applicant: "Sneha Iyer", initials: "SI", category: "Vehicle", amount: 800000, credScore: 726, risk: "Low", verification: "Verified", priority: "Low", city: "Chennai" },
  { id: "APP-90402", applicant: "Vikram Singh", initials: "VS", category: "Working Capital", amount: 600000, credScore: 672, risk: "Medium", verification: "Pending", priority: "Medium", city: "Jaipur" },
  { id: "APP-90398", applicant: "Ananya Das", initials: "AD", category: "Education", amount: 500000, credScore: 758, risk: "Low", verification: "Verified", priority: "Low", city: "Kolkata" },
  { id: "APP-90394", applicant: "Rohan Gupta", initials: "RG", category: "Business", amount: 1200000, credScore: 618, risk: "High", verification: "Flagged", priority: "High", city: "Delhi" },
  { id: "APP-90390", applicant: "Priya Menon", initials: "PM", category: "Personal", amount: 300000, credScore: 734, risk: "Low", verification: "Verified", priority: "Medium", city: "Bengaluru" },
  { id: "APP-90385", applicant: "Sameer Khan", initials: "SK", category: "MSME", amount: 1800000, credScore: 696, risk: "Medium", verification: "Pending", priority: "Medium", city: "Mumbai" },
  { id: "APP-90380", applicant: "Neha Verma", initials: "NV", category: "Vehicle", amount: 950000, credScore: 712, risk: "Low", verification: "Verified", priority: "Low", city: "Pune" },
  { id: "APP-90377", applicant: "Arnav Joshi", initials: "AJ", category: "Education", amount: 450000, credScore: 665, risk: "Medium", verification: "Pending", priority: "Medium", city: "Nagpur" },
];

// ---------- Applicant details ----------
export const APPLICANT_DETAIL = {
  documents: [
    { name: "Aadhaar.pdf", type: "Identity", status: "verified" },
    { name: "PAN.pdf", type: "Identity", status: "verified" },
    { name: "Bank-Statement-6M.pdf", type: "Financial", status: "verified" },
    { name: "Income-Certificate.pdf", type: "Financial", status: "processing" },
    { name: "Admission-Letter.pdf", type: "Purpose", status: "verified" },
  ],
  ocr: [
    { field: "Full Name", value: "Riya Sharma", match: true },
    { field: "Aadhaar No.", value: "XXXX XXXX 4821", match: true },
    { field: "PAN", value: "ABCDE1234F", match: true },
    { field: "DOB", value: "14 Mar 1998", match: true },
    { field: "Address", value: "MG Road, Bengaluru", match: true },
  ],
  face: { match: 98, liveness: "Passed", spoof: "None" },
  fraud: { score: 6, faceMismatch: 2, fakeDoc: 0, duplicate: 0, gps: 4, device: 3, tampering: 0 },
  shap: [
    { label: "Stable monthly income", weight: 24, dir: "up" as const },
    { label: "Savings consistency", weight: 19, dir: "up" as const },
    { label: "Verified identity", weight: 15, dir: "up" as const },
    { label: "On-time repayments", weight: 12, dir: "up" as const },
    { label: "Cash withdrawal share", weight: 8, dir: "down" as const },
    { label: "Income variance", weight: 6, dir: "down" as const },
  ],
  altData: [
    { label: "UPI transaction rhythm", value: "Excellent" },
    { label: "Utility bill regularity", value: "On-time" },
    { label: "Mobile recharge pattern", value: "Consistent" },
    { label: "E-commerce footprint", value: "Moderate" },
  ],
  timeline: STATUS_STEPS,
};

// ---------- Fraud center ----------
export const FRAUD_SIGNALS = [
  { key: "face", label: "Face Mismatch", value: 3, status: "clear" as const },
  { key: "fakeDoc", label: "Fake Document Detection", value: 1, status: "clear" as const },
  { key: "duplicate", label: "Duplicate Identity", value: 2, status: "watch" as const },
  { key: "gps", label: "GPS Mismatch", value: 5, status: "watch" as const },
  { key: "device", label: "Device Risk", value: 4, status: "clear" as const },
  { key: "tampering", label: "Tampering Detection", value: 0, status: "clear" as const },
];

export const FRAUD_SCORE = 18;

export const FRAUD_CASES = [
  { id: "FR-3021", applicant: "Aditya Rao", type: "Duplicate Identity", score: 74, city: "Hyderabad" },
  { id: "FR-3018", applicant: "Rohan Gupta", type: "Document Tampering", score: 68, city: "Delhi" },
  { id: "FR-3012", applicant: "Manish Pillai", type: "GPS Mismatch", score: 52, city: "Surat" },
  { id: "FR-3007", applicant: "Deepa Rani", type: "Face Mismatch", score: 47, city: "Indore" },
];

// ---------- Reports ----------
export const REPORT_TREND = [
  { m: "Jan", approved: 210, rejected: 42, amount: 320 },
  { m: "Feb", approved: 238, rejected: 48, amount: 360 },
  { m: "Mar", approved: 265, rejected: 51, amount: 410 },
  { m: "Apr", approved: 248, rejected: 46, amount: 388 },
  { m: "May", approved: 289, rejected: 53, amount: 452 },
  { m: "Jun", approved: 312, rejected: 54, amount: 486 },
];

export const REPORT_KPIS = [
  { label: "Approved Loans", value: "312", trend: "+8%", accent: "success" as const },
  { label: "Rejected Loans", value: "54", trend: "-3%", accent: "warning" as const },
  { label: "Average CredScore", value: "718", trend: "+6", accent: "primary" as const },
  { label: "Fraud Cases", value: "9", trend: "-2", accent: "danger" as const },
  { label: "Loan Amount", value: "₹4.86Cr", trend: "+11%", accent: "secondary" as const },
  { label: "Approval Rate", value: "85%", trend: "+2%", accent: "success" as const },
];

export const OFFICER_PERFORMANCE = [
  { name: "Arjun Menon", reviews: 142, approvalRate: 88, avgTime: "6m" },
  { name: "Divya Rao", reviews: 128, approvalRate: 84, avgTime: "7m" },
  { name: "Sameer Khan", reviews: 119, approvalRate: 81, avgTime: "8m" },
  { name: "Nisha Verma", reviews: 106, approvalRate: 90, avgTime: "5m" },
];

// ---------- Notifications ----------
export const BANK_NOTIFICATIONS = [
  { id: 1, kind: "approved" as const, title: "Loan Approved", body: "APP-90398 · Education Loan approved for ₹5,00,000.", when: "2m ago" },
  { id: 2, kind: "rejected" as const, title: "Loan Rejected", body: "APP-90394 · flagged for duplicate identity.", when: "18m ago" },
  { id: 3, kind: "docs" as const, title: "Need Additional Documents", body: "APP-90418 · income proof requested from applicant.", when: "1h ago" },
  { id: 4, kind: "comment" as const, title: "Officer Comment", body: "A. Menon added a note on APP-90421.", when: "2h ago" },
  { id: 5, kind: "verify" as const, title: "Verification Completed", body: "APP-90407 · face + document verification passed.", when: "4h ago" },
  { id: 6, kind: "ai" as const, title: "AI Recommendation Updated", body: "APP-90415 · recommended limit revised to ₹22,00,000.", when: "Yesterday" },
];

// ---------- Admin ----------
export const ADMIN_KPIS = [
  { label: "Total Officers", value: "38", accent: "primary" as const },
  { label: "Loan Products", value: "12", accent: "secondary" as const },
  { label: "Partner Banks", value: "7", accent: "success" as const },
  { label: "AI Models Live", value: "9", accent: "warning" as const },
];

export const ADMIN_OFFICERS = [
  { id: "OFF-2041", name: "Arjun Menon", branch: "Bengaluru – MG Road", role: "Credit Officer", status: "Active" },
  { id: "OFF-2038", name: "Divya Rao", branch: "Mumbai – Andheri", role: "Senior Officer", status: "Active" },
  { id: "OFF-2033", name: "Sameer Khan", branch: "Delhi – CP", role: "Credit Officer", status: "Active" },
  { id: "OFF-2029", name: "Nisha Verma", branch: "Pune – Kothrud", role: "Risk Analyst", status: "On Leave" },
  { id: "OFF-2021", name: "Rahul Iyer", branch: "Chennai – T Nagar", role: "Credit Officer", status: "Active" },
];

export const ADMIN_PRODUCTS = [
  { name: "Education Loan", roi: "8.5% – 10.2%", max: "₹20L", status: "Active" },
  { name: "Business Loan", roi: "11.5% – 14%", max: "₹50L", status: "Active" },
  { name: "Personal Loan", roi: "12.9% – 16%", max: "₹10L", status: "Active" },
  { name: "MSME Loan", roi: "10.2% – 12.5%", max: "₹1Cr", status: "Active" },
  { name: "Women Entrepreneur", roi: "8.9% – 11%", max: "₹25L", status: "Draft" },
];

export const ADMIN_BANKS = [
  { name: "CredTech National", code: "CTN", branches: 142, status: "Active" },
  { name: "Meridian Bank", code: "MRB", branches: 88, status: "Active" },
  { name: "Union Digital", code: "UND", branches: 64, status: "Active" },
  { name: "Aspire Finance", code: "ASF", branches: 31, status: "Pending" },
];

export const ADMIN_MODELS = [
  { name: "CredScore Engine v3.2", type: "Scoring", accuracy: "96.4%", status: "Live" },
  { name: "Fraud Detector v2.1", type: "Fraud", accuracy: "94.1%", status: "Live" },
  { name: "OCR Extractor v4.0", type: "OCR", accuracy: "98.7%", status: "Live" },
  { name: "Face Match v2.3", type: "Biometric", accuracy: "99.1%", status: "Live" },
  { name: "Risk Predictor v1.8", type: "Risk", accuracy: "92.5%", status: "Beta" },
];

export const ADMIN_CATEGORIES = [
  "Education", "Business", "Personal", "MSME", "Vehicle", "Working Capital", "Home",
];

export const AUDIT_LOGS = [
  { id: 1, actor: "Arjun Menon", action: "Approved APP-90398", when: "Today · 10:42" },
  { id: 2, actor: "Admin", action: "Updated ROI for Business Loan", when: "Today · 09:30" },
  { id: 3, actor: "Divya Rao", action: "Rejected APP-90394", when: "Today · 08:55" },
  { id: 4, actor: "System", action: "Deployed Fraud Detector v2.1", when: "Yesterday · 18:20" },
  { id: 5, actor: "Admin", action: "Added officer OFF-2041", when: "Yesterday · 15:10" },
];

export const ADMIN_SYSTEM = [
  { m: "Mon", requests: 1240, uptime: 99.9 },
  { m: "Tue", requests: 1420, uptime: 99.8 },
  { m: "Wed", requests: 1610, uptime: 100 },
  { m: "Thu", requests: 1380, uptime: 99.9 },
  { m: "Fri", requests: 1720, uptime: 99.7 },
  { m: "Sat", requests: 980, uptime: 100 },
  { m: "Sun", requests: 760, uptime: 100 },
];

export function inr(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}
