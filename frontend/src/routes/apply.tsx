import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ShieldCheck, Sparkles, ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { BankTopbar } from "@/components/bank/shared";
import {
  LOAN_PURPOSES, OCCUPATIONS, BRANCHES, TENURES, ELIGIBILITY, inr,
} from "@/lib/bank-data";

export const Route = createFileRoute("/apply")({
  head: () => ({
    meta: [
      { title: "Loan Application — CredTech™" },
      { name: "description", content: "Complete your loan application with a live AI eligibility summary." },
    ],
  }),
  component: ApplyPage,
});

function Field({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">
        {label} {optional && <span className="text-muted-foreground/60">(optional)</span>}
      </Label>
      {children}
    </div>
  );
}

function ApplyPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    purpose: ELIGIBILITY.recommendedLoan,
    amount: "300000",
    tenure: "36 months",
    occupation: "Self-employed",
    income: "62000",
    expense: "34000",
    existing: "0",
    collateral: "",
    branch: BRANCHES[0],
  });
  const [declared, setDeclared] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const amount = Number(form.amount) || 0;
  const income = Number(form.income) || 0;
  const expense = Number(form.expense) || 0;
  const disposable = Math.max(0, income - expense);
  const foir = income ? Math.min(100, Math.round(((expense + amount / 36) / income) * 100)) : 0;
  const fit = Math.max(20, Math.min(98, Math.round(ELIGIBILITY.approvalProbability - Math.max(0, foir - 50) - Math.max(0, (amount - ELIGIBILITY.eligibleAmount) / 20000))));

  const summary = useMemo(() => ([
    { l: "Requested amount", v: inr(amount) },
    { l: "Eligible ceiling", v: inr(ELIGIBILITY.eligibleAmount) },
    { l: "Monthly disposable", v: inr(disposable) },
    { l: "Est. FOIR", v: `${foir}%` },
    { l: "Interest range", v: ELIGIBILITY.interestRange },
  ]), [amount, disposable, foir]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (amount <= 0) return toast.error("Enter a valid loan amount.");
    if (!declared) return toast.error("Please accept the declaration to submit.");
    toast.success("Application submitted successfully.");
    navigate({ to: "/apply-success" });
  }

  return (
    <div className="min-h-dvh bg-background">
      <BankTopbar badge="Loan Application" />
      <main className="mx-auto max-w-[1200px] px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Step 2 of 3</p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Loan Application</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Fill in your details — the AI eligibility summary updates live as you type.
          </p>
        </motion.div>

        <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Form */}
          <Card className="rounded-3xl border-border/60 bg-card p-6 shadow-elegant">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Loan Purpose">
                <Select value={form.purpose} onValueChange={set("purpose")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{LOAN_PURPOSES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Loan Amount (₹)">
                <Input type="number" min={0} value={form.amount} onChange={(e) => set("amount")(e.target.value)} />
              </Field>
              <Field label="Loan Tenure">
                <Select value={form.tenure} onValueChange={set("tenure")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TENURES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Occupation">
                <Select value={form.occupation} onValueChange={set("occupation")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{OCCUPATIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Monthly Income (₹)">
                <Input type="number" min={0} value={form.income} onChange={(e) => set("income")(e.target.value)} />
              </Field>
              <Field label="Monthly Expense (₹)">
                <Input type="number" min={0} value={form.expense} onChange={(e) => set("expense")(e.target.value)} />
              </Field>
              <Field label="Existing Loan / EMI (₹)">
                <Input type="number" min={0} value={form.existing} onChange={(e) => set("existing")(e.target.value)} />
              </Field>
              <Field label="Collateral" optional>
                <Input placeholder="e.g. Property, FD, none" value={form.collateral} onChange={(e) => set("collateral")(e.target.value)} />
              </Field>
              <Field label="Branch Preference">
                <Select value={form.branch} onValueChange={set("branch")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{BRANCHES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            </div>

            <label className="mt-6 flex items-start gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
              <Checkbox checked={declared} onCheckedChange={(v) => setDeclared(!!v)} className="mt-0.5" />
              <span className="text-xs text-muted-foreground">
                I declare that the information provided is accurate and consent to CredTech verifying my
                identity, documents and financial data for this loan application.
              </span>
            </label>

            <div className="mt-6 flex items-center justify-between">
              <Link to="/eligibility" className="text-sm text-muted-foreground transition hover:text-foreground">← Back to eligibility</Link>
              <Button type="submit" className="rounded-full shadow-glow">
                Submit Application <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </Card>

          {/* AI summary */}
          <div className="space-y-4">
            <Card className="sticky top-20 rounded-3xl border-border/60 bg-card p-5">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="h-4 w-4" /></span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">AI Eligibility Summary</p>
                  <p className="text-xs text-muted-foreground">Live estimate</p>
                </div>
              </div>

              <div className="mt-5 text-center">
                <p className="font-display text-4xl font-bold font-num gradient-text">{fit}%</p>
                <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Estimated approval fit</p>
                <Progress value={fit} className="mt-3 h-2" />
              </div>

              <dl className="mt-5 space-y-2.5">
                {summary.map((s) => (
                  <div key={s.l} className="flex items-center justify-between text-sm">
                    <dt className="text-muted-foreground">{s.l}</dt>
                    <dd className="font-num font-semibold">{s.v}</dd>
                  </div>
                ))}
              </dl>

              {amount > ELIGIBILITY.eligibleAmount ? (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-warning/10 p-3 text-xs text-warning">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Requested amount exceeds your eligible ceiling — approval may require collateral.
                </p>
              ) : (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-success/10 p-3 text-xs text-success">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Within eligible ceiling — strong approval likelihood.
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                <ShieldCheck className="h-4 w-4 text-success" />
                <span className="text-xs text-muted-foreground">Identity verified · Fraud risk {ELIGIBILITY.fraudRisk}</span>
              </div>
            </Card>
          </div>
        </form>
      </main>
    </div>
  );
}
