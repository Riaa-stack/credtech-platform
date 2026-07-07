import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  Clock, ClipboardCheck, CheckCircle2, XCircle, ShieldAlert, Gauge, IndianRupee, ArrowRight, Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard, SectionTitle } from "@/components/bank/shared";
import {
  LOAN_PIPELINE, APPS_BY_CATEGORY, RISK_DISTRIBUTION, DAILY_REVIEWS,
} from "@/lib/bank-data";
import { useOfficerReportsKpis, useOfficerReportsTrend } from "@/lib/queries";

export const Route = createFileRoute("/officer/")({
  component: OfficerDashboard,
});

const tooltipStyle = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--color-foreground)",
};

const ICONS = { pending: Clock, today: ClipboardCheck, approved: CheckCircle2, rejected: XCircle, risk: ShieldAlert, avg: Gauge, total: IndianRupee } as const;

function ChartHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-2">
      <p className="font-display text-sm font-semibold">{title}</p>
      <p className="text-[11px] text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function OfficerDashboard() {
  const { data: kpis, isLoading } = useOfficerReportsKpis() as any;
  const { data: trendData } = useOfficerReportsTrend(30) as any;

  const kpiData = kpis ? [
    { key: "pending", label: "Queue Pending", value: kpis.total_decisions ?? "0", trend: "+2", accent: "warning" as const },
    { key: "approved", label: "Total Approved", value: kpis.approved ?? "0", trend: "+12%", accent: "success" as const },
    { key: "rejected", label: "Total Rejected", value: kpis.rejected ?? "0", trend: "-3%", accent: "danger" as const },
    { key: "avg", label: "Approval Rate", value: `${kpis.approval_rate_pct ?? 0}%`, trend: "+1.2%", accent: "primary" as const },
  ] : [];

  return (
    <div className="space-y-10 pb-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Officer overview</p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Credit review dashboard</h1>
        </div>
        <Button asChild className="rounded-full shadow-glow">
          <Link to="/officer/queue">Open queue <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
        </Button>
      </motion.div>

      <section>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            <div className="col-span-4 flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : (
            kpiData.map((k, i) => (
              <StatCard key={k.key} label={k.label} value={k.value} trend={k.trend} Icon={ICONS[k.key as keyof typeof ICONS]} accent={k.accent} i={i} />
            ))
          )}
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Analytics" title="Pipeline & distribution" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="rounded-2xl border-border/60 bg-card p-4 lg:col-span-2">
            <ChartHeader title="Loan Pipeline" subtitle="Submitted · reviewed · approved (7 days)" />
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={LOAN_PIPELINE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="p1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient>
                    <linearGradient id="p2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-secondary)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--color-secondary)" stopOpacity={0} /></linearGradient>
                    <linearGradient id="p3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} /></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="submitted" stroke="var(--color-primary)" fill="url(#p1)" strokeWidth={2} />
                  <Area type="monotone" dataKey="reviewed" stroke="var(--color-secondary)" fill="url(#p2)" strokeWidth={2} />
                  <Area type="monotone" dataKey="approved" stroke="var(--color-success)" fill="url(#p3)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Applications by Category" subtitle="Share this month" />
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={APPS_BY_CATEGORY} dataKey="value" innerRadius={45} outerRadius={72} paddingAngle={3}>
                    {APPS_BY_CATEGORY.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
              {APPS_BY_CATEGORY.map((e) => (
                <div key={e.name} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: e.color }} />
                  <span className="text-muted-foreground">{e.name}</span>
                  <span className="ml-auto font-num font-semibold">{e.value}%</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="rounded-2xl border-border/60 bg-card p-4">
            <ChartHeader title="Risk Distribution" subtitle="Portfolio risk mix" />
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={RISK_DISTRIBUTION} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {RISK_DISTRIBUTION.map((e) => <Cell key={e.name} fill={e.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="rounded-2xl border-border/60 bg-card p-4 lg:col-span-2">
            <ChartHeader title="Daily Reviews" subtitle="Reviews completed · 30 days" />
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData || DAILY_REVIEWS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="approved" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-primary)" }} />
                  <Line type="monotone" dataKey="rejected" stroke="var(--color-danger)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-danger)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
