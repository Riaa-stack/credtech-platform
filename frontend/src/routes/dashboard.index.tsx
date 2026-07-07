import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  Activity, ArrowRight, Award, Bell, CheckCircle2, Download, Fingerprint,
  Landmark, Lock, Share2, ShieldCheck, Sparkles, TrendingUp, Wallet,
  AlertTriangle, Brain, Zap, Eye, Trash2, FileText, ArrowUpRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { KPICard } from "@/components/dashboard/KPICard";
import {
  USER, KPIS, INCOME_TREND, BEHAVIOR_TREND, CASHFLOW, TXN_MIX,
  INSIGHTS, POSITIVE_FACTORS, NEGATIVE_FACTORS, LOANS, SCHEMES,
  IMPROVE_SUGGESTIONS, TIMELINE, NOTIFICATIONS, DOCUMENTS, CREDSCORE,
  POTENTIAL_SCORE,
} from "@/components/dashboard/data";
import { cn } from "@/lib/utils";

import { ShapWaterfallChart } from "@/components/dashboard/ShapWaterfallChart";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

const KPI_ICONS = {
  identity: Fingerprint, credscore: Sparkles, health: Activity, approval: TrendingUp,
  fraud: ShieldCheck, trust: Award, idverify: CheckCircle2, behavior: Wallet,
} as const;

function Section({ eyebrow, title, action, children, id }: any) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
          <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

import { useAuth } from "@/lib/auth";
import { useLatestScore, useRecommendations } from "@/lib/queries";
import { Route as DashboardRoute } from "./dashboard";

