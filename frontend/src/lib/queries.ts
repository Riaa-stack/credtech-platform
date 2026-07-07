/**
 * CredTech — React Query Hooks
 * -----------------------------
 * All data-fetching hooks for the entire app.
 * Wraps every backend endpoint in TanStack Query for caching + loading states.
 *
 * Import only the hooks you need per route:
 *   import { useMe, useMarketplace, useOfficerQueue } from "@/lib/queries";
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  authApi, officerApi, adminApi, scoringApi, borrowerApi,
  chatbotApi, analyticsApi, verificationApi, categoryApi,
  type ApplicantFeatures,
} from "@/lib/api";

// ── Query Keys ────────────────────────────────────────────────────────────────
export const QK = {
  me: ["me"],
  officerMe: ["officer-me"],
  adminMe: ["admin-me"],
  schemes: ["schemes"],
  marketplace: ["marketplace"],
  vault: ["vault"],
  settings: ["settings"],
  latestScore: (id: string) => ["latest-score", id],
  improveProjection: (id: string) => ["improve-projection", id],
  chatHistory: (id: string) => ["chat-history", id],
  officerQueue: (filters?: unknown) => ["officer-queue", filters],
  officerApp: (id: string) => ["officer-app", id],
  officerFraud: ["officer-fraud"],
  officerFraudCases: ["officer-fraud-cases"],
  officerNotifications: ["officer-notifications"],
  officerReportsKpis: ["officer-reports-kpis"],
  officerReportsTrend: (days: number) => ["officer-reports-trend", days],
  officerPerformance: ["officer-performance"],
  adminKpis: ["admin-kpis"],
  adminOfficers: ["admin-officers"],
  adminProducts: ["admin-products"],
  adminBanks: ["admin-banks"],
  adminModels: ["admin-models"],
  adminCategories: ["admin-categories"],
  adminAuditLogs: ["admin-audit-logs"],
  adminSystem: ["admin-system"],
  adminFraud: ["admin-fraud"],
  analyticsIdentity: ["analytics-identity"],
  analyticsCustomer: ["analytics-customer"],
  analyticsKyc: ["analytics-kyc"],
  analyticsFinancial: ["analytics-financial"],
  analyticsCreditRisk: ["analytics-credit-risk"],
  analyticsAiScoring: ["analytics-ai-scoring"],
  analyticsXai: ["analytics-xai"],
  analyticsFraud: ["analytics-fraud-intel"],
  analyticsRepayment: ["analytics-repayment"],
  analyticsChatbot: ["analytics-chatbot"],
  analyticsPortfolio: ["analytics-portfolio"],
  analyticsGovernance: ["analytics-governance"],
  analyticsSummary: ["analytics-summary"],
};

// ── Borrower Hooks ────────────────────────────────────────────────────────────

export function useMe() {
  return useQuery({
    queryKey: QK.me,
    queryFn: authApi.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useSchemes() {
  return useQuery({
    queryKey: QK.schemes,
    queryFn: borrowerApi.schemes,
    staleTime: 30 * 60 * 1000,
  });
}

export function useMarketplace() {
  return useQuery({
    queryKey: QK.marketplace,
    queryFn: borrowerApi.marketplace,
    staleTime: 15 * 60 * 1000,
  });
}

export function useVaultDocs() {
  return useQuery({
    queryKey: QK.vault,
    queryFn: borrowerApi.vaultDocs,
  });
}

export function useSettings() {
  return useQuery({
    queryKey: QK.settings,
    queryFn: borrowerApi.settings,
  });
}

export function useLatestScore(applicationId: string | undefined) {
  return useQuery({
    queryKey: QK.latestScore(applicationId ?? ""),
    queryFn: () => scoringApi.latestScore(applicationId!),
    enabled: !!applicationId,
  });
}

export function useImproveProjection(applicationId: string | undefined) {
  return useQuery({
    queryKey: QK.improveProjection(applicationId ?? ""),
    queryFn: () => scoringApi.improveProjection(applicationId!),
    enabled: !!applicationId,
  });
}

export function useRecommendations(applicationId: string | undefined) {
  return useQuery({
    queryKey: ["recommendations", applicationId ?? ""],
    queryFn: () => scoringApi.getRecommendations(applicationId!),
    enabled: !!applicationId,
  });
}

export function useChatHistory(applicationId: string | undefined) {
  return useQuery({
    queryKey: QK.chatHistory(applicationId ?? ""),
    queryFn: () => chatbotApi.history(applicationId!),
    enabled: !!applicationId,
    refetchInterval: 3000, // poll for new messages
  });
}

// ── Borrower Mutations ────────────────────────────────────────────────────────

export function useUploadDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => borrowerApi.uploadDoc(formData),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.vault });
      toast.success("Document uploaded successfully.");
    },
    onError: () => toast.error("Upload failed. Please try again."),
  });
}

export function useCreateApplication() {
  return useMutation({
    mutationFn: verificationApi.createApplication,
  });
}

export function useSubmitVerification() {
  return useMutation({
    mutationFn: verificationApi.submit,
  });
}

export function useDeleteDoc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => borrowerApi.deleteDoc(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.vault });
      toast.success("Document deleted.");
    },
    onError: () => toast.error("Delete failed. Please try again."),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: borrowerApi.updateSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.settings });
      toast.success("Settings updated.");
    },
    onError: () => toast.error("Failed to update settings."),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: borrowerApi.deleteAccount,
    onSuccess: () => {
      toast.success("Account deletion requested.");
      // optionally trigger logout
      window.location.href = "/login";
    },
    onError: () => toast.error("Failed to delete account."),
  });
}

export function useScoreApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, features }: { applicationId: string; features: ApplicantFeatures }) =>
      scoringApi.score(applicationId, features),
    onSuccess: (data) => {
      qc.setQueryData(QK.latestScore(data.application_id), data);
      toast.success("Score computed successfully.");
    },
    onError: () => toast.error("Scoring failed. Check your inputs."),
  });
}

export function useGetRecommendations() {
  return useMutation({
    mutationFn: (applicationId: string) => scoringApi.recommend(applicationId),
    onError: () => toast.error("Failed to get recommendations."),
  });
}

export function useChatAsk() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ applicationId, question }: { applicationId: string; question?: string }) =>
      chatbotApi.ask(applicationId, question),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: QK.chatHistory(vars.applicationId) });
    },
    onError: () => toast.error("CredGuide is temporarily unavailable."),
  });
}

// ── Officer Hooks ─────────────────────────────────────────────────────────────

export function useOfficerMe() {
  return useQuery({
    queryKey: QK.officerMe,
    queryFn: officerApi.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useOfficerQueue(filters?: Record<string, string>) {
  return useQuery({
    queryKey: QK.officerQueue(filters),
    queryFn: () => officerApi.queue(filters),
  });
}

export function useOfficerApplication(id: string | undefined) {
  return useQuery({
    queryKey: QK.officerApp(id ?? ""),
    queryFn: () => officerApi.getApplication(id!),
    enabled: !!id,
  });
}

export function useOfficerMemo(id: string | undefined) {
  return useQuery({
    queryKey: ["officer-memo", id ?? ""],
    queryFn: () => officerApi.getMemo(id!),
    enabled: !!id,
  });
}

export function useOfficerFraudOverview() {
  return useQuery({
    queryKey: QK.officerFraud,
    queryFn: officerApi.fraudOverview,
    staleTime: 5 * 60 * 1000,
  });
}

export function useOfficerFraudCases() {
  return useQuery({
    queryKey: QK.officerFraudCases,
    queryFn: officerApi.fraudCases,
  });
}

export function useOfficerNotifications() {
  return useQuery({
    queryKey: QK.officerNotifications,
    queryFn: officerApi.notifications,
    refetchInterval: 30 * 1000,
  });
}

export function useOfficerReportsKpis() {
  return useQuery({
    queryKey: QK.officerReportsKpis,
    queryFn: officerApi.reportsKpis,
  });
}

export function useOfficerReportsTrend(days = 30) {
  return useQuery({
    queryKey: QK.officerReportsTrend(days),
    queryFn: () => officerApi.reportsTrend(days),
  });
}

export function useOfficerPerformance() {
  return useQuery({
    queryKey: QK.officerPerformance,
    queryFn: officerApi.officerPerformance,
  });
}

export function useDecideApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { application_id: string; decision: string; notes?: string }) =>
      officerApi.decide(body),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: QK.officerQueue() });
      qc.invalidateQueries({ queryKey: QK.officerApp(vars.application_id) });
      toast.success("Decision recorded.");
    },
    onError: () => toast.error("Failed to record decision."),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: officerApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.officerNotifications }),
  });
}

// ── Admin Hooks ───────────────────────────────────────────────────────────────

export function useAdminMe() {
  return useQuery({
    queryKey: QK.adminMe,
    queryFn: adminApi.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useAdminKpis() {
  return useQuery({ queryKey: QK.adminKpis, queryFn: adminApi.kpis });
}

export function useAdminOfficers() {
  return useQuery({ queryKey: QK.adminOfficers, queryFn: adminApi.officers });
}

export function useAdminProducts() {
  return useQuery({ queryKey: QK.adminProducts, queryFn: adminApi.products });
}

export function useAdminBanks() {
  return useQuery({ queryKey: QK.adminBanks, queryFn: adminApi.banks });
}

export function useAdminModels() {
  return useQuery({ queryKey: QK.adminModels, queryFn: adminApi.aiModels });
}

export function useAdminCategories() {
  return useQuery({ queryKey: QK.adminCategories, queryFn: adminApi.categories });
}

export function useAdminAuditLogs(limit = 50) {
  return useQuery({
    queryKey: [...QK.adminAuditLogs, limit],
    queryFn: () => adminApi.auditLogs(limit),
  });
}

export function useAdminSystem() {
  return useQuery({ queryKey: QK.adminSystem, queryFn: adminApi.systemAnalytics });
}

export function useAdminFraud() {
  return useQuery({ queryKey: QK.adminFraud, queryFn: adminApi.fraudAnalytics });
}

// ── Analytics / Dataset Hooks (Officer) ───────────────────────────────────────

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: QK.analyticsSummary,
    queryFn: analyticsApi.summary,
    staleTime: 60 * 60 * 1000,
  });
}

export function useAnalyticsIdentity() {
  return useQuery({ queryKey: QK.analyticsIdentity, queryFn: analyticsApi.identity, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsCustomer() {
  return useQuery({ queryKey: QK.analyticsCustomer, queryFn: analyticsApi.customerProfile, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsCreditRisk() {
  return useQuery({ queryKey: QK.analyticsCreditRisk, queryFn: analyticsApi.creditRisk, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsAiScoring() {
  return useQuery({ queryKey: QK.analyticsAiScoring, queryFn: analyticsApi.aiScoring, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsFraud() {
  return useQuery({ queryKey: QK.analyticsFraud, queryFn: analyticsApi.fraudIntelligence, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsRepayment() {
  return useQuery({ queryKey: QK.analyticsRepayment, queryFn: analyticsApi.repayment, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsPortfolio() {
  return useQuery({ queryKey: QK.analyticsPortfolio, queryFn: analyticsApi.portfolio, staleTime: 30 * 60 * 1000 });
}

export function useAnalyticsGovernance() {
  return useQuery({ queryKey: QK.analyticsGovernance, queryFn: analyticsApi.governance, staleTime: 30 * 60 * 1000 });
}
