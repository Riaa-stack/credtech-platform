import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLatestScore, useImproveProjection } from "@/lib/queries";
import { Route as DashboardRoute } from "./dashboard";
import { CREDSCORE } from "@/components/dashboard/data";

export const Route = createFileRoute("/dashboard/improve")({
  head: () => ({ meta: [{ title: "Credit Improvement Center — CredTech™" }] }),
  component: ImprovePage,
});

function ImprovePage() {
  const { appId } = DashboardRoute.useSearch();
  const { data: score, isLoading: scoreLoading } = useLatestScore(appId);
  const { data: proj, isLoading: projLoading } = useImproveProjection(appId) as any;

  const currentScore = score?.confidence ? Math.round(score.confidence * 850) : CREDSCORE;
  const potentialScore = currentScore + (proj?.total_potential_point_gain ?? 61);
  
  const suggestions = proj?.recommended_actions ?? [
    { label: "Connect active GSTIN", impact: 42, timeline: "Instant" },
    { label: "Link primary current account", impact: 28, timeline: "Instant" },
    { label: "Clear overdue utility bill", impact: 15, timeline: "2 weeks" },
  ];

  return (
    <div className="space-y-6 pb-16">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Credit Improvement Center</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Never a rejection. Always a roadmap.</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Personalised actions modelled against your cash-flow, savings and identity signals.</p>
      </div>

      <Card className="rounded-3xl border-border/60 bg-card p-6">
        <div className="grid gap-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Current score</p>
            <p className="mt-1 font-display text-5xl font-bold font-num gradient-text">{scoreLoading ? "..." : currentScore}</p>
          </div>
          <ArrowRight className="hidden h-6 w-6 text-muted-foreground sm:block" />
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Potential</p>
            <p className="mt-1 font-display text-5xl font-bold font-num text-success">{projLoading ? "..." : potentialScore}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {suggestions.map((s: any, i: number) => (
          <motion.div key={s.action || s.label} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            <Card className="flex items-center gap-4 rounded-2xl border-border/60 bg-card p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{s.action || s.label}</p>
                <p className="text-[11px] text-muted-foreground">Estimated <span className="font-num text-foreground">+{s.estimated_point_gain || s.impact} pts</span> in {s.timeline ?? "30 days"}</p>
              </div>
              <Button size="sm" className="rounded-full">Start now</Button>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
