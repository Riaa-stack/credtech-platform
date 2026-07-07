/**
 * CredTech — API Client
 * ----------------------
 * Central fetch wrapper that:
 *   - Prefixes all calls with VITE_API_URL (defaults to http://localhost:8000)
 *   - Automatically injects the correct Authorization header from localStorage
 *   - Throws typed ApiError on non-2xx responses
 *   - Supports all three token scopes: borrower | officer | admin
 */

export const API_BASE = (import.meta.env.VITE_API_URL as string) || "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
    message?: string,
  ) {
    super(message ?? detail);
    this.name = "ApiError";
  }
}

// ── Token management ─────────────────────────────────────────────────────────
const TOKEN_KEYS = {
  borrower: "ct_borrower_token",
  officer: "ct_officer_token",
  admin: "ct_admin_token",
} as const;

export type Scope = keyof typeof TOKEN_KEYS;

export function saveToken(scope: Scope, token: string) {
  localStorage.setItem(TOKEN_KEYS[scope], token);
}

export function getToken(scope: Scope): string | null {
  return localStorage.getItem(TOKEN_KEYS[scope]);
}

export function clearToken(scope: Scope) {
  localStorage.removeItem(TOKEN_KEYS[scope]);
}

export function clearAllTokens() {
  Object.values(TOKEN_KEYS).forEach((k) => localStorage.removeItem(k));
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request<T>(
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH",
  path: string,
  options: {
    body?: unknown;
    scope?: Scope;
    token?: string; // explicit override
    formData?: FormData;
  } = {},
): Promise<T> {
  const { body, scope, token: explicitToken, formData } = options;

  const token =
    explicitToken ??
    (scope ? getToken(scope) : null) ??
    getToken("borrower"); // default scope

  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body && !formData) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: formData ?? (body ? JSON.stringify(body) : undefined),
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const err = await res.json();
      detail = err.detail ?? err.message ?? JSON.stringify(err);
    } catch {
      detail = await res.text();
    }
    throw new ApiError(res.status, detail);
  }

  // Handle empty responses (204 No Content etc.)
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

// ── Convenience methods ───────────────────────────────────────────────────────
export const api = {
  get: <T>(path: string, scope?: Scope) => request<T>("GET", path, { scope }),
  post: <T>(path: string, body: unknown, scope?: Scope) =>
    request<T>("POST", path, { body, scope }),
  put: <T>(path: string, body: unknown, scope?: Scope) =>
    request<T>("PUT", path, { body, scope }),
  delete: <T>(path: string, scope?: Scope) => request<T>("DELETE", path, { scope }),
  upload: <T>(path: string, formData: FormData, scope?: Scope) =>
    request<T>("POST", path, { formData, scope }),
};

// ── Type-safe endpoint helpers ────────────────────────────────────────────────

// Auth
export interface TokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
}
export interface UserOut {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  mobile_verified: boolean;
  email_verified: boolean;
  category: string | null;
  category_config: string | null;
  document_level: string | null;
  re_kyc_required: boolean;
}
export interface OfficerOut {
  id: string;
  name: string;
  employee_id: string;
  email: string;
  role: string;
  branch_id: string | null;
}
export interface AdminOut {
  id: string;
  name: string;
  email: string;
  role: string;
}

// Scoring
export interface ApplicantFeatures {
  utility_payment_score: number;
  digital_footprint_score: number;
  behavioural_risk_score: number;
  savings_score: number;
  merchant_trust_score: number;
  bank_cashflow_score: number;
  fraud_risk_score: number;
  verification_confidence_score: number;
  age: number;
  debt_to_income_ratio: number;
  income_expense_ratio: number;
  repayment_velocity: number;
  cashflow_trend: number;
  digital_engagement_index: number;
  fraud_composite_score: number;
  kyc_confidence_composite: number;
  credit_health_index: number;
}
export interface ScoreResponse {
  application_id: string;
  risk_probability: number;
  risk_band: string;
  decision_threshold: number;
  confidence: number;
  requires_human_review: boolean;
  model_version: string;
  top_reasons: Array<{
    feature: string;
    direction: string;
    weight: number;
    message: string;
  }>;
  rule_engine_band: string;
  engines_agree: boolean;
  cross_validation_note: string;
  llm_summary?: string | null;
}
export interface RecommendationResponse {
  application_id: string;
  current_risk_band: string;
  recommended_actions: Array<{
    linked_factor: string;
    why_it_matters: string;
    action: string;
    estimated_point_gain: number;
    priority_score: number;
  }>;
  total_potential_point_gain: number;
  framing: string;
}

