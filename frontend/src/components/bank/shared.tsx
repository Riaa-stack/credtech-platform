import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Accent = "primary" | "success" | "warning" | "secondary" | "danger";

const ACCENT: Record<Accent, { bg: string; text: string }> = {
  primary: { bg: "bg-primary/10", text: "text-primary" },
  success: { bg: "bg-success/10", text: "text-success" },
  warning: { bg: "bg-warning/15", text: "text-warning" },
  secondary: { bg: "bg-secondary/15", text: "text-secondary" },
  danger: { bg: "bg-danger/15", text: "text-danger" },
};

/** Lightweight top bar for borrower banking pages (matches dashboard header). */
export function BankTopbar({ badge, right }: { badge?: string; right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Logo />
          {badge && (
            <span className="hidden rounded-full border border-border/60 bg-background/60 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground md:inline-block">
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {right}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
        <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label, value, sub, trend, Icon, accent = "primary", i = 0,
}: {
  label: string; value: string; sub?: string; trend?: string; Icon?: LucideIcon; accent?: Accent; i?: number;
}) {
  const a = ACCENT[accent];
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.04 }}>
      <Card className="group relative overflow-hidden rounded-2xl border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-elegant">
        <div className="flex items-start justify-between">
          {Icon ? (
            <span className={cn("grid h-9 w-9 place-items-center rounded-xl", a.bg, a.text)}>
              <Icon className="h-4 w-4" />
            </span>
          ) : (
            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest", a.bg, a.text)}>{label}</span>
          )}
          {trend && <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", a.bg, a.text)}>{trend}</span>}
        </div>
        {Icon && <p className="mt-4 text-xs text-muted-foreground">{label}</p>}
        <p className={cn("font-display text-2xl font-bold font-num tracking-tight", Icon ? "" : "mt-3")}>{value}</p>
        {sub && <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>}
      </Card>
    </motion.div>
  );
}

export function riskClass(risk: string) {
  if (risk === "Low") return "bg-success/15 text-success";
  if (risk === "Medium") return "bg-warning/15 text-warning";
  return "bg-danger/15 text-danger";
}

export function verifyClass(v: string) {
  if (v === "Verified") return "bg-success/15 text-success";
  if (v === "Pending") return "bg-warning/15 text-warning";
  return "bg-danger/15 text-danger";
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-sm text-muted-foreground transition hover:text-foreground">
      ← {label}
    </Link>
  );
}
