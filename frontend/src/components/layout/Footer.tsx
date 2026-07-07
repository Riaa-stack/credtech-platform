import { Logo } from "@/components/brand/Logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Github, Linkedin, Twitter, Instagram, ShieldCheck } from "lucide-react";

const groups = [
  { title: "Product", links: ["Features", "Technology", "Pricing", "Partners", "Security"] },
  { title: "Company", links: ["About", "Careers", "Press", "Blog", "Contact"] },
  { title: "Legal", links: ["Privacy", "Terms", "RBI Compliance", "Data Consent", "Grievance"] },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border/60 bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Building financial identity for every Indian — through explainable AI, alternative data, and consented financial behaviour.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-success" />
              RBI-aligned · ISO 27001 · SOC 2 Type II
            </div>
            <form className="mt-5 flex max-w-sm gap-2" onSubmit={(e) => e.preventDefault()}>
              <Input type="email" placeholder="you@company.in" className="rounded-full" />
              <Button className="rounded-full">Subscribe</Button>
            </form>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="font-display text-sm font-semibold">{g.title}</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {g.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="transition hover:text-foreground">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border/60 pt-6 md:flex-row md:items-center">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} CredTech Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-1 text-muted-foreground">
            {[Twitter, Linkedin, Github, Instagram].map((Icon, i) => (
              <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-accent hover:text-foreground">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
