import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CheckCircle2, XCircle, FileQuestion, MessageSquare, ShieldCheck, Sparkles, BellRing,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/bank/shared";
import { BANK_NOTIFICATIONS } from "@/lib/bank-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/officer/notifications")({
  component: NotificationsPage,
});

const CONFIG = {
  approved: { Icon: CheckCircle2, cls: "bg-success/15 text-success" },
  rejected: { Icon: XCircle, cls: "bg-danger/15 text-danger" },
  docs: { Icon: FileQuestion, cls: "bg-warning/15 text-warning" },
  comment: { Icon: MessageSquare, cls: "bg-primary/15 text-primary" },
  verify: { Icon: ShieldCheck, cls: "bg-secondary/15 text-secondary" },
  ai: { Icon: Sparkles, cls: "bg-primary/15 text-primary" },
} as const;

function NotificationsPage() {
  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <SectionTitle eyebrow="Notification center" title="Recent activity" />
        <Button variant="outline" size="sm" className="rounded-full"><BellRing className="mr-1.5 h-3.5 w-3.5" /> Mark all read</Button>
      </div>

      <div className="space-y-3">
        {BANK_NOTIFICATIONS.map((n, i) => {
          const c = CONFIG[n.kind];
          return (
            <motion.div key={n.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="flex items-start gap-3 rounded-2xl border-border/60 bg-card p-4 transition hover:shadow-elegant">
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", c.cls)}><c.Icon className="h-4.5 w-4.5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-semibold">{n.title}</p>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{n.when}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