// Application
export interface LoanApplicationOut {
  id: string;
  status: string;
  requested_amount: number | null;
  borrower_category: string;
  document_level: string;
  created_at: string;
}

// Auth API calls
export const authApi = {
  signupStart: (name: string, mobile: string) =>
    api.post<{ message: string; dev_otp?: string }>("/auth/signup/start", { name, mobile }),

  verifyMobile: (mobile: string, otp: string) =>
    api.post<UserOut>("/auth/signup/verify-mobile", { mobile, otp }),

  emailStart: (mobile: string, email: string) =>
    api.post<{ message: string; dev_otp?: string }>("/auth/signup/email/start", { mobile, email }),

  emailVerify: (email: string, otp: string) =>
    api.post<UserOut>("/auth/signup/email/verify", { email, otp }),

  signupComplete: (mobile: string, email: string, password: string) =>
    api.post<TokenResponse>("/auth/signup/complete", { mobile, email, password }),

  login: (identifier: string, password: string) =>
    api.post<TokenResponse>("/auth/login", { identifier, password }),

  loginOtpStart: (mobile: string) =>
    api.post<{ message: string; dev_otp?: string }>("/auth/login/otp/start", { mobile }),

  loginOtpVerify: (mobile: string, otp: string) =>
    api.post<TokenResponse>("/auth/login/otp/verify", { mobile, otp }),

  me: () => api.get<UserOut>("/auth/me", "borrower"),
};

// Officer Auth
export const officerApi = {
  login: (email: string, password: string) =>
    api.post<TokenResponse>("/officer/login", { identifier: email, password }),

  me: () => api.get<OfficerOut>("/officer/me", "officer"),

  queue: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return api.get<unknown[]>(`/officer/queue${qs}`, "officer");
  },

  getApplication: (id: string) =>
    api.get<unknown>(`/officer/applications/${id}`, "officer"),

  getMemo: (id: string) =>
    api.get<{ memo: string }>(`/officer/applications/${id}/memo`, "officer"),

  decide: (body: { application_id: string; decision: string; notes?: string }) =>
    api.post<unknown>("/officer/decide", body, "officer"),

  fraudOverview: () => api.get<unknown>("/officer/fraud/overview", "officer"),
  fraudCases: () => api.get<unknown[]>("/officer/fraud/cases", "officer"),
  notifications: () => api.get<unknown[]>("/officer/notifications", "officer"),
  markAllRead: () => api.post<unknown>("/officer/notifications/mark-all-read", {}, "officer"),
  reportsKpis: () => api.get<unknown>("/officer/reports/kpis", "officer"),
  reportsTrend: (days = 30) =>
    api.get<unknown[]>(`/officer/reports/trend?days=${days}`, "officer"),
  officerPerformance: () =>
    api.get<unknown[]>("/officer/reports/officer-performance", "officer"),
};

// Admin Auth
export const adminApi = {
  login: (email: string, password: string) =>
    api.post<TokenResponse>("/admin/login", { email, password }),

  me: () => api.get<AdminOut>("/admin/me", "admin"),
  kpis: () => api.get<unknown>("/admin/kpis", "admin"),
  officers: () => api.get<unknown[]>("/admin/officers", "admin"),
  createOfficer: (body: unknown) => api.post<unknown>("/admin/officers", body, "admin"),
  products: () => api.get<unknown[]>("/admin/products", "admin"),
  banks: () => api.get<unknown[]>("/admin/banks", "admin"),
  aiModels: () => api.get<unknown[]>("/admin/ai-models", "admin"),
  categories: () => api.get<string[]>("/admin/categories", "admin"),
  auditLogs: (limit = 50) =>
    api.get<unknown[]>(`/admin/audit-logs?limit=${limit}`, "admin"),
  systemAnalytics: () => api.get<unknown[]>("/admin/system-analytics", "admin"),
  fraudAnalytics: () => api.get<unknown>("/admin/fraud-analytics", "admin"),
};

