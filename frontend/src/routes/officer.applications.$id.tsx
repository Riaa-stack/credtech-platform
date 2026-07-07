import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft, FileText, ScanText, ShieldCheck, ShieldAlert, Fingerprint, Brain,
  Layers, CheckCircle2, XCircle, FileQuestion, ArrowUpCircle, UserCheck, Video,
  ArrowUpRight, ArrowDownRight, Clock, MessageSquarePlus, Loader2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import { riskClass } from "@/components/bank/shared";
import { APPLICATIONS, APPLICANT_DETAIL, inr } from "@/lib/bank-data";
import { cn } from "@/lib/utils";
import { useOfficerApplication, useOfficerMemo, useDecideApplication } from "@/lib/queries";

export const Route = createFileRoute("/officer/applications/$id")({
  component: ApplicantDetail,
});

function Panel({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <Card className="rounded-2xl border-border/60 bg-card p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
        <h3 className="font-display text-sm font-semibold">{title}</h3>
      </div>
      {children}
    </Card>
  );
}

function ApplicantDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: appData, isLoading } = useOfficerApplication(id) as any;
  const { data: memoData } = useOfficerMemo(appData?.application_id || id);
  const decideMutation = useDecideApplication();
  
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<{ body: string; when: string }[]>([]);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);

  function addNote() {
    if (!note.trim()) return toast.error("Write a note first.");
    setNotes((n) => [{ body: note.trim(), when: "Just now" }, ...n]);
    setNote("");
    toast.success("Note added.");
  }

  function decide(kind: string) {
    if (!appData?.application_id) return;
    
    let decisionStr = "approve";
    if (kind === "Rejected") decisionStr = "reject";
    if (kind === "Requested Info") decisionStr = "request_info";

    const submitNote = kind === "Rejected" ? rejectReason : notes.map(n => n.body).join(" ");
    
    decideMutation.mutate({
      application_id: appData.application_id,
      decision: decisionStr,
      notes: submitNote,
    }, {
      onSuccess: () => {
        toast.success(`${kind} — decision recorded for ${appData.application_id}.`);
        navigate({ to: "/officer/queue" });
      },
      onError: (err) => {
        toast.error(`Decision failed: ${(err as any).message}`);
      }
    });
  }

  if (isLoading) {
    return <div className="p-12 text-center text-muted-foreground"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div>;
  }
  if (!appData) {
    return <div className="p-12 text-center text-muted-foreground">Application not found</div>;
  }

  const app = {
    id: appData.application_id,
    applicant: appData.user?.name ?? "Unknown",
    category: appData.borrower_category,
    amount: appData.requested_amount,
    credScore: appData.score ? Math.round(appData.score.confidence * 850) : null,
    risk: appData.score?.risk_band ?? "PENDING",
    verification: appData.status === "approved" ? "Full KYC" : "Pending",
    priority: appData.score?.requires_human_review ? "High" : "Low"
  };

  const d = APPLICANT_DETAIL;

  return (
    <div className="space-y-6 pb-12">
      <Link to="/officer/queue" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to queue
      </Link>

      {/* Header / profile */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card p-6 shadow-elegant">
          <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground text-lg font-bold text-white shadow-glow">{app.initials}</span>
              <div>
                <h1 className="font-display text-2xl font-bold">{app.applicant}</h1>
                <p className="text-sm text-muted-foreground">{app.id} · {app.category} · {app.city}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge className={cn("rounded-full", riskClass(app.risk))}>{app.risk} risk</Badge>
                  <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/20">CredScore {app.credScore}</Badge>
                  <Badge className="rounded-full bg-secondary/15 text-secondary hover:bg-secondary/20">{app.priority} priority</Badge>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Requested</p>
              <p className="font-display text-3xl font-bold font-num gradient-text">{inr(app.amount)}</p>
            </div>
          </div>
        </Card>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Documents */}
        <Panel title="Uploaded Documents" icon={FileText}>
          <ul className="space-y-2">
            {d.documents.map((doc) => (
              <li key={doc.name} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{doc.name}</p>
                  <p className="text-[11px] text-muted-foreground">{doc.type}</p>
                </div>
                <Badge className={cn("rounded-full", doc.status === "verified" ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>{doc.status}</Badge>
              </li>
            ))}
          </ul>
        </Panel>

        {/* OCR */}
        <Panel title="OCR Results" icon={ScanText}>
          <dl className="space-y-2">
            {d.ocr.map((r) => (
              <div key={r.field} className="flex items-center justify-between text-sm">
                <dt className="text-muted-foreground">{r.field}</dt>
                <dd className="flex items-center gap-1.5 font-medium">
                  {r.value}
                  {r.match && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>

        {/* Face verification */}
        <Panel title="Face Verification" icon={Fingerprint}>
          <div className="text-center">
            <p className="font-display text-4xl font-bold font-num gradient-text">{d.face.match}%</p>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Face match</p>
            <Progress value={d.face.match} className="mt-3 h-2" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl bg-success/10 p-2 text-center"><p className="text-[11px] text-muted-foreground">Liveness</p><p className="font-semibold text-success">{d.face.liveness}</p></div>
            <div className="rounded-xl bg-success/10 p-2 text-center"><p className="text-[11px] text-muted-foreground">Spoof</p><p className="font-semibold text-success">{d.face.spoof}</p></div>
          </div>
        </Panel>

        {/* Fraud detection */}
        <Panel title="Fraud Detection" icon={ShieldAlert}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Overall fraud score</span>
            <span className="font-num text-lg font-bold text-success">{d.fraud.score}/100</span>
          </div>
          <div className="space-y-2 text-xs">
            {[
              ["Face mismatch", d.fraud.faceMismatch], ["Fake document", d.fraud.fakeDoc],
              ["Duplicate identity", d.fraud.duplicate], ["GPS mismatch", d.fraud.gps],
              ["Device risk", d.fraud.device], ["Tampering", d.fraud.tampering],
            ].map(([l, v]) => (
              <div key={l as string}>
                <div className="flex justify-between"><span className="text-muted-foreground">{l}</span><span className="font-num">{v}%</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, (v as number) * 4)}%` }} /></div>
              </div>
            ))}
          </div>
        </Panel>

        {/* CredScore */}
        <Panel title="CredScore" icon={ShieldCheck}>
          <div className="text-center">
            <p className="font-display text-5xl font-bold font-num gradient-text">{app.credScore}</p>
            <p className="text-sm text-muted-foreground">/ 900 · Prime band</p>
          </div>
          <div className="mt-4 flex h-2.5 gap-1 overflow-hidden rounded-full">
            <span className="flex-1 bg-danger/70" /><span className="flex-1 bg-warning/70" /><span className="flex-1 bg-success/70" /><span className="flex-1 bg-primary" />
          </div>
          <div className="mt-1 grid grid-cols-4 text-[10px] uppercase tracking-widest text-muted-foreground"><span>Low</span><span>Fair</span><span>Good</span><span>Prime</span></div>
        </Panel>

        {/* Alternative data */}
        <Panel title="Alternative Data" icon={Layers}>
          <ul className="space-y-2">
            {d.altData.map((a) => (
              <li key={a.label} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-2.5 text-sm">
                <span className="text-muted-foreground">{a.label}</span>
                <span className="font-semibold text-success">{a.value}</span>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Underwriting Memo */}
        {memoData?.memo && (
          <Card className="col-span-full rounded-2xl border-border/60 bg-card p-5 lg:col-span-3">
            <div className="mb-3 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary"><Brain className="h-4 w-4" /></span>
              <h3 className="font-display text-sm font-semibold">AI Underwriting Memo</h3>
            </div>
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
              <div className="prose prose-sm dark:prose-invert">
                {memoData.memo.split('\n').map((line, i) => <p key={i} className="mb-2 last:mb-0">{line}</p>)}
              </div>
            </div>
          </Card>
        )}

        {/* SHAP */}
        <Panel title="SHAP Explanation" icon={Brain}>
          <div className="space-y-2.5">
            {d.shap.map((f) => (
              <div key={f.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5">
                    {f.dir === "up" ? <ArrowUpRight className="h-3.5 w-3.5 text-success" /> : <ArrowDownRight className="h-3.5 w-3.5 text-warning" />}
                    {f.label}
                  </span>
                  <span className="font-num text-xs text-muted-foreground">{f.weight}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", f.dir === "up" ? "bg-success" : "bg-warning")} style={{ width: `${f.weight * 3}%` }} /></div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Timeline */}
        <Panel title="Timeline" icon={Clock}>
          <ol className="space-y-3">
            {d.timeline.slice(0, 6).map((t) => (
              <li key={t.id} className="flex items-start gap-2.5">
                <span className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full", t.status === "done" ? "bg-success/15 text-success" : t.status === "active" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
                  {t.status === "done" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                </span>
                <div><p className="text-sm font-medium leading-tight">{t.title}</p><p className="text-[11px] text-muted-foreground">{t.when}</p></div>
              </li>
            ))}
          </ol>
        </Panel>

        {/* Officer notes */}
        <Panel title="Officer Notes" icon={MessageSquarePlus}>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note…" className="min-h-20 resize-none rounded-xl" />
          <Button size="sm" className="mt-2 w-full rounded-full" onClick={addNote}>Add note</Button>
          <div className="mt-3 space-y-2">
            {notes.map((n, i) => (
              <div key={i} className="rounded-xl border border-border/60 bg-background/60 p-2.5">
                <p className="text-sm">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{n.when}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Action panel */}
      <Card className="sticky bottom-4 z-20 rounded-3xl border-border/60 bg-card/90 p-4 shadow-elegant backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">Officer decision</p>
          <div className="flex flex-wrap gap-2">
            <Button className="rounded-full bg-success text-success-foreground hover:bg-success/90" onClick={() => decide("Loan approved")}>
              <CheckCircle2 className="mr-1.5 h-4 w-4" /> Approve Loan
            </Button>

            <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive" className="rounded-full"><XCircle className="mr-1.5 h-4 w-4" /> Reject Loan</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Reject application</DialogTitle></DialogHeader>
                <p className="text-sm text-muted-foreground">A reason is required and will be shared with the applicant.</p>
                <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Reason for rejection…" className="min-h-24 resize-none rounded-xl" />
                <DialogFooter>
                  <Button variant="outline" className="rounded-full" onClick={() => setRejectOpen(false)}>Cancel</Button>
                  <Button
                    variant="destructive"
                    className="rounded-full"
                    onClick={() => {
                      if (!rejectReason.trim()) return toast.error("Please provide a reason.");
                      setRejectOpen(false);
                      decide("Loan rejected");
                    }}
                  >Confirm rejection</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" className="rounded-full" onClick={() => toast.success("Document request sent to applicant.")}><FileQuestion className="mr-1.5 h-4 w-4" /> Request Documents</Button>
            <Button variant="outline" className="rounded-full" onClick={() => toast.success("Escalated to senior officer.")}><ArrowUpCircle className="mr-1.5 h-4 w-4" /> Escalate</Button>
            <Button variant="outline" className="rounded-full" onClick={() => toast.success("Manual verification queued.")}><UserCheck className="mr-1.5 h-4 w-4" /> Manual Verification</Button>
            <Button variant="outline" className="rounded-full" onClick={() => toast.success("Video KYC scheduled.")}><Video className="mr-1.5 h-4 w-4" /> Schedule Video KYC</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
