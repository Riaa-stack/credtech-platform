import { createFileRoute, Link, Outlet, useMatchRoute, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, ListChecks, ShieldAlert, BarChart3, Bell, Landmark, LogOut, Search,
} from "lucide-react";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOfficerAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/officer")({
  head: () => ({ meta: [{ title: "Officer Console — CredTech Bank" }] }),
  component: OfficerLayout,
});

const NAV = [
  { to: "/officer", label: "Dashboard", Icon: LayoutDashboard, exact: true },
  { to: "/officer/queue", label: "Application Queue", Icon: ListChecks, exact: false },
  { to: "/officer/fraud", label: "Fraud Center", Icon: ShieldAlert, exact: false },
  { to: "/officer/reports", label: "Reports", Icon: BarChart3, exact: false },
  { to: "/officer/notifications", label: "Notifications", Icon: Bell, exact: false },
] as const;

function OfficerLayout() {
  const matchRoute = useMatchRoute();
  const navigate = useNavigate();
  const { officer, logoutOfficer } = useOfficerAuth();

  const handleLogout = () => {
    logoutOfficer();
    navigate({ to: "/officer-login" });
  };

  const initials = officer?.name ? officer.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "O";

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow"><Landmark className="h-4 w-4" /></span>
            <div className="leading-none">
              <p className="font-display text-sm font-bold">CredTech Bank</p>
              <p className="text-[11px] text-muted-foreground">Officer Console</p>
            </div>
          </div>
          <div className="hidden flex-1 max-w-md md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search applications, applicants…" className="rounded-full pl-9" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden text-right sm:block">
              <span className="block text-sm font-semibold leading-none">{officer?.name ?? "—"}</span>
              <span className="block text-[11px] text-muted-foreground">{officer?.employee_id ?? "—"}</span>
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold text-white shadow-glow">{initials}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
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
                    active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <n.Icon className="h-4 w-4" />
                  {n.label}
                </Link>
              );
            })}
            <div className="mt-3 rounded-xl border border-border/60 bg-background/60 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Signed in</p>
              <p className="mt-1 text-sm font-semibold">{officer?.name ?? "—"}</p>
              <p className="text-[11px] text-muted-foreground">{officer?.branch_id ?? "HQ"}</p>
              <Button variant="outline" size="sm" className="mt-3 w-full rounded-full" onClick={handleLogout}>
                <LogOut className="mr-1.5 h-3.5 w-3.5" /> Sign out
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
    </div>
  );
}
