import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { LanguageSelector } from "@/components/brand/LanguageSelector";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", hash: "#home" },
  { label: "Features", hash: "#features" },
  { label: "How it Works", hash: "#how" },
  { label: "Technology", hash: "#tech" },
  { label: "Partners", hash: "#partners" },
  { label: "FAQ", hash: "#faq" },
  { label: "About", hash: "#about" },
  { label: "Contact", hash: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all", scrolled ? "py-2" : "py-4")}>
      <div className="mx-auto max-w-7xl px-4">
        <nav
          className={cn(
            "flex items-center justify-between gap-4 rounded-2xl border border-transparent px-3 py-2 transition-all",
            scrolled && "glass border-border/60 shadow-elegant"
          )}
        >
          <Logo />
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={`/${l.hash}`}
                  className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden items-center gap-1 md:flex">
            <LanguageSelector />
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm" className="rounded-full">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full shadow-glow">
              <Link to="/signup">Get Started</Link>
            </Button>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <Button variant="ghost" size="icon" aria-label="Menu" onClick={() => setOpen((v) => !v)}>
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </nav>

        {open && (
          <div className="mt-2 rounded-2xl glass border-border/60 p-4 shadow-elegant md:hidden">
            <ul className="grid gap-1">
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <a onClick={() => setOpen(false)} href={`/${l.hash}`} className="block rounded-lg px-3 py-2 text-sm hover:bg-accent">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              <Button asChild variant="outline" className="flex-1 rounded-full">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild className="flex-1 rounded-full">
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