// Category
export const categoryApi = {
  select: (category: string, employment_status?: string) =>
    api.post<unknown>("/category/select", { category, employment_status }),
};

// Verification
export const verificationApi = {
  createApplication: (body: {
    borrower_category: string;
    category_config: string;
    occupation: string;
    income_type: string;
    location_type: string;
    document_level: string;
    requested_amount?: number;
  }) => api.post<LoanApplicationOut>("/verification/applications", body),

  submit: (body: {
    application_id: string;
    method: string;
    payload?: Record<string, unknown>;
  }) => api.post<unknown>("/verification/submit", body),

  summary: (application_id: string) =>
    api.get<unknown>(`/verification/applications/${application_id}/summary`),
};

// Scoring
export const scoringApi = {
  score: (application_id: string, features: ApplicantFeatures) =>
    api.post<ScoreResponse>("/scoring/score", { application_id, features }),

  latestScore: (application_id: string) =>
    api.get<ScoreResponse>(`/scoring/applications/${application_id}/latest-score`),

  recommend: (application_id: string) =>
    api.post<RecommendationResponse>("/scoring/recommend", { application_id }),

  getRecommendations: (application_id: string) =>
    api.get<RecommendationResponse>(`/scoring/applications/${application_id}/recommendations`),

  improveProjection: (application_id: string) =>
    api.get<unknown>(`/scoring/applications/${application_id}/improve-projection`),
};

// Borrower extras
export const borrowerApi = {
  schemes: () => api.get<unknown[]>("/schemes"),
  marketplace: () => api.get<unknown[]>("/loans/marketplace"),

  vaultDocs: () => api.get<unknown[]>("/vault/documents"),
  uploadDoc: (formData: FormData) => api.upload<unknown>("/vault/documents", formData),
  deleteDoc: (id: string) => api.delete<void>(`/vault/documents/${id}`),

  settings: () => api.get<unknown>("/settings"),
  updateSettings: (body: unknown) => api.put<unknown>("/settings", body),
  deleteAccount: () => api.delete<unknown>("/settings/account"),
};

// Chatbot
export const chatbotApi = {
  ask: (application_id: string, question?: string) =>
    api.post<{ answer: string; grounded_context: unknown; provider: string }>(
      "/chatbot/ask",
      { application_id, question },
    ),

  history: (application_id: string) =>
    api.get<Array<{ role: string; content: string; created_at: string }>>(
      `/chatbot/history/${application_id}`,
    ),
};

// Analytics (Officer/Admin)
export const analyticsApi = {
  summary: () => api.get<unknown>("/analytics/summary"),
  identity: () => api.get<unknown>("/analytics/identity", "officer"),
  customerProfile: () => api.get<unknown>("/analytics/customer-profile", "officer"),
  kyc: () => api.get<unknown>("/analytics/kyc", "officer"),
  financial: () => api.get<unknown>("/analytics/financial", "officer"),
  creditRisk: () => api.get<unknown>("/analytics/credit-risk", "officer"),
  aiScoring: () => api.get<unknown>("/analytics/ai-scoring", "officer"),
  xai: () => api.get<unknown>("/analytics/xai", "officer"),
  fraudIntelligence: () => api.get<unknown>("/analytics/fraud-intelligence", "officer"),
  repayment: () => api.get<unknown>("/analytics/repayment", "officer"),
  chatbotInsights: () => api.get<unknown>("/analytics/chatbot-insights", "officer"),
  portfolio: () => api.get<unknown>("/analytics/portfolio", "officer"),
  governance: () => api.get<unknown>("/analytics/governance", "admin"),
};
