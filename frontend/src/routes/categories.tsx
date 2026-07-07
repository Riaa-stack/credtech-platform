import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { GraduationCap, Store, Bike, Briefcase, User2, Building2, Wheat, Laptop, Sprout, ArrowLeft, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fadeUp } from "@/components/motion/primitives";

export const CATEGORIES = [
  { slug: "student", label: "Student", Icon: GraduationCap, desc: "College ID, DigiLocker & scholarship-based verification.", tint: "primary" },
  { slug: "street-vendor", label: "Street Vendor", Icon: Store, desc: "UPI QR, vendor certificate & geo-verified income.", tint: "warning" },
  { slug: "gig-worker", label: "Gig Worker", Icon: Bike, desc: "Platform earnings, ratings & completed orders.", tint: "secondary" },
  { slug: "employee", label: "Employee", Icon: Briefcase, desc: "Salary account, PF & offer letter based flow.", tint: "primary" },
  { slug: "self-employed", label: "Self Employed", Icon: User2, desc: "Invoices, UPI trade & vendor payment history.", tint: "secondary" },
  { slug: "msme", label: "MSME", Icon: Building2, desc: "GST, current account & Udyam registration.", tint: "success" },
  { slug: "farmer", label: "Farmer", Icon: Wheat, desc: "Land record, crop details & PM-Kisan proof.", tint: "success" },
  { slug: "freelancer", label: "Freelancer", Icon: Laptop, desc: "Client invoices, retainers & digital payments.", tint: "secondary" },
  { slug: "women-entrepreneur", label: "Women Entrepreneur", Icon: Sprout, desc: "Priority-sector benefits, SHG & business proof.", tint: "primary" },
] as const;

export type CategorySlug = typeof CATEGORIES[number]["slug"];

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Choose your profile — CredTech™" }] }),
  component: Categories,
});

const TINT: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  secondary: "bg-secondary/15 text-secondary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/20 text-warning",
};

function Categories() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Logo />
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link to="/welcome"><ArrowLeft className="mr-1 h-4 w-4" />Back</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Step 1 of 3</p>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl md:text-5xl">Which best describes you?</h1>
          <p className="mt-3 text-muted-foreground">CredTech adapts the entire verification flow to your borrower profile — you'll only provide what's relevant.</p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c.slug} variants={fadeUp} initial="hidden" animate="show" custom={i}>
              <Link to="/onboarding/$slug" params={{ slug: c.slug }} className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-3xl">
                <Card className="group relative h-full overflow-hidden rounded-3xl border-border/60 bg-card p-6 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-elegant">
                  <div aria-hidden className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/10 blur-2xl opacity-0 transition group-hover:opacity-100" />
                  <div className="flex items-start justify-between">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TINT[c.tint]}`}>
                      <c.Icon className="h-6 w-6" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold">{c.label}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{c.desc}</p>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground">Not sure? Pick the closest — you can change it any time.</p>
      </main>
    </div>
  );
}
