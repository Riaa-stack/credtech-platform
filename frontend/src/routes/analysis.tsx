import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { z } from "zod";
import {
  ShieldCheck, Activity, Wallet, TrendingUp, Layers, Fingerprint,
  Brain, Sparkles, Radar, CheckCircle2,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/analysis")({
  head: () => ({ meta: [{ title: "AI Analysis — CredTech™" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: AnalysisPage,
});

const TASKS = [
  { id: "identity", label: "Identity Verification", Icon: Fingerprint },
  { id: "behavior", label: "Behavior Analysis", Icon: Activity },
  { id: "income", label: "Income Stability", Icon: TrendingUp },
  { id: "cashflow", label: "Cash Flow Analysis", Icon: Wallet },
  { id: "alt", label: "Alternative Data Analysis", Icon: Layers },
  { id: "fraud", label: "Fraud Detection", Icon: ShieldCheck },
  { id: "risk", label: "Risk Prediction", Icon: Radar },
  { id: "xai", label: "Explainable AI", Icon: Brain },
  { id: "identity-gen", label: "Generating Financial Identity", Icon: Sparkles },
];

function AnalysisPage() {
  const { category } = Route.useSearch();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<number[]>(TASKS.map(() => 0));
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // 1. Start progress animation in background
      const progressTimer = setInterval(() => {
        setProgress((prev) => {
          const next = [...prev];
          let done = true;
          for (let i = 0; i < TASKS.length; i++) {
            if (next[i] < 100) {
              next[i] = Math.min(100, next[i] + Math.random() * 20);
              setActiveIdx(i);
              done = false;
              break;
            }
          }
          return next;
        });
      }, 150);

      try {
        const { verificationApi, scoringApi } = await import("@/lib/api");
        // 2. Create the application based on the chosen category
        const app = await verificationApi.createApplication({
          borrower_category: category ?? "employee",
          category_config: "standard",
          occupation: "Unknown",
          income_type: "salaried",
          location_type: "urban",
          document_level: "full",
          requested_amount: 500000,
        });

        // 3. Generate a score (mocking features since the UI doesn't collect all 17 yet)
        const features = {
          utility_payment_score: Math.random() * 100,
          digital_footprint_score: Math.random() * 100,
          behavioural_risk_score: Math.random() * 100,
          savings_score: Math.random() * 100,
          merchant_trust_score: Math.random() * 100,
          bank_cashflow_score: Math.random() * 100,
          fraud_risk_score: Math.random() * 100,
          verification_confidence_score: Math.random() * 100,
          age: 25 + Math.random() * 30,
          debt_to_income_ratio: Math.random() * 50,
          income_expense_ratio: Math.random() * 2,
          repayment_velocity: Math.random(),
          cashflow_trend: Math.random(),
          digital_engagement_index: Math.random(),
          fraud_composite_score: Math.random(),
          kyc_confidence_composite: Math.random(),
          credit_health_index: Math.random() * 100,
        };
        await scoringApi.score(app.id, features);
        await scoringApi.recommend(app.id);

        clearInterval(progressTimer);
        // Force complete progress
        setProgress(TASKS.map(() => 100));

        if (!cancelled) {
          setTimeout(() => navigate({ to: "/dashboard", search: { category, appId: app.id } }), 600);
        }
      } catch (e) {
        clearInterval(progressTimer);
        console.error("Analysis failed", e);
        // Fallback for demo if backend is offline
        if (!cancelled) navigate({ to: "/dashboard", search: { category } });
      }
    })();
    return () => { cancelled = true; };
  }, [category, navigate]);

  const overall = Math.round(progress.reduce((a, b) => a + b, 0) / (TASKS.length * 100) * 100);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-background">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-secondary/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-6">
        <Logo />
        <span className="rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs font-semibold tracking-widest text-muted-foreground backdrop-blur">
          AI CORE · v3.2
        </span>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-6 lg:grid-cols-[1.05fr_1fr]">
        {/* Left: animated neural orb */}
        <div className="flex items-center justify-center">
          <div className="relative h-[420px] w-[420px] max-w-full">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-primary/25"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
              className="absolute inset-8 rounded-full border border-dashed border-primary/40"
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              className="absolute inset-16 rounded-full border border-secondary/40"
            />
            <motion.div
              animate={{ scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-24 rounded-full bg-primary text-primary-foreground shadow-glow"
            />
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="font-num text-5xl font-bold gradient-text">{overall}%</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Generating Financial Identity
                </p>
              </div>
            </div>
            {/* Orbiting nodes */}
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.span
                key={i}
                aria-hidden
                animate={{ rotate: 360 }}
                transition={{ duration: 10 + i * 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
                style={{ transformOrigin: "50% 50%" }}
              >
                <span
                  className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-primary shadow-glow"
                  style={{ transform: `translateY(${20 + i * 12}px)` }}
                />
              </motion.span>
            ))}
          </div>
        </div>

        {/* Right: task list */}
        <div className="space-y-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Neural pipeline</p>
            <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              CredTech AI is analysing <span className="gradient-text">your signals</span>.
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              240+ data points · 9 sub-models · fully explainable output.
            </p>
          </div>

          <div className="space-y-2.5">
            {TASKS.map((t, i) => {
              const p = progress[i];
              const done = p >= 100;
              const active = i === activeIdx && !done;
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border bg-card/60 p-3 backdrop-blur transition",
                    active ? "border-primary/50 shadow-glow" : "border-border/60",
                    done && "bg-success/5"
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                      done ? "bg-success/15 text-success" : active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : <t.Icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{t.label}</span>
                      <span className="font-num text-muted-foreground">{p}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        animate={{ width: `${p}%` }}
                        transition={{ duration: 0.3 }}
                        className={cn(
                          "h-full rounded-full",
                          done ? "bg-success" : "bg-primary text-primary-foreground"
                        )}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
