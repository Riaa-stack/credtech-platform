import { motion } from "framer-motion";
import { ShieldCheck, Cpu, Waves } from "lucide-react";

export function HeroVisual() {
  return (
    <div className="relative aspect-square w-full max-w-[560px]">
      {/* Mesh background */}
      <div aria-hidden className="absolute -inset-8 mesh-bg" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-8 w-[86%] -translate-x-1/2 rounded-3xl glass border border-border/60 p-5 shadow-elegant"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">CredScore™</p>
            <p className="font-display text-4xl font-bold gradient-text font-num">784</p>
          </div>
          <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">Excellent</span>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
          <motion.div initial={{ width: 0 }} animate={{ width: "82%" }} transition={{ duration: 1.4, delay: 0.5, ease: "easeOut" }} className="h-full rounded-full bg-primary text-primary-foreground" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { l: "Behaviour", v: "A+" },
            { l: "Alt Data", v: "B+" },
            { l: "Identity", v: "A" },
          ].map((x) => (
            <div key={x.l} className="rounded-xl bg-accent/60 px-2 py-2">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{x.l}</p>
              <p className="font-num text-sm font-semibold">{x.v}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Floating cards */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="absolute -left-2 top-1/2 flex items-center gap-2.5 rounded-2xl glass border border-border/60 px-3.5 py-2.5 shadow-elegant"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] text-muted-foreground">Aadhaar verified</p>
          <p className="text-xs font-semibold">In 4.2s</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="absolute -right-2 bottom-24 flex items-center gap-2.5 rounded-2xl glass border border-border/60 px-3.5 py-2.5 shadow-elegant"
      >
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary/15 text-secondary">
          <Cpu className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[11px] text-muted-foreground">Explainable AI</p>
          <p className="text-xs font-semibold">12 factors</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl glass border border-border/60 px-4 py-3 shadow-elegant"
      >
        <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-success/15 text-success">
          <Waves className="h-4 w-4" />
          <span className="absolute inset-0 animate-ping rounded-lg bg-success/20" />
        </span>
        <div>
          <p className="text-[11px] text-muted-foreground">Loan offer matched</p>
          <p className="text-xs font-semibold">₹85,000 · 11.4% APR</p>
        </div>
      </motion.div>
    </div>
  );
}