function DashboardHome() {
  const { appId } = DashboardRoute.useSearch();
  const effectiveAppId = appId || "default";
  const { user } = useAuth();
  const { data: score, isLoading: scoreLoading } = useLatestScore(effectiveAppId);
  const { data: recs } = useRecommendations(effectiveAppId);

  const riskBandLabel = score?.risk_band ? score.risk_band.charAt(0).toUpperCase() + score.risk_band.slice(1).toLowerCase() : "Prime";
  const approvalProb = score?.risk_probability ? Math.round((1 - score.risk_probability) * 100) : 94;
  const credScoreValue = score?.confidence ? Math.round(score.confidence * 850) : CREDSCORE;

  return (
    <div className="space-y-12 pb-16">
      {/* Welcome banner */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card p-6 shadow-elegant sm:p-8">
          <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div aria-hidden className="absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Today's summary</p>
              <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                {greeting()}, <span className="gradient-text">{user?.name?.split(" ")[0] ?? "User"}</span>.
              </h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Your Financial Identity has been successfully created. CredScore <strong className="text-foreground">{scoreLoading ? "..." : credScoreValue}</strong> · {riskBandLabel} band · Approval probability <strong className="text-foreground">{scoreLoading ? "..." : `${approvalProb}%`}</strong>.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge className="rounded-full bg-success/15 text-success hover:bg-success/20"><CheckCircle2 className="mr-1 h-3 w-3" /> Identity Verified</Badge>
                <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/20"><Sparkles className="mr-1 h-3 w-3" /> AI Insights Ready</Badge>
                <Badge className="rounded-full bg-secondary/15 text-secondary hover:bg-secondary/20"><Landmark className="mr-1 h-3 w-3" /> 6 Loans Pre-Approved</Badge>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => toast.success("Passport PDF downloaded successfully.")}><Download className="mr-1.5 h-4 w-4" /> Passport PDF</Button>
              <Button className="rounded-full shadow-glow" onClick={() => toast.success("Passport link copied to clipboard.")}><Share2 className="mr-1.5 h-4 w-4" /> Share</Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* KPI grid */}
      <Section id="kpis" eyebrow="Key metrics" title="Your financial identity at a glance">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KPIS.map((k) => (
            <KPICard
              key={k.key}
              label={k.label}
              value={k.value}
              desc={k.desc}
              trend={k.trend}
              Icon={KPI_ICONS[k.key as keyof typeof KPI_ICONS]}
              accent={k.accent as any}
              sparkline={k.sparkline}
            />
          ))}
        </div>
      </Section>

      {/* Passport + CredScore */}
      <Section id="passport" eyebrow="Financial Identity Passport" title="Your CredTech passport">
        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          {/* Passport card */}
          <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-primary p-6 text-white shadow-elegant" >
            <div aria-hidden className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.4),transparent_40%),radial-gradient(circle_at_80%_90%,rgba(255,255,255,0.25),transparent_45%)]" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-80">CredTech · Financial Identity</p>
                  <p className="mt-1 font-display text-2xl font-bold">{user?.name ?? "User"}</p>
                  <p className="text-xs opacity-80">{USER.category} · {USER.city}</p>
                </div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
                  <Fingerprint className="h-6 w-6" />
                </span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { l: "Identity", v: "Verified" },
                  { l: "Trust", v: "92%" },
                  { l: "Financial Health", v: "88%" },
                  { l: "Behavior", v: "91%" },
                  { l: "Fraud Risk", v: "Low" },
                  { l: "CredScore", v: String(CREDSCORE) },
                ].map((r) => (
                  <div key={r.l} className="rounded-xl bg-white/10 p-3 backdrop-blur">
                    <p className="text-[10px] uppercase tracking-widest opacity-75">{r.l}</p>
                    <p className="mt-1 font-num text-lg font-bold">{r.v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs opacity-80">
                  <Lock className="h-3.5 w-3.5" /> Consent-first · Revocable in 1 tap
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="h-8 rounded-full bg-white/15 text-white hover:bg-white/25" onClick={() => toast.success("Identity report PDF downloaded.")}>
                    <Download className="mr-1 h-3.5 w-3.5" /> PDF
                  </Button>
                  <Button size="sm" variant="secondary" className="h-8 rounded-full bg-white/15 text-white hover:bg-white/25" onClick={() => toast.success("Secure link copied to clipboard.")}>
                    <Share2 className="mr-1 h-3.5 w-3.5" /> Share
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* CredScore gauge */}
          <Card className="flex flex-col justify-between rounded-3xl border-border/60 bg-card p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">CredScore</p>
              <div className="mt-1 flex items-baseline gap-2">
                <p className="font-display text-5xl font-bold font-num gradient-text">{CREDSCORE}</p>
                <span className="text-sm text-muted-foreground">/ 900</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Prime band · +18 pts this cycle</p>
            </div>

            {/* Segmented meter */}
            <div className="mt-6">
              <div className="flex h-2.5 gap-1 overflow-hidden rounded-full">
                <span className="flex-1 bg-danger/70" />
                <span className="flex-1 bg-warning/70" />
                <span className="flex-1 bg-success/70" />
                <span className="flex-1 bg-primary" />
              </div>
              <div className="mt-1 grid grid-cols-4 text-[10px] uppercase tracking-widest text-muted-foreground">
                <span>Low</span><span>Fair</span><span>Good</span><span>Prime</span>
              </div>
              <div className="relative mt-2 h-2">
                <span
                  className="absolute -mt-1 grid h-4 w-4 -translate-x-1/2 place-items-center rounded-full border-2 border-background bg-primary shadow-glow"
                  style={{ left: `${(CREDSCORE / 900) * 100}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <MiniStat label="Utilization" value="14%" />
              <MiniStat label="On-time %" value="100%" />
              <MiniStat label="Age" value="4.2 yr" />
            </div>
          </Card>
        </div>
      </Section>

      {/* Main analytics */}
      <Section id="analytics" eyebrow="Main analytics" title="Income, expense & cash-flow signals">
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Income vs Expense */}
          <Card className="rounded-2xl border-border/60 bg-card p-4 lg:col-span-2">
            <ChartHeader title="Income vs Expense · Savings" subtitle="Monthly trend · last 12 months" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={INCOME_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-warning)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-warning)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="sav" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="income" stroke="var(--color-primary)" fill="url(#inc)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" stroke="var(--color-warning)" fill="url(#exp)" strokeWidth={2} />
                  <Area type="monotone" dataKey="savings" stroke="var(--color-success)" fill="url(#sav)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Transaction mix donut */}
          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Transaction pattern" subtitle="Channel share this month" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={TXN_MIX} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3}>
                    {TXN_MIX.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
              {TXN_MIX.map((e) => (
                <div key={e.name} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: e.color }} />
                  <span className="text-muted-foreground">{e.name}</span>
                  <span className="ml-auto font-num font-semibold">{e.value}%</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Weekly cash flow */}
          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Cash flow" subtitle="Weekly inflow vs outflow" />
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CASHFLOW} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="inflow" radius={[6, 6, 0, 0]} fill="var(--color-primary)" />
                  <Bar dataKey="outflow" radius={[6, 6, 0, 0]} fill="var(--color-secondary)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Behavior line */}
          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Behavior score" subtitle="9-week momentum" />
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={BEHAVIOR_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} domain={[60, 100]} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-primary)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Monthly health heat strip */}
          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Monthly financial health" subtitle="Heat strip · 12 months" />
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {[62, 65, 70, 68, 74, 78, 76, 82, 84, 86, 88, 90].map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <span
                    className="h-14 w-full rounded-md"
                    style={{ background: `color-mix(in oklab, var(--color-primary) ${v}%, transparent)` }}
                    title={`${v}%`}
                  />
                  <span className="text-[10px] text-muted-foreground">{INCOME_TREND[i]?.m ?? ""}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Section>

      {/* AI Insights */}
      <Section id="insights" eyebrow="AI insights" title="Signals CredTech AI picked up for you"
        action={<Button variant="ghost" size="sm" className="rounded-full">View all <ArrowRight className="ml-1 h-3.5 w-3.5" /></Button>}
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {INSIGHTS.map((ins) => (
            <motion.div key={ins.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <Card className="group flex h-full flex-col rounded-2xl border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-elegant">
                <div className="flex items-start justify-between">
                  <span className={cn(
                    "grid h-9 w-9 place-items-center rounded-xl",
                    ins.priority === "high" ? "bg-primary/10 text-primary" :
                    ins.priority === "medium" ? "bg-warning/15 text-warning" : "bg-success/15 text-success",
                  )}>
                    {ins.priority === "high" ? <Zap className="h-4 w-4" /> :
                     ins.priority === "medium" ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  </span>
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    ins.priority === "high" ? "bg-primary/10 text-primary" :
                    ins.priority === "medium" ? "bg-warning/15 text-warning" : "bg-success/15 text-success",
                  )}>{ins.priority} priority</span>
                </div>
                <p className="mt-3 font-display text-sm font-semibold">{ins.title}</p>
                <p className="mt-1 flex-1 text-xs text-muted-foreground">{ins.desc}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Confidence</span><span className="font-num">{ins.confidence}%</span>
                  </div>
                  <Progress value={ins.confidence} className="mt-1 h-1.5" />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Explainable AI */}
      <Section id="xai" eyebrow="Explainable AI" title="Why did AI generate this score?">
        {score?.llm_summary && (
          <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
            <p className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 text-primary" /> AI Narrative
            </p>
            <p className="mt-1 opacity-90">{score.llm_summary}</p>
          </div>
        )}
        
        {score?.top_reasons && score.top_reasons.length > 0 && (
          <Card className="mb-4 rounded-2xl border-border/60 bg-card p-5">
            <h3 className="font-display font-semibold mb-4">Score Progression (SHAP)</h3>
            <ShapWaterfallChart factors={score.top_reasons} baseScore={650} />
          </Card>
        )}

        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Card className="rounded-2xl border-border/60 bg-card p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-success/15 text-success"><TrendingUp className="h-4 w-4" /></span>
              <h3 className="font-display font-semibold">Positive factors</h3>
              <span className="ml-auto text-[11px] text-muted-foreground">Contribution to score</span>
            </div>
            <div className="mt-4 space-y-3">
              {score?.top_reasons?.filter(r => r.direction === "helping").map((f) => (
                <FactorBar key={f.feature} label={f.message} weight={f.weight} tone="success" />
              )) || <p className="text-sm text-muted-foreground">No data</p>}
            </div>
          </Card>

          <Card className="rounded-2xl border-border/60 bg-card p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-warning/15 text-warning"><AlertTriangle className="h-4 w-4" /></span>
              <h3 className="font-display font-semibold">Negative factors</h3>
              <span className="ml-auto text-[11px] text-muted-foreground">Drag on score</span>
            </div>
            <div className="mt-4 space-y-3">
              {score?.top_reasons?.filter(r => r.direction === "hurting").map((f) => (
                <FactorBar key={f.feature} label={f.message} weight={f.weight} tone="warning" />
              )) || <p className="text-sm text-muted-foreground">No data</p>}
            </div>
            <div className="mt-6 rounded-xl border border-dashed border-border/60 bg-background/40 p-3 text-xs text-muted-foreground">
              <Brain className="mr-1 inline h-3.5 w-3.5 text-primary" />
              CredGuide AI can walk you through every contribution and simulate a fix.
            </div>
          </Card>
        </div>
      </Section>

      {/* Loan Eligibility */}
      <Section id="loans" eyebrow="Loan eligibility" title="Curated for your Financial Identity"
        action={<Button variant="ghost" size="sm" className="rounded-full" asChild><a href="/dashboard/loans">Marketplace <ArrowRight className="ml-1 h-3.5 w-3.5" /></a></Button>}
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {LOANS.map((l) => (
            <Card key={l.id} className="group relative overflow-hidden rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-elegant">
              <div aria-hidden className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl transition group-hover:bg-primary/20" />
              <div className="relative">
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><Landmark className="h-5 w-5" /></span>
                  <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                    {l.approval}% approval
                  </span>
                </div>
                <p className="mt-4 font-display text-base font-semibold">{l.name}</p>
                <p className="text-xs text-muted-foreground">Tenure up to {l.tenure}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <Stat l="Eligibility" v={l.eligibility} />
                  <Stat l="Interest" v={l.roi} />
                  <Stat l="EMI / mo" v={l.emi} />
                </div>

                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="h-8 flex-1 rounded-full text-xs" onClick={() => toast.info("Go to Loans tab to compare offers.")}>Compare</Button>
                  <Button size="sm" className="h-8 flex-1 rounded-full text-xs shadow-glow bg-primary text-primary-foreground" onClick={() => toast.success("Application started! Check your queue.")}>Apply <ArrowUpRight className="ml-1 h-3 w-3" /></Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* Government Schemes */}
      <Section id="schemes" eyebrow="Government schemes" title="Public capital you may qualify for"
        action={<Button variant="ghost" size="sm" className="rounded-full" asChild><a href="/dashboard/schemes">See all <ArrowRight className="ml-1 h-3.5 w-3.5" /></a></Button>}
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {SCHEMES.map((s) => (
            <Card key={s.id} className="rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-elegant">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary/15 text-secondary"><Award className="h-5 w-5" /></span>
                <span className="rounded-full border border-border/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{s.tag}</span>
              </div>
              <p className="mt-3 font-display text-base font-semibold">{s.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.eligibility}</p>
              <p className="mt-3 rounded-xl bg-accent px-3 py-2 text-xs">
                <span className="font-semibold text-foreground">Benefit · </span>{s.benefit}
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="h-8 flex-1 rounded-full text-xs" onClick={() => toast.info("Opening scheme details...")}>Learn more</Button>
                <Button size="sm" className="h-8 flex-1 rounded-full text-xs bg-primary text-primary-foreground" onClick={() => toast.success("Application submitted to government portal.")}>Apply</Button>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      {/* Credit Improvement */}
      <Section id="improve" eyebrow="Credit improvement center" title={recs ? `You are ${Math.round(recs.total_potential_point_gain * 850)} points away from Elite` : "You are 61 points away from Elite"}
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <Card className="rounded-3xl border-border/60 bg-card p-6">
            <div className="flex items-center gap-4">
              <ScoreDial value={credScoreValue} label="Current" tone="primary" />
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
              <ScoreDial value={recs ? credScoreValue + Math.round(recs.total_potential_point_gain * 850) : POTENTIAL_SCORE} label="Potential" tone="success" />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2">
              {["30 days", "60 days", "90 days"].map((t, i) => (
                <div key={t} className="rounded-2xl border border-border/60 bg-background/60 p-3 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">In {t}</p>
                  <p className="font-num text-lg font-bold">+{recs ? Math.round(recs.total_potential_point_gain * 850 * [0.4, 0.7, 1.0][i]) : [24, 42, 61][i]} pts</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="rounded-3xl border-border/60 bg-card p-6">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Recommended actions (LLM Powered)</p>
            {recs?.framing && (
              <p className="mt-2 text-sm text-muted-foreground">{recs.framing}</p>
            )}
            <div className="mt-4 space-y-3">
              {recs?.recommended_actions ? recs.recommended_actions.map((s, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.action}</p>
                    <p className="text-[11px] text-muted-foreground">Why it matters: {s.why_it_matters}</p>
                    <p className="text-[11px] mt-0.5 text-muted-foreground">Estimated impact · <span className="font-num text-foreground">+{Math.round(s.estimated_point_gain * 850)} pts</span></p>
                  </div>
                  <Button size="sm" variant="outline" className="rounded-full text-xs" onClick={() => toast.success("Action initiated. We will remind you in 3 days.")}>Do it</Button>
                </div>
              )) : (
                IMPROVE_SUGGESTIONS.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.label}</p>
                      <p className="text-[11px] text-muted-foreground">Estimated impact · <span className="font-num text-foreground">+{s.impact} pts</span> in {s.timeline}</p>
                    </div>
                    <Button size="sm" variant="outline" className="rounded-full text-xs" onClick={() => toast.success("Action initiated. We will remind you in 3 days.")}>Do it</Button>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </Section>

      {/* Timeline + Notifications */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Section id="timeline" eyebrow="Financial timeline" title="How your identity was built today">
          <Card className="rounded-2xl border-border/60 bg-card p-6">
            <ol className="relative space-y-5 border-l border-border/60 pl-6">
              {TIMELINE.map((t) => (
                <li key={t.id} className="relative">
                  <span className={cn(
                    "absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full border-2 border-background",
                    t.status === "done" ? "bg-success text-white" : "bg-primary text-white shadow-glow",
                  )}>
                    {t.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5 animate-pulse" />}
                  </span>
                  <p className="text-sm font-semibold">{t.title}</p>
                  <p className="text-[11px] text-muted-foreground">{t.when}</p>
                </li>
              ))}
            </ol>
          </Card>
        </Section>

        <Section id="notif" eyebrow="Notification center" title="What needs your attention">
          <Card className="rounded-2xl border-border/60 bg-card p-3">
            <div className="max-h-[420px] divide-y divide-border/60 overflow-y-auto">
              {NOTIFICATIONS.map((n) => (
                <div key={n.id} className="flex items-start gap-3 p-3">
                  <span className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                    n.kind === "loan" ? "bg-primary/10 text-primary" :
                    n.kind === "ai" ? "bg-secondary/15 text-secondary" :
                    n.kind === "security" ? "bg-danger/10 text-danger" :
                    n.kind === "scheme" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                  )}>
                    <Bell className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{n.title}</p>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{n.when}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{n.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Section>
      </div>

      {/* Document Vault */}
      <Section id="vault" eyebrow="Document vault" title="Your verified documents, encrypted"
        action={<Button variant="ghost" size="sm" className="rounded-full" asChild><a href="/dashboard/vault">Open vault <ArrowRight className="ml-1 h-3.5 w-3.5" /></a></Button>}
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {DOCUMENTS.map((d) => (
            <Card key={d.id} className="flex items-center gap-3 rounded-2xl border-border/60 bg-card p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent"><FileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.name}</p>
                <p className="text-[11px] text-muted-foreground">{d.type} · {d.size}</p>
              </div>
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                d.status === "verified" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
              )}>{d.status}</span>
              <div className="ml-1 flex gap-1">
                <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" aria-label="Preview" onClick={() => toast.info("Previewing document...")}><Eye className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" aria-label="Download" onClick={() => toast.success("Document downloaded.")}><Download className="h-3.5 w-3.5" /></Button>
                <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full text-danger hover:text-danger" aria-label="Delete" onClick={() => toast.error("Document removed from vault.")}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </Card>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ============ small helpers ============ */
const tooltipStyle: React.CSSProperties = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--color-foreground)",
};

function ChartHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-2">
      <p className="font-display text-sm font-semibold">{title}</p>
      {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/60 p-3">
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-num text-sm font-semibold">{value}</p>
    </div>
  );
}

function Stat({ l, v }: { l: string; v: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-background/60 p-2 text-center">
      <p className="text-[9px] uppercase tracking-widest text-muted-foreground">{l}</p>
      <p className="mt-0.5 font-num text-xs font-semibold">{v}</p>
    </div>
  );
}

function FactorBar({ label, weight, tone }: { label: string; weight: number; tone: "success" | "warning" }) {
  const color = tone === "success" ? "var(--color-success)" : "var(--color-warning)";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span>{label}</span>
        <span className={cn("font-num font-semibold", tone === "success" ? "text-success" : "text-warning")}>
          {tone === "success" ? "+" : "−"}{weight}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.min(100, weight * 4)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

function ScoreDial({ value, label, tone }: { value: number; label: string; tone: "primary" | "success" }) {
  const pct = (value / 900) * 100;
  const color = tone === "primary" ? "var(--color-primary)" : "var(--color-success)";
  const size = 132, r = 56, c = 2 * Math.PI * r;
  return (
    <div className="flex flex-1 flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--color-muted)" strokeWidth="10" />
          <motion.circle
            cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="10"
            strokeLinecap="round" strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            whileInView={{ strokeDashoffset: c - (c * pct) / 100 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-num text-2xl font-bold">{value}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
