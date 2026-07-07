import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Eye, EyeOff, Mail, Phone, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { authApi, ApiError } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — CredTech™" }, { name: "description", content: "Log in to your CredTech account." }] }),
  component: LoginPage,
});

const emailSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Min 6 characters"),
});
const phoneSchema = z.object({
  phone: z.string().min(10, "Enter a valid phone").max(13),
  password: z.string().min(6, "Min 6 characters"),
});

function LoginPage() {
  const [tab, setTab] = useState<"email" | "phone">("email");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const emailForm = useForm({ resolver: zodResolver(emailSchema), defaultValues: { email: "", password: "" } });
  const phoneForm = useForm({ resolver: zodResolver(phoneSchema), defaultValues: { phone: "", password: "" } });

  const submit = async (data: { email?: string; phone?: string; password: string }) => {
    setLoading(true);
    try {
      const identifier = data.email || data.phone;
      if (!identifier) {
        toast.error("Please provide an email or phone number.");
        setLoading(false);
        return;
      }
      await login(identifier, data.password);
      toast.success("Signed in — welcome back!");
      navigate({ to: "/dashboard" });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) toast.error("Invalid credentials. Please try again.");
        else toast.error(err.detail);
      } else {
        toast.error("Login failed. Is the backend running?");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Log in to continue building your financial identity.</p>
        </div>

        <div className="mt-8 rounded-3xl border border-border/60 glass p-6 shadow-elegant">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "email" | "phone")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-full bg-muted p-1">
              <TabsTrigger value="email" className="rounded-full"><Mail className="mr-1.5 h-4 w-4" />Email</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full"><Phone className="mr-1.5 h-4 w-4" />Phone</TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="mt-5">
              <form onSubmit={emailForm.handleSubmit((d) => submit(d))} className="space-y-4">
                <div>
                  <Label htmlFor="login-email">Email</Label>
                  <Input id="login-email" type="email" placeholder="you@credtech.in" className="mt-1.5 rounded-xl" {...emailForm.register("email")} />
                  {emailForm.formState.errors.email && <p className="mt-1 text-xs text-danger">{emailForm.formState.errors.email.message}</p>}
                </div>
                <PasswordField register={emailForm.register("password")} showPw={showPw} setShowPw={setShowPw} error={emailForm.formState.errors.password?.message} />
                <SubmitRow loading={loading} />
              </form>
            </TabsContent>

            <TabsContent value="phone" className="mt-5">
              <form onSubmit={phoneForm.handleSubmit((d) => submit(d))} className="space-y-4">
                <div>
                  <Label htmlFor="login-phone">Phone</Label>
                  <div className="mt-1.5 flex overflow-hidden rounded-xl border border-input">
                    <span className="grid place-items-center border-r border-input bg-muted px-3 text-sm font-num text-muted-foreground">+91</span>
                    <Input id="login-phone" type="tel" placeholder="98XXXXXX21" className="border-0 focus-visible:ring-0" {...phoneForm.register("phone")} />
                  </div>
                  {phoneForm.formState.errors.phone && <p className="mt-1 text-xs text-danger">{phoneForm.formState.errors.phone.message}</p>}
                </div>
                <PasswordField register={phoneForm.register("password")} showPw={showPw} setShowPw={setShowPw} error={phoneForm.formState.errors.password?.message} />
                <SubmitRow loading={loading} />
              </form>
            </TabsContent>
          </Tabs>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">Create one</Link>
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-6 text-sm text-muted-foreground">
          <Link to="/officer-login" className="hover:text-primary underline underline-offset-4">Officer Login</Link>
          <Link to="/admin-login" className="hover:text-primary underline underline-offset-4">Admin Login</Link>
        </div>
      </motion.div>
    </AuthShell>

  );
}

function PasswordField({ register, showPw, setShowPw, error }: { register: any; showPw: boolean; setShowPw: (v: boolean) => void; error?: string }) {
  return (
    <div>
      <Label>Password</Label>
      <div className="relative mt-1.5">
        <Input type={showPw ? "text" : "password"} placeholder="Min 8 characters" className="rounded-xl pr-10" {...register} />
        <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

function SubmitRow({ loading }: { loading: boolean }) {
  return (
    <Button type="submit" disabled={loading} className="w-full rounded-full shadow-glow">
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {loading ? "Signing in…" : "Sign in"}
    </Button>
  );
}
