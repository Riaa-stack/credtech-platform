import { createFileRoute, Link, Outlet, useMatchRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import {
  LayoutDashboard, Landmark, Award, Sparkles, ShieldCheck, FolderLock,
  User2, Settings, Bell, LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Button } from "@/components/ui/button";
import { CredGuideChat } from "@/components/dashboard/CredGuideChat";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ category: z.string().optional(), appId: z.string().optional() });

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Financial Identity Center — CredTech™" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: DashboardLayout,
});

const NAV = [
  { to: "/dashboard", label: "Overview", Icon: LayoutDashboard, exact: true },
  { to: "/dashboard/loans", label: "Loans", Icon: Landmark, exact: false },
  { to: "/dashboard/schemes", label: "Schemes", Icon: Award, exact: false },
  { to: "/dashboard/improve", label: "Improve Score", Icon: Sparkles, exact: false },
  { to: "/dashboard/vault", label: "Document Vault", Icon: FolderLock, exact: false },
  { to: "/dashboard/profile", label: "Profile", Icon: User2, exact: false },
  { to: "/dashboard/settings", label: "Settings", Icon: Settings, exact: false },
] as const;

function DashboardLayout() {
  const matchRoute = useMatchRoute();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "U";

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-dvh bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full border border-border/60 bg-background/60 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground md:inline-block">
              Financial Identity Center
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold text-white shadow-glow">
              {initials}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="hidden lg:block">
          <nav className="sticky top-20 space-y-1 rounded-2xl border border-border/60 bg-card/60 p-3 backdrop-blur">
            {NAV.map((n) => {
              const active = !!matchRoute({ to: n.to, fuzzy: !n.exact }) && (n.exact ? !!matchRoute({ to: n.to }) : true);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  activeOptions={{ exact: n.exact }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition",
                    active
                      ? "bg-primary text-primary-foreground shadow-glow"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <n.Icon className="h-4 w-4" />
                  {n.label}
                </Link>
              );
            })}
            <div className="mt-3 rounded-xl border border-border/60 bg-background/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Verified profile</p>
              <p className="mt-1 text-sm font-semibold">{user?.name ?? "—"}</p>
              <p className="text-[11px] text-muted-foreground">{user?.category ?? "Borrower"}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                <ShieldCheck className="h-3 w-3" /> {user?.mobile_verified ? "Verified" : "Pending"}
              </span>
              <Button variant="ghost" size="sm" className="mt-2 w-full rounded-full text-xs text-muted-foreground" onClick={handleLogout}>
                <LogOut className="mr-1.5 h-3.5 w-3.5" />Sign out
              </Button>
            </div>
          </nav>
        </aside>

        {/* Mobile nav */}
        <nav className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.exact }}
              activeProps={{ className: "bg-primary text-primary-foreground shadow-glow" }}
              inactiveProps={{ className: "border-border/60 bg-card/60 text-muted-foreground" }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium"
            >
              <n.Icon className="h-3.5 w-3.5" />
              {n.label}
            </Link>
          ))}
        </nav>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>

      <CredGuideChat />
    </div>
  );
}

