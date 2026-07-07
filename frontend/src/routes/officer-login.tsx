import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Landmark, Shield, IdCard, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

export const Route = createFileRoute("/officer-login")({
  head: () => ({
    meta: [
      { title: "Officer Login — CredTech Bank Console" },
      { name: "description", content: "Secure login for CredTech bank credit officers." },
    ],
  }),
  component: OfficerLogin,
});

function OfficerLogin() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const emailRef = (document.getElementById as any)("officer-email");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem("officer-email") as HTMLInputElement)?.value ?? "";
    const password = (form.elements.namedItem("officer-password") as HTMLInputElement)?.value ?? "";
    try {
      const { useOfficerAuth } = await import("@/lib/auth");
      // Use officerApi directly since we can't call hooks here
      const { officerApi, saveToken } = await import("@/lib/api");
      const res = await officerApi.login(email, password);
      saveToken("officer", res.access_token);
      toast.success("Officer authenticated — welcome.");
      navigate({ to: "/officer" });
    } catch (err: any) {
      toast.error(err?.detail ?? "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      {/* Branding panel */}
      <div className="relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between" >
        <div aria-hidden className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.4),transparent_40%),radial-gradient(circle_at_80%_90%,rgba(255,255,255,0.25),transparent_45%)]" />
        <div className="relative flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15 backdrop-blur"><Landmark className="h-5 w-5" /></span>
          <div>
            <p className="font-display text-lg font-bold leading-none">CredTech Bank</p>
            <p className="text-[11px] uppercase tracking-widest opacity-80">Officer Console</p>
          </div>
        </div>
        <div className="relative">
          <h1 className="font-display text-4xl font-bold leading-tight">Review. Verify. <br />Decide with AI.</h1>
          <p className="mt-4 max-w-md text-sm opacity-85">
            Secure, audited access to the credit review console — application queues, fraud intelligence and AI-explained decisions.
          </p>
          <div className="mt-8 flex gap-6 text-sm">
            <div><p className="font-num text-2xl font-bold">312</p><p className="opacity-80">Approved today</p></div>
            <div><p className="font-num text-2xl font-bold">94%</p><p className="opacity-80">AI accuracy</p></div>
            <div><p className="font-num text-2xl font-bold">6m</p><p className="opacity-80">Avg. review</p></div>
          </div>
        </div>
        <p className="relative flex items-center gap-2 text-xs opacity-80"><Shield className="h-3.5 w-3.5" /> ISO 27001 · RBI-compliant access controls</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-background px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground"><Landmark className="h-5 w-5" /></span>
            <p className="font-display text-lg font-bold">CredTech Bank</p>
          </div>

          <h2 className="font-display text-2xl font-bold">Officer sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">Authenticate with your Officer ID and OTP.</p>

          <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl border border-border/60 bg-card p-6 shadow-elegant">
            <div>
              <Label htmlFor="officer-email">Officer Email</Label>
              <div className="mt-1.5 relative">
                <IdCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="officer-email" name="officer-email" defaultValue="officer.mumbai@credtech.in" className="rounded-xl pl-9" />
              </div>
            </div>
            <div>
              <Label htmlFor="officer-password">Password</Label>
              <div className="mt-1.5 relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="officer-password" name="officer-password" type={showPw ? "text" : "password"} defaultValue="Demo@1234" className="rounded-xl px-9" />
                <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute inset-y-0 right-3 grid place-items-center text-muted-foreground">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(!!v)} /> Remember device
              </label>
              <button type="button" className="text-sm font-medium text-primary hover:underline">Forgot password?</button>
            </div>

            <Button type="submit" size="lg" className="w-full rounded-xl shadow-glow" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Authenticating…</> : <>Sign in to console <ArrowRight className="ml-1 h-4 w-4" /></>}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Admin access? <Link to="/admin-login" className="font-semibold text-primary hover:underline">Admin sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
