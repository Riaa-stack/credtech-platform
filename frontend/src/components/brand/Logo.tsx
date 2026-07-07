import { Link } from "@tanstack/react-router";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="CredTech home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
        <span className="absolute inset-0 rounded-xl bg-primary text-primary-foreground opacity-40 blur-md transition group-hover:opacity-70" />
        <svg viewBox="0 0 24 24" className="relative h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 12a8 8 0 0 1 16 0" />
          <path d="M8 12a4 4 0 0 1 8 0" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline gap-0.5 font-display text-[19px] font-semibold tracking-tight">
          CredTech<span className="text-primary">™</span>
        </span>
      )}
    </Link>
  );
}
