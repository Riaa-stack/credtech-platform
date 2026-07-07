import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CheckCircle2, Download, ArrowRight, Clock, Hash, Copy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BankTopbar } from "@/components/bank/shared";

export const Route = createFileRoute("/apply-success")({
  head: () => ({ meta: [{ title: "Application Submitted — CredTech™" }] }),
  component: SuccessPage,
});

const APPLICATION_ID = "APP-90421";
const REFERENCE = "CRDT-2026-8841-KA";

function SuccessPage() {
  return (
    <div className="min-h-dvh bg-background">
      <BankTopbar badge="Application Submitted" />
      <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="grid h-24 w-24 place-items-center rounded-full bg-success/15 text-success shadow-glow"
        >
          <CheckCircle2 className="h-12 w-12" />
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-6 font-display text-3xl font-bold sm:text-4xl">
          Application <span className="gradient-text">Submitted</span>
        </motion.h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your loan application has been received and queued for AI verification and officer review.
        </p>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-8 w-full">
          <Card className="rounded-3xl border-border/60 bg-card p-6 text-left shadow-elegant">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow icon={Hash} label="Application ID" value={APPLICATION_ID} copyable />
              <InfoRow icon={Hash} label="Reference Number" value={REFERENCE} copyable />
              <InfoRow icon={Clock} label="Expected Review Time" value="24 – 48 hours" />
              <InfoRow icon={CheckCircle2} label="Status" value="Under AI Verification" />
            </div>
          </Card>
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button variant="outline" className="rounded-full" onClick={() => toast.success("Receipt downloaded.")}>
            <Download className="mr-1.5 h-4 w-4" /> Download Receipt
          </Button>
          <Button asChild className="rounded-full shadow-glow">
            <Link to="/loan-status">Go To Loan Status <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
          </Button>
        </div>

        <Link to="/dashboard" className="mt-6 text-sm text-muted-foreground transition hover:text-foreground">
          Return to dashboard
        </Link>
      </main>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, copyable }: { icon: any; label: string; value: string; copyable?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="font-num text-sm font-semibold">{value}</p>
      </div>
      {copyable && (
        <button
          type="button"
          onClick={() => { navigator.clipboard?.writeText(value); toast.success("Copied"); }}
          className="text-muted-foreground transition hover:text-foreground"
          aria-label={`Copy ${label}`}
        >
          <Copy className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
