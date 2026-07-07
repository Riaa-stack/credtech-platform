import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ParallaxBackground } from "@/components/layout/ParallaxBackground";
import {
  ArrowRight, PlayCircle, Sparkles, Brain, Database, Activity, ShieldAlert, Eye, Camera,
  HeartPulse, Store, ChevronRight, Check, Building2, Landmark, Users, Wallet, IndianRupee
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AnimatedNumber, fadeUp } from "@/components/motion/primitives";
import { HeroVisual } from "@/components/landing/HeroVisual";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CredTech™ — Building Financial Identity for Every Indian" },
      { name: "description", content: "AI-powered credit intelligence for credit-invisible Indians and MSMEs. Explainable AI, alternative data, consent-first — fair loans for everyone." },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Brain, title: "AI CredScore™", body: "A dynamic score built on 200+ signals — not just credit history.", tint: "primary" },
  { icon: Database, title: "Alternative Data", body: "Utility, UPI, rentals, telecom & commerce behaviour, consented.", tint: "secondary" },
  { icon: Activity, title: "Behaviour Analysis", body: "Understand cash flow rhythm, savings pattern & repayment intent.", tint: "success" },
  { icon: ShieldAlert, title: "Fraud Detection", body: "Real-time device, network & document intelligence.", tint: "danger" },
  { icon: Eye, title: "Explainable AI", body: "Every decision comes with a plain-language reason for humans.", tint: "primary" },
  { icon: Camera, title: "Dynamic Verification", body: "Adaptive KYC based on borrower category — nothing extra.", tint: "secondary" },
  { icon: HeartPulse, title: "Financial Health", body: "Insights that help borrowers become creditworthy over time.", tint: "success" },
  { icon: Store, title: "Loan Marketplace", body: "Matched offers across partner banks, NBFCs & FinTechs.", tint: "warning" },
];

const STATS = [
  { label: "Credit-invisible Indians reached", value: 42, suffix: "M+", decimals: 0 },
  { label: "MSMEs supported", value: 1.4, suffix: "M+", decimals: 1 },
  { label: "Avg. decision time", value: 42, suffix: "s", decimals: 0 },
  { label: "Model AUC on holdout", value: 0.91, suffix: "", decimals: 2 },
];

const STEPS = [
  { title: "Borrower", body: "Sign up in seconds. Choose your profile — student, gig worker, MSME, farmer & more." },
  { title: "Verification", body: "Adaptive KYC — only what's relevant. Aadhaar, PAN, DigiLocker, face & geo." },
  { title: "Alternative Data", body: "With consent, we read UPI, utilities, rentals & commerce signals." },
  { title: "AI", body: "Explainable models weigh 200+ features to build a fair, defensible view." },
  { title: "CredScore™", body: "A transparent score with the reasons behind every factor." },
  { title: "Loan Match", body: "Instant offers across partner banks, NBFCs & FinTechs." },
];

const TESTIMONIALS = [
  { name: "Priya Nair", role: "MSME Owner, Kochi", quote: "For years my kirana couldn't get a working capital loan. CredTech gave me one in 3 days — using my UPI history.", score: "784" },
  { name: "Aman Verma", role: "Zomato Rider, Delhi", quote: "Banks kept rejecting me. CredTech used my earnings & ratings and I got a bike loan the same week.", score: "712" },
  { name: "Meera Devi", role: "Farmer, Bihar", quote: "The Hindi flow made it easy. My PM-Kisan proof and land record was enough — no manual paperwork.", score: "698" },
];

const FAQS = [
  { q: "Is my data safe with CredTech?", a: "Yes. We are RBI-aligned, ISO 27001 certified and SOC 2 Type II. Every data access requires explicit, revocable consent and follows the Account Aggregator framework." },
  { q: "What is a CredScore™?", a: "A dynamic 300–900 score that combines your identity, financial behaviour, alternative data and consented signals. Every score comes with an explanation." },
  { q: "Do I need a credit history?", a: "No. That's the point. CredTech is built for the credit-invisible — students, gig workers, farmers, women entrepreneurs, MSMEs and more." },
  { q: "How do partner banks decide?", a: "Our explainable AI surfaces the top factors behind each decision. Partners can adjust weights per their own risk policy." },
  { q: "Is CredTech RBI regulated?", a: "CredTech operates as a Technology Service Provider to regulated entities and complies with RBI's digital lending guidelines." },
];

function TintIcon({ Icon, tint }: { Icon: React.ComponentType<{ className?: string }>; tint: string }) {
  const map: Record<string, string> = {
    primary: "bg-primary/12 text-primary",
    secondary: "bg-secondary/15 text-secondary",
    success: "bg-success/15 text-success",
    danger: "bg-danger/15 text-danger",
    warning: "bg-warning/20 text-warning",
  };
  return (
    <span className={`grid h-11 w-11 place-items-center rounded-xl ${map[tint]}`}>
      <Icon className="h-5 w-5" />
    </span>
  );
}

