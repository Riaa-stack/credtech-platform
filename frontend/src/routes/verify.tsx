import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  ShieldCheck, Clock, ArrowRight, ArrowLeft, Camera, MapPin, ScanLine, UploadCloud,
  CheckCircle2, Sparkles, FileText, Landmark, Wallet, Zap, Phone, Mail, IdCard,
  Wifi, CircleDot, Radar, Building2, Loader2,
} from "lucide-react";
import { CATEGORY_ITEMS, CATEGORY_LABEL, VERIFY_STEPS, type VerifyStepId } from "@/components/verify/data";
import { VerifyStepper } from "@/components/verify/VerifyStepper";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/verify")({
  head: () => ({ meta: [{ title: "Verify — CredTech™" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: VerifyPage,
});

/* ============ Root Page ============ */
function VerifyPage() {
  const { category = "employee" } = Route.useSearch();
  const [stepId, setStepId] = useState<VerifyStepId>("welcome");
  const [appId, setAppId] = useState<string | null>(null);
  const idx = VERIFY_STEPS.findIndex((s) => s.id === stepId);
  const navigate = useNavigate();
  const submitVerification = useSubmitVerification();

  const next = async () => {
    if (appId && stepId !== "welcome" && stepId !== "progress" && stepId !== "summary") {
      try {
        await submitVerification.mutateAsync({
          application_id: appId,
          method: stepId === "digilocker" ? "digilocker" : 
                  stepId === "geo" ? "geo" :
                  stepId === "face" ? "liveness" :
                  stepId === "identity" ? "uidai" :
                  stepId === "bank" ? "bank_statement" :
                  stepId === "alt-data" ? "utility_bill" :
                  stepId === "ocr" ? "pan_ocr" : "consent",
          payload: { ui_completed: true }
        });
      } catch (err) {
        console.error("Failed to submit verification step", err);
      }
    }
    
    const n = VERIFY_STEPS[idx + 1];
    if (n) setStepId(n.id);
  };
  const prev = () => {
    const p = VERIFY_STEPS[idx - 1];
    if (p) setStepId(p.id);
  };

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Logo />
            <Badge variant="outline" className="hidden gap-1.5 rounded-full border-border/60 md:inline-flex">
              <Sparkles className="h-3 w-3 text-primary" />
              {CATEGORY_LABEL[category] ?? category}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link to="/categories"><ArrowLeft className="mr-1 h-4 w-4" />Exit</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <VerifyStepper current={stepId} onJump={(id) => setStepId(id)} />

        <div className="mt-6">
          <AnimatePresence mode="wait">
            <motion.div key={stepId} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              {stepId === "welcome" && <StepWelcome onStart={(id) => { setAppId(id); next(); }} category={category} />}
              {stepId === "documents" && <StepDocuments category={category} />}
              {stepId === "consent" && <StepConsent appId={appId} />}
              {stepId === "identity" && <StepIdentity appId={appId} />}
              {stepId === "face" && <StepFace appId={appId} />}
              {stepId === "geo" && <StepGeo appId={appId} />}
              {stepId === "digilocker" && <StepDigiLocker appId={appId} />}
              {stepId === "bank" && <StepBank appId={appId} />}
              {stepId === "alt-data" && <StepAltData appId={appId} />}
              {stepId === "ocr" && <StepOCR appId={appId} />}
              {stepId === "progress" && <StepProgress />}
              {stepId === "summary" && <StepSummary onProceed={() => { toast.success("Handing off to AI Analysis"); navigate({ to: "/analysis", search: { category, appId: appId ?? undefined } }); }} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {stepId !== "welcome" && stepId !== "summary" && (
          <div className="mt-6 flex items-center justify-between">
            <Button variant="ghost" onClick={prev} className="rounded-full" disabled={submitVerification.isPending}>
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Button>
            <Button onClick={next} className="rounded-full shadow-glow" disabled={submitVerification.isPending}>
              {submitVerification.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : "Continue"} 
              {!submitVerification.isPending && <ArrowRight className="ml-1 h-4 w-4" />}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

/* ============ Reusables ============ */

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

function StatusBadge({ status }: { status: "pending" | "verified" | "action" | "collected" | "connected" }) {
  const map = {
    pending: "bg-muted text-muted-foreground",
    verified: "bg-success/15 text-success",
    action: "bg-warning/20 text-warning",
    collected: "bg-secondary/15 text-secondary",
    connected: "bg-primary/15 text-primary",
  } as const;
  return <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide", map[status])}>{status}</span>;
}

/* ============ Steps ============ */

import { useCreateApplication } from "@/lib/queries";

function StepWelcome({ onStart, category }: { onStart: (id: string) => void; category: string }) {
  const createApplication = useCreateApplication();

  const handleStart = async () => {
    try {
      const app = await createApplication.mutateAsync({
        borrower_category: category,
        category_config: "standard",
        occupation: "Unknown",
        income_type: "salaried",
        location_type: "urban",
        document_level: "full",
        requested_amount: 500000,
      });
      onStart(app.application_id);
    } catch (err) {
      toast.error("Failed to start application");
    }
  };

  return (
    <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card p-8 shadow-elegant sm:p-12">
      <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
        <ShieldCheck className="h-6 w-6" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Let's verify your <span className="gradient-text">financial identity</span>.</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Our AI adapts verification based on your borrower profile — you only provide what's relevant for a <span className="font-medium text-foreground">{CATEGORY_LABEL[category] ?? category}</span>.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Tile Icon={Clock} label="Estimated time" value="3–5 minutes" />
        <Tile Icon={Sparkles} label="Progress" value="0%" />
        <Tile Icon={ShieldCheck} label="Data policy" value="Consent-first" />
      </div>
      <Button size="lg" onClick={handleStart} disabled={createApplication.isPending} className="mt-8 h-12 rounded-full px-6 shadow-glow">
        {createApplication.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : "Start verification"} 
        {!createApplication.isPending && <ArrowRight className="ml-1 h-4 w-4" />}
      </Button>
    </Card>
  );
}
function Tile({ Icon, label, value }: { Icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
      <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-semibold">{value}</p></div>
    </div>
  );
}

function StepDocuments({ category }: { category: string }) {
  const items = CATEGORY_ITEMS[category] ?? CATEGORY_ITEMS.employee;
  const groups = [
    { key: "primary", label: "Primary — required", tint: "bg-primary/10 text-primary" },
    { key: "alternative", label: "Alternative — strengthens your score", tint: "bg-secondary/15 text-secondary" },
    { key: "optional", label: "Optional", tint: "bg-muted text-muted-foreground" },
  ] as const;

  return (
    <div>
      <SectionHead eyebrow="Dynamic Verification" title={`Documents for a ${CATEGORY_LABEL[category] ?? category}`} sub="Your profile determines exactly what we ask for — nothing more." />
      <div className="space-y-6">
        {groups.map((g) => {
          const list = items.filter((i) => i.priority === g.key);
          if (!list.length) return null;
          return (
            <div key={g.key}>
              <div className="mb-3 flex items-center gap-2">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", g.tint)}>{g.label}</span>
                <span className="text-xs text-muted-foreground">{list.length} items</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((it) => (
                  <Card key={it.id} className="group rounded-2xl border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-elegant">
                    <div className="flex items-start justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><it.Icon className="h-5 w-5" /></span>
                      <StatusBadge status="pending" />
                    </div>
                    <p className="mt-4 font-display text-sm font-semibold">{it.label}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Tap to upload or link via DigiLocker.</p>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StepConsent() {
  const [perms, setPerms] = useState({ bank: true, upi: true, digilocker: true, location: false, camera: false, alt: true });
  const items = [
    { key: "bank", label: "Bank Account Access", desc: "Read-only 12-month statement via Account Aggregator.", Icon: Landmark },
    { key: "upi", label: "UPI Access", desc: "Aggregated UPI cash-flow rhythm — no personal payees stored.", Icon: Wallet },
    { key: "digilocker", label: "DigiLocker", desc: "Pull verified docs like PAN, DL, Vehicle RC, academic records.", Icon: FileText },
    { key: "location", label: "Location", desc: "One-time geo-verification of your address.", Icon: MapPin },
    { key: "camera", label: "Camera", desc: "Face + liveness authentication.", Icon: Camera },
    { key: "alt", label: "Alternative Data", desc: "Utilities, telecom, rentals, commerce behaviour.", Icon: Sparkles },
  ] as const;

  return (
    <div>
      <SectionHead eyebrow="Consent" title="You own your data. We ask before we access anything." sub="Every permission is revocable in one tap. We never access data without your consent." />
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((p) => (
          <Card key={p.key} className="flex items-start gap-4 rounded-2xl border-border/60 bg-card p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><p.Icon className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-sm font-semibold">{p.label}</p>
                <Switch checked={(perms as any)[p.key]} onCheckedChange={(v) => setPerms((s) => ({ ...s, [p.key]: v }))} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{p.desc}</p>
              <div className="mt-3 flex items-center justify-between">
                <StatusBadge status={(perms as any)[p.key] ? "connected" : "pending"} />
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" className="h-7 rounded-full text-xs" onClick={() => setPerms((s) => ({ ...s, [p.key]: false }))}>Deny</Button>
                  <Button size="sm" className="h-7 rounded-full text-xs" onClick={() => setPerms((s) => ({ ...s, [p.key]: true }))}>Allow</Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StepIdentity() {
  const cards = [
    { key: "aadhaar", label: "Aadhaar", Icon: IdCard, status: "verified" as const, meta: "XXXX XXXX 4321" },
    { key: "pan", label: "PAN", Icon: FileText, status: "verified" as const, meta: "ABCDE1234F" },
    { key: "face", label: "Face Verification", Icon: Camera, status: "action" as const, meta: "Awaiting scan" },
    { key: "phone", label: "Phone", Icon: Phone, status: "verified" as const, meta: "+91 98•••••21" },
    { key: "email", label: "Email", Icon: Mail, status: "verified" as const, meta: "you@credtech.in" },
  ];
  return (
    <div>
      <SectionHead eyebrow="Identity" title="Verify who you are." sub="These signals become your identity trust score." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.key} className="rounded-2xl border-border/60 bg-card p-5">
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><c.Icon className="h-5 w-5" /></span>
              <StatusBadge status={c.status} />
            </div>
            <p className="mt-4 font-display text-sm font-semibold">{c.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground font-num">{c.meta}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline" className="h-8 flex-1 rounded-full text-xs">View</Button>
              <Button size="sm" className="h-8 flex-1 rounded-full text-xs">{c.status === "verified" ? "Retry" : "Upload"}</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StepFace() {
  const [scanning, setScanning] = useState(false);
  const [done, setDone] = useState(false);
  const run = async () => { setScanning(true); await new Promise((r) => setTimeout(r, 1800)); setScanning(false); setDone(true); toast.success("Face verified — liveness passed"); };
  return (
    <div>
      <SectionHead eyebrow="Face Authentication" title="Look into the camera to complete liveness." sub="We match your face with your Aadhaar photo. Nothing leaves your device unencrypted." />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card p-6">
          <div className="relative mx-auto aspect-square w-full max-w-md rounded-2xl bg-gradient-to-b from-muted to-background">
            {/* face outline */}
            <div className="absolute inset-0 grid place-items-center">
              <div className="relative h-56 w-44 rounded-[45%] border-2 border-dashed border-primary/60">
                <span className="absolute -inset-2 rounded-[45%] border border-primary/30 animate-pulse" />
              </div>
            </div>
            {scanning && (
              <motion.div initial={{ y: "0%" }} animate={{ y: "100%" }} transition={{ duration: 1.8, ease: "linear" }} className="absolute inset-x-6 top-6 h-1 rounded-full bg-primary/70 shadow-glow" />
            )}
            {done && (
              <div className="absolute inset-x-6 top-6 flex items-center gap-2 rounded-full bg-success/15 px-3 py-1.5 text-xs font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" /> Liveness passed
              </div>
            )}
          </div>
          <Button onClick={run} disabled={scanning} className="mt-5 w-full rounded-full">
            {scanning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Scanning…</> : done ? "Re-run scan" : "Start face scan"}
          </Button>
        </Card>
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Verification score</p>
          <p className="mt-2 font-display text-5xl font-bold gradient-text font-num">{done ? 98 : scanning ? 42 : 0}</p>
          <p className="text-sm text-muted-foreground">Confidence · match with Aadhaar photo</p>

          <div className="mt-5 space-y-3">
            {[
              { l: "Face match", v: done ? "Matched" : "—", ok: done },
              { l: "Liveness", v: done ? "Passed" : "—", ok: done },
              { l: "Screen replay attack", v: done ? "Not detected" : "—", ok: done },
              { l: "Deepfake likelihood", v: done ? "0.4%" : "—", ok: done },
            ].map((r) => (
              <div key={r.l} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-sm">
                <span>{r.l}</span>
                <span className={cn("font-num text-xs font-semibold", r.ok ? "text-success" : "text-muted-foreground")}>{r.v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StepGeo() {
  const [verified, setVerified] = useState(false);
  return (
    <div>
      <SectionHead eyebrow="Geo Verification" title="Confirm your address." sub="A one-time location signal — helps match your identity and detect fraud." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card p-2">
          <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-background to-secondary/10">
            <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 400" fill="none">
              {Array.from({ length: 20 }).map((_, i) => (
                <line key={"h" + i} x1="0" y1={i * 20} x2="400" y2={i * 20} stroke="currentColor" strokeOpacity="0.08" />
              ))}
              {Array.from({ length: 20 }).map((_, i) => (
                <line key={"v" + i} x1={i * 20} y1="0" x2={i * 20} y2="400" stroke="currentColor" strokeOpacity="0.08" />
              ))}
              <circle cx="200" cy="200" r="70" fill="var(--color-primary)" fillOpacity="0.12" />
              <circle cx="200" cy="200" r="40" fill="var(--color-primary)" fillOpacity="0.24" />
            </svg>
            <motion.span animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 2, repeat: Infinity }} className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30" />
            <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary text-white shadow-glow">
              <MapPin className="h-5 w-5" />
            </span>
          </div>
        </Card>
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Current location</p>
          <p className="mt-2 font-display text-xl font-semibold">MG Road, Bengaluru</p>
          <p className="text-sm text-muted-foreground">Karnataka, India — 560001</p>
          <div className="mt-5 space-y-3 text-sm">
            <Row Icon={Radar} l="Accuracy" v="±8 m" />
            <Row Icon={Wifi} l="Source" v="GPS + Wi-Fi" />
            <Row Icon={CircleDot} l="Timestamp" v="Just now" />
          </div>
          <Button onClick={() => { setVerified(true); toast.success("Location verified"); }} className="mt-6 w-full rounded-full">
            {verified ? <><CheckCircle2 className="mr-2 h-4 w-4" /> Verified</> : "Verify location"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
function Row({ Icon, l, v }: any) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2">
      <span className="inline-flex items-center gap-2"><Icon className="h-4 w-4 text-muted-foreground" /> {l}</span>
      <span className="font-num text-xs font-semibold">{v}</span>
    </div>
  );
}

function StepDigiLocker() {
  const [connected, setConnected] = useState(false);
  return (
    <div>
      <SectionHead eyebrow="DigiLocker" title="Connect once. Verified documents forever." sub="Pull government-verified documents directly into CredTech." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="rounded-3xl border-border/60 bg-card p-8 text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-glow">
            <FileText className="h-10 w-10" />
          </div>
          <h3 className="mt-6 font-display text-xl font-semibold">Government of India · DigiLocker</h3>
          <p className="mt-1 text-sm text-muted-foreground">Trusted digital wallet used by 250M+ Indians.</p>
          <Button onClick={() => { setConnected(true); toast.success("DigiLocker connected"); }} className="mt-6 rounded-full">
            {connected ? <><CheckCircle2 className="mr-2 h-4 w-4" /> Connected</> : "Connect DigiLocker"}
          </Button>
        </Card>
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Supported documents</p>
          <ul className="mt-4 divide-y divide-border/60">
            {["Academic Records", "PAN", "Driving License", "Vehicle RC", "10th / 12th Marksheet", "Voter ID"].map((d) => (
              <li key={d} className="flex items-center justify-between py-3 text-sm">
                <span>{d}</span>
                <StatusBadge status={connected ? "verified" : "pending"} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function StepBank() {
  const [connected, setConnected] = useState(false);
  return (
    <div>
      <SectionHead eyebrow="Bank Verification" title="Link your primary account." sub="We read cash-flow patterns via the Account Aggregator framework — never your credentials." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <div className="space-y-4">
            <div><Label>Account number</Label><Input className="mt-1.5 rounded-xl font-num" placeholder="XXXXXXXX1234" /></div>
            <div><Label>IFSC</Label><Input className="mt-1.5 rounded-xl font-num" placeholder="HDFC0000123" /></div>
            <div><Label>UPI ID</Label><Input className="mt-1.5 rounded-xl" placeholder="you@okhdfc" /></div>
          </div>
          <Button onClick={() => { setConnected(true); toast.success("Account linked via AA"); }} className="mt-6 w-full rounded-full shadow-glow">
            {connected ? <><CheckCircle2 className="mr-2 h-4 w-4" /> Linked via Account Aggregator</> : "Link via Account Aggregator"}
          </Button>
        </Card>
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></span>
            <div>
              <p className="font-display text-sm font-semibold">Sunrise Bank · Savings</p>
              <p className="text-xs text-muted-foreground font-num">••••1234 · Primary</p>
            </div>
            <span className="ml-auto"><StatusBadge status={connected ? "connected" : "pending"} /></span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { l: "Inflows (12m)", v: "₹4.8L" },
              { l: "Outflows (12m)", v: "₹3.9L" },
              { l: "Avg balance", v: "₹22k" },
            ].map((x) => (
              <div key={x.l} className="rounded-xl bg-accent/60 p-3 text-center">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{x.l}</p>
                <p className="mt-1 font-num text-sm font-semibold">{x.v}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StepAltData() {
  const items = [
    { l: "Utility Bills", v: "12 on-time", Icon: Zap, tone: "success" },
    { l: "Mobile Recharge", v: "Regular", Icon: Phone, tone: "success" },
    { l: "UPI Behaviour", v: "Steady", Icon: Wallet, tone: "primary" },
    { l: "Rental Payments", v: "24 months", Icon: Building2, tone: "success" },
    { l: "GST", v: "Filed", Icon: FileText, tone: "primary" },
    { l: "Invoices", v: "48 uploaded", Icon: FileText, tone: "secondary" },
    { l: "Digital Payments", v: "High volume", Icon: Wallet, tone: "primary" },
    { l: "Business Txns", v: "Consistent", Icon: Landmark, tone: "primary" },
    { l: "Weekly Income", v: "₹9,200", Icon: Sparkles, tone: "secondary" },
    { l: "Monthly Savings", v: "₹6,500", Icon: Sparkles, tone: "success" },
  ] as const;
  return (
    <div>
      <SectionHead eyebrow="Alternative Data" title="Signals traditional bureaus miss." sub="These are what make credit fair for the credit-invisible." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <Card key={it.l} className="rounded-2xl border-border/60 bg-card p-5">
            <div className="flex items-center gap-3">
              <span className={cn("grid h-10 w-10 place-items-center rounded-xl",
                it.tone === "success" ? "bg-success/15 text-success" : it.tone === "primary" ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary")}>
                <it.Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{it.l}</p>
                <p className="font-num text-sm font-semibold">{it.v}</p>
              </div>
              <span className="ml-auto"><StatusBadge status="collected" /></span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function StepOCR() {
  const [files, setFiles] = useState<{ name: string; progress: number; conf: number }[]>([]);
  const onDrop = (name: string) => {
    setFiles((f) => [...f, { name, progress: 0, conf: 0 }]);
    let p = 0;
    const t = setInterval(() => {
      p += 12;
      setFiles((prev) => prev.map((x) => x.name === name ? { ...x, progress: Math.min(100, p), conf: Math.min(96, p) } : x));
      if (p >= 100) clearInterval(t);
    }, 120);
  };
  return (
    <div>
      <SectionHead eyebrow="OCR Upload" title="Drop a document. Our AI extracts the rest." sub="Confidence scores help you and our reviewers trust every extracted field." />
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Card
          className="rounded-3xl border-dashed border-border/70 bg-card p-8 text-center transition hover:border-primary/50 hover:bg-primary/5"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); Array.from(e.dataTransfer.files).forEach((f) => onDrop(f.name)); }}
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
            <UploadCloud className="h-7 w-7" />
          </div>
          <p className="mt-4 font-display text-lg font-semibold">Drag & drop your documents</p>
          <p className="mt-1 text-sm text-muted-foreground">PDF, JPG or PNG · up to 10MB each</p>
          <label className="mt-5 inline-flex cursor-pointer items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow">
            Choose files
            <input type="file" multiple className="hidden" onChange={(e) => Array.from(e.target.files ?? []).forEach((f) => onDrop(f.name))} />
          </label>
          {files.length === 0 && <button onClick={() => onDrop("Aadhaar-Card.pdf")} className="mt-3 block w-full text-xs text-muted-foreground hover:underline">Or try with a sample document</button>}
        </Card>
        <Card className="rounded-3xl border-border/60 bg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Extraction queue</p>
          {files.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">No files yet. Uploads appear here with AI-extracted fields and confidence.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {files.map((f) => (
                <li key={f.name} className="rounded-2xl border border-border/60 bg-background/60 p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-muted-foreground" /> <span className="truncate">{f.name}</span></span>
                    <span className={cn("font-num text-xs", f.progress === 100 ? "text-success" : "text-muted-foreground")}>{f.progress === 100 ? "Done" : `${f.progress}%`}</span>
                  </div>
                  <Progress value={f.progress} className="mt-2 h-1.5" />
                  {f.progress === 100 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <ExtractField label="Name" value="Priya N." />
                      <ExtractField label="DOB" value="1996-04-12" />
                      <ExtractField label="Confidence" value={`${f.conf}%`} tone="success" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
function ExtractField({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className={cn("rounded-lg bg-accent/60 p-2 text-center", tone === "success" && "bg-success/15")}>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 font-num text-xs font-semibold", tone === "success" && "text-success")}>{value}</p>
    </div>
  );
}

function StepProgress() {
  const rows = useMemo(() => [
    { label: "Identity", value: 100 },
    { label: "Documents", value: 82 },
    { label: "Alternative Data", value: 74 },
    { label: "Face", value: 100 },
    { label: "Geo", value: 100 },
    { label: "Consent", value: 100 },
  ], []);
  const total = Math.round(rows.reduce((s, r) => s + r.value, 0) / rows.length);
  return (
    <div>
      <SectionHead eyebrow="Verification Progress" title="You're almost there." />
      <Card className="rounded-3xl border-border/60 bg-card p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative grid h-32 w-32 place-items-center">
            <svg viewBox="0 0 100 100" className="h-32 w-32 -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-muted)" strokeWidth="10" />
              <motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-primary)" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 42}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - total / 100) }}
                transition={{ duration: 1 }}
              />
            </svg>
            <div className="absolute text-center">
              <p className="font-num text-3xl font-bold">{total}%</p>
              <p className="text-[10px] uppercase text-muted-foreground">Complete</p>
            </div>
          </div>
          <div className="flex-1 space-y-3">
            {rows.map((r) => (
              <div key={r.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span>{r.label}</span>
                  <span className="font-num font-medium text-muted-foreground">{r.value}%</span>
                </div>
                <Progress value={r.value} className="h-2" />
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

function StepSummary({ onProceed }: { onProceed: () => void }) {
  const cards = [
    { l: "Identity", v: "Verified", Icon: IdCard, tone: "success" },
    { l: "Face", v: "Verified", Icon: Camera, tone: "success" },
    { l: "Geo", v: "Verified", Icon: MapPin, tone: "success" },
    { l: "Alternative Data", v: "Collected", Icon: ScanLine, tone: "secondary" },
    { l: "Bank", v: "Connected", Icon: Landmark, tone: "primary" },
    { l: "Risk", v: "Low", Icon: ShieldCheck, tone: "success" },
  ] as const;
  return (
    <div>
      <SectionHead eyebrow="Summary" title="Verification complete." sub="Here's what we've gathered — with your consent — for AI analysis." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.l} className="rounded-2xl border-border/60 bg-card p-5">
            <div className="flex items-center gap-3">
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl",
                c.tone === "success" ? "bg-success/15 text-success" : c.tone === "primary" ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary")}>
                <c.Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{c.l}</p>
                <p className="font-display text-base font-semibold">{c.v}</p>
              </div>
              <CheckCircle2 className="ml-auto h-5 w-5 text-success" />
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 relative overflow-hidden rounded-3xl border-border/60 bg-primary text-primary-foreground p-8 text-white shadow-elegant">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-2xl font-bold">Ready for AI analysis</h3>
            <p className="mt-1 text-white/80">Next, our explainable models will compute your CredScore™.</p>
          </div>
          <Button size="lg" variant="secondary" onClick={onProceed} className="h-12 rounded-full bg-white text-primary hover:bg-white/90">
            Continue to AI Analysis <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
