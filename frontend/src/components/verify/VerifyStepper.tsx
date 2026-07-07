import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { VERIFY_STEPS, type VerifyStepId } from "./data";
import { cn } from "@/lib/utils";

export function VerifyStepper({ current, onJump }: { current: VerifyStepId; onJump?: (id: VerifyStepId) => void }) {
  const currentIdx = VERIFY_STEPS.findIndex((s) => s.id === current);
  return (
    <div className="glass rounded-2xl border border-border/60 p-3 shadow-elegant">
      <ol className="flex flex-wrap items-center gap-1.5">
        {VERIFY_STEPS.map((s, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <li key={s.id}>
              <button
                onClick={() => onJump?.(s.id)}
                className={cn(
                  "group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition",
                  done && "border-success/40 bg-success/10 text-success",
                  active && "border-primary/40 bg-primary/10 text-primary",
                  !done && !active && "border-border/60 text-muted-foreground hover:bg-accent"
                )}
              >
                <span className={cn("grid h-4 w-4 place-items-center rounded-full text-[10px] font-num",
                  done ? "bg-success text-white" : active ? "bg-primary text-white" : "bg-muted"
                )}>
                  {done ? <Check className="h-2.5 w-2.5" /> : i + 1}
                </span>
                {s.label}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={false}
          animate={{ width: `${((currentIdx + 1) / VERIFY_STEPS.length) * 100}%` }}
          transition={{ duration: 0.4 }}
          className="h-full rounded-full bg-primary text-primary-foreground"
        />
      </div>
    </div>
  );
}
