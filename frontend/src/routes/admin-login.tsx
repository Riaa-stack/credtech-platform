import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ShieldHalf, Lock, User, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin Login — CredTech Control Center" },
      { name: "description", content: "Administrator access to the CredTech control center." },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem("au") as HTMLInputElement)?.value ?? "";
    const password = (form.elements.namedItem("ap") as HTMLInputElement)?.value ?? "";
    try {
      const { adminApi, saveToken } = await import("@/lib/api");
      const res = await adminApi.login(email, password);
      saveToken("admin", res.access_token);
      toast.success("Admin authenticated.");
      navigate({ to: "/admin" });
    } catch (err: any) {
      toast.error(err?.detail ?? "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 py-12">
      <div aria-hidden className="pointer-events-none fixed inset-0 hero-bg opacity-60" />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow"><ShieldHalf className="h-6 w-6" /></span>
          <h1 className="mt-4 font-display text-2xl font-bold">CredTech Control Center</h1>
          <p className="mt-1 text-sm text-muted-foreground">Administrator sign in</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border/60 bg-card p-6 shadow-elegant">
          <div>
            <Label htmlFor="au">Admin ID</Label>
            <div className="mt-1.5 relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="au" defaultValue="ADM-001" className="rounded-xl pl-9" />
            </div>
          </div>
          <div>
            <Label htmlFor="ap">Password</Label>
            <div className="mt-1.5 relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="ap" type="password" defaultValue="password" className="rounded-xl pl-9" />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full rounded-xl shadow-glow" disabled={loading}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Authenticating…</> : <>Enter control center <ArrowRight className="ml-1 h-4 w-4" /></>}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Officer access? <Link to="/officer-login" className="font-semibold text-primary hover:underline">Officer sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
