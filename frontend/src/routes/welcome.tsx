import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { ArrowRight, Clock, ShieldCheck, Sparkles } from "lucide-react";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [{ title: "Welcome — CredTech™" }] }),
  component: WelcomePage,
});

function WelcomePage() {
  return (
    <div className="min-h-dvh bg-background hero-bg">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto grid max-w-3xl place-items-center px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full">
          <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card/80 p-10 shadow-elegant">
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
            <div aria-hidden className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-secondary/20 blur-3xl" />

            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
              <Sparkles className="h-6 w-6" />
            </motion.span>

            <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Welcome to CredTech, <span className="gradient-text">Priya</span>.</h1>
            <p className="mt-3 text-lg font-medium text-foreground/90">Let's build your financial identity.</p>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">Choose your borrower profile, verify a few essentials, and we'll show you fair credit offers from partner banks and NBFCs.</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Clock className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">Estimated time</p>
                  <p className="text-sm font-semibold">~ 5 minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-success/10 text-success"><ShieldCheck className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">Your data</p>
                  <p className="text-sm font-semibold">Encrypted · consent-first</p>
                </div>
              </div>
            </div>

            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-6 shadow-glow">
              <Link to="/categories">Continue <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
