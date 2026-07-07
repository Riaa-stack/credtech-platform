import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { ShieldCheck, Sparkles, Lock } from "lucide-react";
import { ArrowLeft } from "lucide-react";

export function AuthShell({ children, side = "left" }: { children: React.ReactNode; side?: "left" | "right" }) {
  const panel = (
    <aside className="relative hidden overflow-hidden lg:block">
      <div aria-hidden className="absolute inset-0 bg-primary text-primary-foreground" />
      <div aria-hidden className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-white/20 blur-3xl" />
      <div aria-hidden className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-black/20 blur-3xl" />
      <div className="relative flex h-full flex-col justify-between p-10 text-white">
        <Logo />
        <div>
          <h2 className="font-display text-4xl font-bold leading-tight">Building financial identity for every Indian.</h2>
          <p className="mt-4 max-w-md text-white/80">Explainable AI. Consent-first. Adaptive KYC. Fair credit for every borrower profile.</p>
          <div className="mt-8 space-y-3 text-sm">
            {[
              { Icon: Sparkles, t: "AI CredScore™ built from 200+ signals" },
              { Icon: ShieldCheck, t: "RBI-aligned · Account Aggregator · DPDP" },
              { Icon: Lock, t: "Bank-grade encryption, revocable consent" },
            ].map((x, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur">
                <x.Icon className="h-4 w-4" /> {x.t}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/70">© {new Date().getFullYear()} CredTech Technologies Pvt. Ltd.</p>
      </div>
    </aside>
  );

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {side === "left" && panel}
      <main className="relative flex min-h-dvh flex-col">
        <div className="flex items-center justify-between p-4 lg:p-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
      {side === "right" && panel}
    </div>
  );
}
