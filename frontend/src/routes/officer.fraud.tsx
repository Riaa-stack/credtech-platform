import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  UserX, FileWarning, Users, MapPin, Smartphone, ScanLine, ShieldAlert,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber } from "@/components/motion/primitives";
import { SectionTitle, riskClass } from "@/components/bank/shared";
import { FRAUD_SIGNALS, FRAUD_SCORE, FRAUD_CASES } from "@/lib/bank-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/officer/fraud")({
  component: FraudCenter,
});

const SIGNAL_ICONS = { face: UserX, fakeDoc: FileWarning, duplicate: Users, gps: MapPin, device: Smartphone, tampering: ScanLine } as const;

function FraudCenter() {
  return (
    <div className="space-y-8 pb-12">
      <SectionTitle eyebrow="Fraud center" title="Fraud & anomaly intelligence" />

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        {/* Risk meter */}
        <Card className="flex flex-col items-center justify-center rounded-3xl border-border/60 bg-card p-6 shadow-elegant">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Overall Fraud Score</p>
          <div className="relative mt-4 grid place-items-center">
            <svg width={180} height={180} viewBox="0 0 180 180" className="-rotate-90">
              <circle cx="90" cy="90" r="76" fill="none" stroke="var(--color-muted)" strokeWidth={14} />
              <motion.circle
                cx="90" cy="90" r="76" fill="none" stroke="url(#fg)" strokeWidth={14} strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 76}
                initial={{ strokeDashoffset: 2 * Math.PI * 76 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 76 * (1 - FRAUD_SCORE / 100) }}
                transition={{ duration: 1.4, ease: "easeOut" }}
              />
              <defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="var(--color-success)" /><stop offset="100%" stopColor="var(--color-secondary)" /></linearGradient></defs>
            </svg>
            <div className="absolute text-center">
              <p className="font-display text-4xl font-bold font-num gradient-text"><AnimatedNumber value={FRAUD_SCORE} /></p>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">/ 100</p>
            </div>
          </div>
          <Badge className="mt-4 rounded-full bg-success/15 text-success hover:bg-success/20"><ShieldAlert className="mr-1 h-3 w-3" /> Low overall risk</Badge>
          <p className="mt-3 text-center text-xs text-muted-foreground">Portfolio-wide fraud exposure based on live signal monitoring.</p>
        </Card>

        {/* Signals */}
        <div className="grid gap-3 sm:grid-cols-2">
          {FRAUD_SIGNALS.map((s, i) => {
            const Icon = SIGNAL_ICONS[s.key as keyof typeof SIGNAL_ICONS];
            return (
              <motion.div key={s.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="rounded-2xl border-border/60 bg-card p-4">
                  <div className="flex items-center justify-between">
                    <span className={cn("grid h-9 w-9 place-items-center rounded-xl", s.status === "clear" ? "bg-success/10 text-success" : "bg-warning/15 text-warning")}><Icon className="h-4 w-4" /></span>
                    <Badge className={cn("rounded-full", s.status === "clear" ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>{s.status === "clear" ? "Clear" : "Watch"}</Badge>
                  </div>
                  <p className="mt-3 text-sm font-semibold">{s.label}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", s.status === "clear" ? "bg-success" : "bg-warning")} style={{ width: `${Math.max(6, s.value * 6)}%` }} /></div>
                    <span className="font-num text-xs text-muted-foreground">{s.value}%</span>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Flagged cases */}
      <section>
        <SectionTitle eyebrow="Active alerts" title="Flagged fraud cases" />
        <div className="grid gap-3 md:grid-cols-2">
          {FRAUD_CASES.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="flex items-center justify-between rounded-2xl border-border/60 bg-card p-4">
                <div>
                  <p className="text-sm font-semibold">{c.applicant}</p>
                  <p className="text-[11px] text-muted-foreground">{c.id} · {c.type} · {c.city}</p>
                </div>
                <div className="text-right">
                  <p className={cn("font-num text-lg font-bold", c.score >= 60 ? "text-danger" : "text-warning")}>{c.score}</p>
                  <Badge className={cn("rounded-full", riskClass(c.score >= 60 ? "High" : "Medium"))}>{c.score >= 60 ? "High" : "Medium"}</Badge>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
