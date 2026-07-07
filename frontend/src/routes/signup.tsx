import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { authApi, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account — CredTech™" },
      { name: "description", content: "Create your CredTech account in minutes." },
    ],
  }),
  component: Signup,
});

type Step = 0 | 1 | 2 | 3 | 4;
const STEPS = ["Your details", "Verify phone", "Verify email", "Secure password", "Consent"];

function Signup() {
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [consent, setConsent] = useState({ privacy: false, terms: false, data: false });
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  const { setUserAfterSignup } = useAuth();

  const progress = ((step + 1) / STEPS.length) * 100;

  const next = () => setStep((s) => (Math.min(4, s + 1) as Step));
  const prev = () => setStep((s) => (Math.max(0, s - 1) as Step));

  const canProceed = () => {
    if (step === 0) return name.trim().length >= 2 && /^\d{10}$/.test(phone);
    if (step === 1) return phoneOtp.length === 6;
    if (step === 2) return /^[^@]+@[^@]+\.[a-z]{2,}$/i.test(email) && emailOtp.length === 6;
    if (step === 3) return pw.length >= 8 && pw === pw2;
    if (step === 4) return consent.privacy && consent.terms && consent.data;
    return false;
  };

  const handleStep = async () => {
    setSending(true);
    try {
      if (step === 0) {
        const res = await authApi.signupStart(name, phone);
        toast.info(`OTP sent to ${phone}`);
        if (res.dev_otp) toast.message(`[Dev] OTP: ${res.dev_otp}`, { duration: 30000 });
        next();
      } else if (step === 1) {
        await authApi.verifyMobile(phone, phoneOtp);
        toast.success("Phone verified!");
        // Start email OTP after phone verification
        next();
      } else if (step === 2) {
        // First start email OTP if not done
        if (emailOtp.length < 6) {
          const res = await authApi.emailStart(phone, email);
          toast.info(`OTP sent to ${email}`);
          if (res.dev_otp) toast.message(`[Dev] OTP: ${res.dev_otp}`, { duration: 30000 });
        } else {
          await authApi.emailVerify(email, emailOtp);
          toast.success("Email verified!");
          next();
        }
      } else if (step === 3) {
        next();
      } else if (step === 4) {
        const res = await authApi.signupComplete(phone, email, pw);
        await setUserAfterSignup(res.access_token);
        toast.success("Account created — welcome to CredTech!");
        navigate({ to: "/categories" });
      }
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.detail);
      else toast.error("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // Trigger email OTP send when entering step 2
  const handleEmailOtpSend = async () => {
    if (!email) return;
    setSending(true);
    try {
      const res = await authApi.emailStart(phone, email);
      toast.info(`OTP sent to ${email}`);
      if (res.dev_otp) toast.message(`[Dev] OTP: ${res.dev_otp}`, { duration: 30000 });
    } catch (err) {
      if (err instanceof ApiError) toast.error(err.detail);
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthShell side="right">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Step {step + 1} of {STEPS.length}</span>
          <span className="font-num font-medium">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-1.5" />

        <div className="mt-6 text-center">
          <h1 className="font-display text-3xl font-bold">{step === 4 ? "Almost there" : "Create your account"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{STEPS[step]}</p>
        </div>

        <div className="mt-6 rounded-3xl border border-border/60 glass p-6 shadow-elegant">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="space-y-4">
              {step === 0 && (
                <>
                  <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Nair" className="rounded-xl" /></Field>
                  <Field label="Phone number">
                    <div className="flex overflow-hidden rounded-xl border border-input">
                      <span className="grid place-items-center border-r border-input bg-muted px-3 text-sm font-num text-muted-foreground">+91</span>
                      <Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="98XXXXXX21" className="border-0 focus-visible:ring-0" />
                    </div>
                  </Field>
                </>
              )}

              {step === 1 && (
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">Enter the 6-digit OTP sent to +91{phone}</p>
                  <InputOTP maxLength={6} value={phoneOtp} onChange={setPhoneOtp}>
                    <InputOTPGroup>{[0,1,2,3,4,5].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
                  </InputOTP>
                </div>
              )}

              {step === 2 && (
                <>
                  <Field label="Email address">
                    <div className="flex gap-2">
                      <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" className="rounded-xl" />
                      <Button type="button" variant="outline" size="sm" className="rounded-full shrink-0" onClick={handleEmailOtpSend} disabled={sending}>Send OTP</Button>
                    </div>
                  </Field>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-4">Enter the 6-digit OTP sent to your email</p>
                    <InputOTP maxLength={6} value={emailOtp} onChange={setEmailOtp}>
                      <InputOTPGroup>{[0,1,2,3,4,5].map((i) => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
                    </InputOTP>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <Field label="Create password"><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Min 8 characters" className="rounded-xl" /></Field>
                  <Field label="Confirm password"><Input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Repeat password" className="rounded-xl" /></Field>
                  {pw && pw2 && pw !== pw2 && <p className="text-xs text-danger">Passwords do not match.</p>}
                </>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  {([
                    { key: "privacy", label: "I accept the Privacy Policy and consent to data processing under DPDP Act 2023" },
                    { key: "terms", label: "I accept the Terms of Service" },
                    { key: "data", label: "I consent to sharing my financial data with partner lenders for credit assessment" },
                  ] as const).map(({ key, label }) => (
                    <div key={key} className="flex items-start gap-3 rounded-xl border border-border/60 p-3">
                      <Checkbox id={`consent-${key}`} checked={consent[key]} onCheckedChange={(v) => setConsent((c) => ({ ...c, [key]: !!v }))} />
                      <label htmlFor={`consent-${key}`} className="text-xs text-muted-foreground cursor-pointer">{label}</label>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button variant="outline" onClick={prev} className="rounded-full">
                <ArrowLeft className="mr-1.5 h-4 w-4" />Back
              </Button>
            ) : <div />}
            <Button
              onClick={handleStep}
              disabled={!canProceed() || sending}
              className="rounded-full shadow-glow"
            >
              {sending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {step === 4 ? <><CheckCircle2 className="mr-1.5 h-4 w-4" />Create Account</> : <>Continue<ArrowRight className="ml-1.5 h-4 w-4" /></>}
            </Button>
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Already have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </AuthShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}
