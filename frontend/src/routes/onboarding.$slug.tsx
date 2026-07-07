import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { CATEGORIES } from "@/routes/categories";

export const Route = createFileRoute("/onboarding/$slug")({
  head: () => ({ meta: [{ title: "Onboarding — CredTech™" }] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { slug } = Route.useParams();
  const cat = CATEGORIES.find((c) => c.slug === slug);

  return (
    <div className="min-h-dvh bg-background hero-bg">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="rounded-full">
            <Link to="/categories"><ArrowLeft className="mr-1 h-4 w-4" />Change profile</Link>
          </Button>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto grid max-w-3xl place-items-center px-4 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
          <Card className="relative overflow-hidden rounded-3xl border-border/60 bg-card/80 p-10 shadow-elegant">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
              {cat ? <cat.Icon className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
            </span>
            <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">
              You're onboarding as a <span className="gradient-text">{cat?.label ?? slug}</span>.
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              Next, our Dynamic Verification Engine will adapt to your profile — asking only for what's relevant. This should take about 3–5 minutes.
            </p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-6 shadow-glow">
              <Link to="/verify" search={{ category: slug }}>Start verification <ArrowRight className="ml-1 h-4 w-4" /></Link>
            </Button>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
