import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Clock, MessageSquare, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BankTopbar } from "@/components/bank/shared";
import { STATUS_STEPS, OFFICER_COMMENTS } from "@/lib/bank-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/loan-status")({
  head: () => ({
    meta: [
      { title: "Loan Status — CredTech™" },
      { name: "description", content: "Track your loan application through AI verification, officer review and disbursement." },
    ],
  }),
  component: LoanStatusPage,
});

function LoanStatusPage() {
  const done = STATUS_STEPS.filter((s) => s.status === "done").length;
  const pct = Math.round((done / STATUS_STEPS.length) * 100);

  return (
    <div className="min-h-dvh bg-background">
      <BankTopbar badge="Loan Status" />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Application APP-90421</p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Loan Status Tracker</h1>
            <p className="mt-1 text-sm text-muted-foreground">Education Loan · ₹3,00,000 · Bengaluru – MG Road</p>
          </div>
          <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/20">{pct}% complete</Badge>
        </motion.div>

        <Card className="rounded-3xl border-border/60 bg-card p-6 shadow-elegant">
          <div className="relative">
            {/* vertical line */}
            <span aria-hidden className="absolute left-[18px] top-2 bottom-2 w-px bg-border" />
            <span
              aria-hidden
              className="absolute left-[18px] top-2 w-px bg-primary text-primary-foreground"
              style={{ height: `calc(${(done - 0.5) / STATUS_STEPS.length * 100}% )` }}
            />
            <ul className="space-y-6">
              {STATUS_STEPS.map((s, i) => {
                const isDone = s.status === "done";
                const isActive = s.status === "active";
                return (
                  <motion.li
                    key={s.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.12 }}
                    className="relative flex items-start gap-4 pl-1"
                  >
                    <span
                      className={cn(
                        "relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-background",
                        isDone ? "bg-success text-success-foreground" : isActive ? "bg-primary text-primary-foreground shadow-glow" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {isDone ? <CheckCircle2 className="h-4 w-4" /> : isActive ? (
                        <motion.span animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                          <Loader2 className="h-4 w-4" />
                        </motion.span>
                      ) : <Clock className="h-4 w-4" />}
                    </span>
                    <div className={cn("flex-1 rounded-2xl border p-3 transition", isActive ? "border-primary/40 bg-primary/5 shadow-glow" : "border-border/60 bg-background/40")}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-sm font-semibold">{s.title}</p>
                        <span className="text-[11px] text-muted-foreground">{s.when}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{s.note}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </Card>

        {/* Officer comments */}
        <section className="mt-8">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
            <MessageSquare className="h-4 w-4 text-primary" /> Officer Comments
          </h2>
          <div className="space-y-3">
            {OFFICER_COMMENTS.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <Card className="rounded-2xl border-border/60 bg-card p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground text-[11px] font-bold text-white">
                        {c.author.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{c.author}</p>
                        <p className="text-[11px] text-muted-foreground">{c.role}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{c.when}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="mt-8 flex items-center justify-between border-t border-border/60 pt-6">
          <Link to="/dashboard" className="text-sm text-muted-foreground transition hover:text-foreground">← Back to dashboard</Link>
          <Button variant="outline" className="rounded-full"><Download className="mr-1.5 h-4 w-4" /> Download Summary</Button>
        </div>
      </main>
    </div>
  );
}
