import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Fingerprint, Activity, AlertTriangle, TrendingUp,
  ArrowRight, Sparkles, Brain, Landmark, ChevronRight, ArrowDownRight, ArrowUpRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AnimatedNumber } from "@/components/motion/primitives";
import { BankTopbar, SectionTitle } from "@/components/bank/shared";
import { ELIGIBILITY, ELIGIBILITY_METRICS, AI_EXPLANATION, inr } from "@/lib/bank-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/eligibility")({
  head: () => ({
    meta: [
      { title: "Loan Eligibility — CredTech™" },
      { name: "description", content: "Convert your AI CredScore into real lending eligibility, recommended loans and interest ranges." },
    ],
  }),
  component: EligibilityPage,
});

const METRIC_ICONS = { credscore: Sparkles, identity: Fingerprint, stability: Activity, fraud: ShieldCheck, approval: TrendingUp } as const;

function EligibilityPage() {
  const navigate = useNavigate();
  const [showXai, setShowXai] = useState(false);
  const pct = ELIGIBILITY.approvalProbability;

  return (
    <div className="min-h-dvh bg-background">
      <BankTopbar
        badge="Loan Eligibility"
        right={
          <span className="rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs font-semibold tracking-widest text-muted-foreground">
            LENDING ENGINE
          </span>
        }
      />

      <main className="mx-auto max-w-[1200px] space-y-10 px-4 py-8">
        {/* Intro */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">AI CredScore · Verified</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Your <span className="gradient-text">Loan Eligibility</span> is ready.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            We converted your generated CredScore into real lending eligibility — with a recommended product, risk level and interest range.
          </p>
        </motion.div>

        {/* Metric strip */}
        <section>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ELIGIBILITY_METRICS.map((m, i) => {
              const Icon = METRIC_ICONS[m.key as keyof typeof METRIC_ICONS];
              return (
                <motion.div key={m.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Card className="rounded-2xl border-border/60 bg-card p-4">
                    <div className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">{m.label}</p>
                    <p className="font-display text-2xl font-bold font-num">{m.value}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{m.sub}</p>
                    <Progress value={m.pct} className="mt-2 h-1.5" />
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Big eligibility card + meter */}
        <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-primary p-6 text-white shadow-elegant sm:p-8">
            <div aria-hidden className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.4),transparent_40%),radial-gradient(circle_at_85%_90%,rgba(255,255,255,0.25),transparent_45%)]" />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80">Eligible Loan Amount</p>
              <p className="mt-2 font-display text-5xl font-bold font-num sm:text-6xl">
                <AnimatedNumber value={ELIGIBILITY.eligibleAmount} prefix="₹" />
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                  <p className="text-[10px] uppercase tracking-widest opacity-75">Risk Level</p>
                  <p className="mt-1 font-num text-lg font-bold">{ELIGIBILITY.riskLevel}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                  <p className="text-[10px] uppercase tracking-widest opacity-75">Recommended</p>
                  <p className="mt-1 text-sm font-bold leading-tight">{ELIGIBILITY.recommendedLoan}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                  <p className="text-[10px] uppercase tracking-widest opacity-75">Interest Range</p>
                  <p className="mt-1 font-num text-sm font-bold">{ELIGIBILITY.interestRange}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                <Button
                  onClick={() => navigate({ to: "/apply" })}
                  className="rounded-full bg-white text-primary shadow-glow hover:bg-white/90"
                >
                  Apply Loan <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
                <Button asChild variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25">
                  <Link to="/dashboard/improve">Improve Score</Link>
                </Button>
                <Button
                  onClick={() => setShowXai((v) => !v)}
                  variant="secondary"
                  className="rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <Brain className="mr-1.5 h-4 w-4" /> View AI Explanation
                </Button>
              </div>
            </div>
          </Card>

          {/* Animated eligibility meter */}
          <Card className="flex flex-col items-center justify-center rounded-3xl border-border/60 bg-card p-6">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Approval Probability</p>
            <EligibilityMeter value={pct} />
            <div className="mt-4 flex items-center gap-2">
              <Badge className="rounded-full bg-success/15 text-success hover:bg-success/20">
                <ShieldCheck className="mr-1 h-3 w-3" /> {ELIGIBILITY.riskLevel} risk
              </Badge>
              <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/20">
                <Landmark className="mr-1 h-3 w-3" /> Pre-qualified
              </Badge>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Based on {ELIGIBILITY.credScore} CredScore, verified identity and clean fraud signals.
            </p>
          </Card>
        </section>

        {/* AI Explanation (toggle) */}
        {showXai && (
          <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
            <SectionTitle eyebrow="Explainable AI" title="Why you're eligible" />
            <Card className="rounded-2xl border-border/60 bg-card p-5">
              <div className="grid gap-3 md:grid-cols-2">
                {AI_EXPLANATION.map((f) => (
                  <div key={f.label} className="rounded-xl border border-border/60 bg-background/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <span className={cn("grid h-6 w-6 place-items-center rounded-lg", f.dir === "up" ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>
                          {f.dir === "up" ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                        </span>
                        {f.label}
                      </span>
                      <span className="font-num text-xs text-muted-foreground">{f.weight}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={cn("h-full rounded-full", f.dir === "up" ? "bg-success" : "bg-warning")} style={{ width: `${f.weight * 3}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.section>
        )}

        <div className="flex items-center justify-between border-t border-border/60 pt-6">
          <Link to="/dashboard" className="text-sm text-muted-foreground transition hover:text-foreground">← Back to dashboard</Link>
          <Button onClick={() => navigate({ to: "/apply" })} className="rounded-full shadow-glow">
            Continue to Application <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}

function EligibilityMeter({ value }: { value: number }) {
  const size = 200;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = Math.PI * r; // half circle circumference
  const offset = c - (value / 100) * c;
  return (
    <div className="relative mt-2" style={{ width: size, height: size / 2 + 20 }}>
      <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
        <path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none" stroke="var(--color-muted)" strokeWidth={stroke} strokeLinecap="round"
        />
        <motion.path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none" stroke="url(#meterGrad)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="meterGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-secondary)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="font-display text-4xl font-bold font-num gradient-text">
          <AnimatedNumber value={value} suffix="%" />
        </p>
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Likely approval</p>
      </div>
    </div>
  );
}
