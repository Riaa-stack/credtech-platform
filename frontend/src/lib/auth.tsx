/**
 * CredTech — Auth Context
 * ------------------------
 * Global auth state for all three user roles: borrower, officer, admin.
 * Persists tokens in localStorage via api.ts.
 *
 * Usage:
 *   const { user, login, logout, isLoggedIn } = useAuth();
 *   const { officer, loginOfficer, logoutOfficer } = useOfficerAuth();
 *   const { admin, loginAdmin, logoutAdmin } = useAdminAuth();
 */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  authApi,
  officerApi,
  adminApi,
  saveToken,
  clearToken,
  clearAllTokens,
  type UserOut,
  type OfficerOut,
  type AdminOut,
} from "@/lib/api";

// ── Borrower Auth ─────────────────────────────────────────────────────────────
interface AuthState {
  user: UserOut | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setUserAfterSignup: (token: string) => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserOut | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const u = await authApi.me();
      setUser(u);
    } catch {
      setUser(null);
      clearToken("borrower");
    }
  }, []);

  // Try to restore session on mount
  useEffect(() => {
    const token = localStorage.getItem("ct_borrower_token");
    if (token) {
      refreshUser().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [refreshUser]);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await authApi.login(identifier, password);
    saveToken("borrower", res.access_token);
    await refreshUser();
  }, [refreshUser]);

  const logout = useCallback(() => {
    clearToken("borrower");
    setUser(null);
  }, []);

  const setUserAfterSignup = useCallback(async (token: string) => {
    saveToken("borrower", token);
    await refreshUser();
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn: !!user, isLoading, login, logout, refreshUser, setUserAfterSignup }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// ── Officer Auth ──────────────────────────────────────────────────────────────
interface OfficerAuthState {
  officer: OfficerOut | null;
  isOfficerLoggedIn: boolean;
  loginOfficer: (email: string, password: string) => Promise<void>;
  logoutOfficer: () => void;
  refreshOfficer: () => Promise<void>;
}

const OfficerAuthContext = createContext<OfficerAuthState | null>(null);

export function OfficerAuthProvider({ children }: { children: ReactNode }) {
  const [officer, setOfficer] = useState<OfficerOut | null>(null);

  const refreshOfficer = useCallback(async () => {
    try {
      const o = await officerApi.me();
      setOfficer(o);
    } catch {
      setOfficer(null);
      clearToken("officer");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("ct_officer_token");
    if (token) refreshOfficer();
  }, [refreshOfficer]);

  const loginOfficer = useCallback(async (email: string, password: string) => {
    const res = await officerApi.login(email, password);
    saveToken("officer", res.access_token);
    await refreshOfficer();
  }, [refreshOfficer]);

  const logoutOfficer = useCallback(() => {
    clearToken("officer");
    setOfficer(null);
  }, []);

  return (
    <OfficerAuthContext.Provider
      value={{ officer, isOfficerLoggedIn: !!officer, loginOfficer, logoutOfficer, refreshOfficer }}
    >
      {children}
    </OfficerAuthContext.Provider>
  );
}

export function useOfficerAuth(): OfficerAuthState {
  const ctx = useContext(OfficerAuthContext);
  if (!ctx) throw new Error("useOfficerAuth must be used inside OfficerAuthProvider");
  return ctx;
}

// ── Admin Auth ────────────────────────────────────────────────────────────────
interface AdminAuthState {
  admin: AdminOut | null;
  isAdminLoggedIn: boolean;
  loginAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => void;
  refreshAdmin: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthState | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminOut | null>(null);

  const refreshAdmin = useCallback(async () => {
    try {
      const a = await adminApi.me();
      setAdmin(a);
    } catch {
      setAdmin(null);
      clearToken("admin");
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("ct_admin_token");
    if (token) refreshAdmin();
  }, [refreshAdmin]);

  const loginAdmin = useCallback(async (email: string, password: string) => {
    const res = await adminApi.login(email, password);
    saveToken("admin", res.access_token);
    await refreshAdmin();
  }, [refreshAdmin]);

  const logoutAdmin = useCallback(() => {
    clearToken("admin");
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ admin, isAdminLoggedIn: !!admin, loginAdmin, logoutAdmin, refreshAdmin }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
}

// ── Combined Provider ─────────────────────────────────────────────────────────
export function AllAuthProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <OfficerAuthProvider>
        <AdminAuthProvider>{children}</AdminAuthProvider>
      </OfficerAuthProvider>
    </AuthProvider>
  );
}
