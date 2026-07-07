import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { StatCard, SectionTitle } from "@/components/bank/shared";
import { REPORT_KPIS, REPORT_TREND, OFFICER_PERFORMANCE } from "@/lib/bank-data";
import { toast } from "sonner";

export const Route = createFileRoute("/officer/reports")({
  component: ReportsPage,
});

const tooltipStyle = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--color-foreground)",
};

const RANGES = ["Daily", "Weekly", "Monthly"] as const;

function ReportsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("Monthly");
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle eyebrow="Reports" title="Lending analytics" />
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-border/60 bg-card/60 p-1">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${range === r ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground"}`}
              >{r}</button>
            ))}
          </div>
          <Button variant="outline" className="rounded-full" onClick={() => toast.success("Report exported.")}><Download className="mr-1.5 h-4 w-4" /> Export</Button>
        </div>
      </div>

      <section>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {REPORT_KPIS.map((k, i) => (
            <StatCard key={k.label} label={k.label} value={k.value} trend={k.trend} accent={k.accent} i={i} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl border-border/60 bg-card p-4">
          <p className="font-display text-sm font-semibold">Approved vs Rejected</p>
          <p className="mb-2 text-[11px] text-muted-foreground">{range} trend</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REPORT_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="approved" radius={[6, 6, 0, 0]} fill="var(--color-success)" />
                <Bar dataKey="rejected" radius={[6, 6, 0, 0]} fill="var(--color-danger)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="rounded-2xl border-border/60 bg-card p-4">
          <p className="font-display text-sm font-semibold">Loan Amount Disbursed</p>
          <p className="mb-2 text-[11px] text-muted-foreground">₹ lakhs · {range}</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={REPORT_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="amount" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--color-primary)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      <section>
        <SectionTitle eyebrow="Team" title="Officer performance" />
        <Card className="overflow-x-auto rounded-2xl border-border/60 bg-card p-2">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Officer</TableHead>
                <TableHead>Reviews</TableHead>
                <TableHead>Approval Rate</TableHead>
                <TableHead>Avg. Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OFFICER_PERFORMANCE.map((o) => (
                <TableRow key={o.name} className="border-b border-border/60 last:border-0">
                  <TableCell className="font-medium">{o.name}</TableCell>
                  <TableCell className="font-num">{o.reviews}</TableCell>
                  <TableCell><Badge className="rounded-full bg-success/15 text-success">{o.approvalRate}%</Badge></TableCell>
                  <TableCell className="font-num text-muted-foreground">{o.avgTime}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </section>
    </div>
  );
}