function Landing() {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <main id="home" className="pt-28">
        {/* HERO */}
        <section className="relative overflow-hidden hero-bg">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-24 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
            <div>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                India's AI-powered credit intelligence platform
              </motion.div>

              <motion.h1 variants={fadeUp} initial="hidden" animate="show" custom={1} className="mt-6 font-display text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl lg:text-[68px]">
                Build Your <span className="gradient-text">Financial Identity</span> with AI.
              </motion.h1>

              <motion.p variants={fadeUp} initial="hidden" animate="show" custom={2} className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
                CredTech helps credit-invisible individuals and MSMEs get fair loans — with explainable AI, alternative data, and consent-first financial behaviour.
              </motion.p>

              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-12 rounded-full px-6 shadow-glow">
                  <Link to="/signup">
                    Get Started <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-12 rounded-full px-6">
                  <PlayCircle className="mr-2 h-4 w-4" /> Watch Demo
                </Button>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> RBI-aligned</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> Account Aggregator</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> ISO 27001 · SOC 2</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-success" /> DPDP-ready</span>
              </motion.div>
            </div>

            <div className="flex items-center justify-center">
              <HeroVisual />
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="border-y border-border/60 bg-card/40">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center md:text-left">
                <p className="font-display text-3xl font-bold md:text-4xl font-num">
                  <AnimatedNumber value={s.value} suffix={s.suffix} decimals={s.decimals} />
                </p>
                <p className="mt-1 text-xs text-muted-foreground md:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Platform</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl md:text-5xl">Everything a fair credit engine needs.</h2>
            <p className="mt-4 text-muted-foreground">Explainable AI, alternative data, adaptive KYC and a marketplace of partner lenders — in one platform.</p>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
                <Card className="group h-full rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-1 hover:shadow-elegant">
                  <TintIcon Icon={f.icon} tint={f.tint} />
                  <h3 className="mt-4 font-display text-base font-semibold">{f.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="relative overflow-hidden bg-gradient-to-b from-background to-accent/40 py-24">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl md:text-5xl">From invisible to invested — in minutes.</h2>
            </div>
            <div className="relative mt-14">
              <div aria-hidden className="absolute left-0 right-0 top-[46px] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block" />
              <ol className="grid gap-4 md:grid-cols-6">
                {STEPS.map((s, i) => (
                  <motion.li key={s.title} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i} className="relative">
                    <Card className="h-full rounded-2xl border-border/60 bg-card p-5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground font-num text-sm font-semibold text-white shadow-glow">
                          {i + 1}
                        </span>
                        <h3 className="font-display text-sm font-semibold">{s.title}</h3>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
                    </Card>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* TECHNOLOGY */}
        <section id="tech" className="mx-auto max-w-7xl px-4 py-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Technology</p>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl md:text-5xl">Explainable AI — not a black box.</h2>
              <p className="mt-4 text-muted-foreground">Our models use gradient-boosted trees, sequence models on UPI cash-flows, and vision-language OCR — every prediction comes with SHAP-based reason codes designed for human review.</p>
              <ul className="mt-6 space-y-3 text-sm">
                {["Gradient-boosted CredScore™ model", "Sequence models on cash-flow rhythm", "Doc AI OCR with confidence intervals", "SHAP explanations for every decision"].map((x) => (
                  <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> {x}</li>
                ))}
              </ul>
            </div>
            <Card className="rounded-3xl border-border/60 bg-card p-6 shadow-elegant">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-sm font-semibold">Reason codes · Applicant #A-19402</h4>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">Approved</span>
              </div>
              <div className="mt-5 space-y-4">
                {[
                  { label: "Consistent UPI inflows (12m)", weight: 78, tone: "success" },
                  { label: "Utility bills paid on time", weight: 64, tone: "success" },
                  { label: "Alt-data trade payments", weight: 52, tone: "primary" },
                  { label: "Device-network risk", weight: 18, tone: "warning" },
                  { label: "Thin traditional bureau", weight: 12, tone: "danger" },
                ].map((r) => (
                  <div key={r.label}>
                    <div className="flex justify-between text-xs">
                      <span>{r.label}</span>
                      <span className="font-num text-muted-foreground">{r.weight}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className={`h-full rounded-full ${r.tone === "success" ? "bg-success" : r.tone === "primary" ? "bg-primary" : r.tone === "warning" ? "bg-warning" : "bg-danger"}`} style={{ width: `${r.weight}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* PARTNERS */}
        <section id="partners" className="border-y border-border/60 bg-card/40 py-16">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Partners</p>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Trusted by banks, NBFCs, FinTechs & government programs.</h2>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
              {[
                { name: "Sunrise Bank", Icon: Landmark },
                { name: "Aarambh NBFC", Icon: Building2 },
                { name: "Payora FinTech", Icon: Wallet },
                { name: "PM-Kisan", Icon: IndianRupee },
                { name: "UdyamNet", Icon: Users },
                { name: "Bhima Bank", Icon: Landmark },
              ].map((p) => (
                <div key={p.name} className="flex items-center justify-center gap-2 rounded-2xl border border-border/60 bg-background/60 px-4 py-5 text-sm text-muted-foreground transition hover:text-foreground">
                  <p.Icon className="h-4 w-4" /> {p.name}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Stories</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl md:text-5xl">Real Indians. Real credit. Real fairness.</h2>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
                <Card className="h-full rounded-2xl border-border/60 bg-card p-6">
                  <p className="text-sm leading-relaxed">"{t.quote}"</p>
                  <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                    <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-num text-xs font-semibold text-primary">{t.score}</span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-24">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">FAQ</p>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Answers, clearly.</h2>
          </div>
          <Accordion type="single" collapsible className="mt-10">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="rounded-2xl border border-border/60 bg-card px-5 my-3">
                <AccordionTrigger className="text-left font-display text-base font-semibold">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* CTA */}
        <section id="contact" className="mx-auto max-w-6xl px-4 pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-primary text-primary-foreground p-10 text-white shadow-elegant md:p-14">
            <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
            <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-center">
              <div>
                <h3 className="font-display text-3xl font-bold leading-tight md:text-4xl">Ready to build your financial identity?</h3>
                <p className="mt-3 max-w-xl text-white/80">Join millions of Indians using CredTech to unlock fair, explainable credit.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
                <Button asChild size="lg" variant="secondary" className="h-12 rounded-full bg-white text-primary hover:bg-white/90">
                  <Link to="/signup">Create free account <ChevronRight className="ml-1 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10">
                  <Link to="/login">I have an account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
