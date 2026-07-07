import { motion } from "framer-motion";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Accent = "primary" | "success" | "warning" | "secondary";

const ACCENT: Record<Accent, { bg: string; text: string; stroke: string; fill: string }> = {
  primary: { bg: "bg-primary/10", text: "text-primary", stroke: "var(--color-primary)", fill: "var(--color-primary)" },
  success: { bg: "bg-success/10", text: "text-success", stroke: "var(--color-success)", fill: "var(--color-success)" },
  warning: { bg: "bg-warning/10", text: "text-warning", stroke: "var(--color-warning)", fill: "var(--color-warning)" },
  secondary: { bg: "bg-secondary/15", text: "text-secondary", stroke: "var(--color-secondary)", fill: "var(--color-secondary)" },
};

export function KPICard({
  label, value, desc, trend, Icon, accent = "primary", sparkline,
}: {
  label: string; value: string; desc?: string; trend?: string; Icon: LucideIcon;
  accent?: Accent; sparkline?: number[];
}) {
  const a = ACCENT[accent];
  const data = (sparkline ?? []).map((v, i) => ({ i, v }));
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    // Simple number-counter for numeric values
    const n = Number(String(value).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(n) || n === 0) { setDisplay(value); return; }
    const suffix = String(value).replace(/[\d.,]/g, "");
    let cur = 0;
    const step = Math.max(1, Math.round(n / 24));
    const id = setInterval(() => {
      cur = Math.min(n, cur + step);
      setDisplay(`${cur.toLocaleString("en-IN")}${suffix}`);
      if (cur >= n) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, [value]);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card className="group relative overflow-hidden rounded-2xl border-border/60 bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-elegant">
        <div className="flex items-start justify-between">
          <span className={cn("grid h-9 w-9 place-items-center rounded-xl", a.bg, a.text)}>
            <Icon className="h-4 w-4" />
          </span>
          {trend && (
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", a.bg, a.text)}>
              <ArrowUpRight className="h-3 w-3" /> {trend}
            </span>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">{label}</p>
        <p className="font-display text-2xl font-bold font-num tracking-tight">{display}</p>
        {desc && <p className="mt-0.5 text-[11px] text-muted-foreground">{desc}</p>}
        {data.length > 0 && (
          <div className="mt-3 h-10 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id={`spk-${label}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={a.fill} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={a.fill} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke={a.stroke} strokeWidth={1.8} fill={`url(#spk-${label})`} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
