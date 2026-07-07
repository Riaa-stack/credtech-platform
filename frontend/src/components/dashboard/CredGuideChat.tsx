import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Mic, Send, Sparkles, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "ai"; text: string };

const SUGGESTED = [
  "Why is my score 742?",
  "How can I improve?",
  "Which loan is suitable?",
  "Which government scheme should I apply for?",
  "Explain the AI decision.",
  "Explain fraud score.",
];

const ANSWERS: Record<string, string> = {
  "Why is my score 742?":
    "Your CredScore is 742 because you scored strongly on **income stability (+24)**, **savings discipline (+19)** and **verified identity (+15)**. Small pulls: cash withdrawal share and seasonal income variance.",
  "How can I improve?":
    "Push savings to ≥ 30% of income for 30 days (+18 pts), cut cash withdrawals under 10% (+14 pts), and enable Account Aggregator on your secondary bank (+9 pts). Projected: **803**.",
  "Which loan is suitable?":
    "Best fit today: **Women Entrepreneur Loan** — 8.9% p.a., pre-approved up to ₹10L, approval probability 94%. Business Loan is a strong secondary.",
  "Which government scheme should I apply for?":
    "You qualify for **Stand-Up India** (₹10L–₹1Cr greenfield) and **PM Mudra** (up to ₹10L collateral-free). Stand-Up India gives the higher ceiling for your profile.",
  "Explain the AI decision.":
    "The model combined 9 sub-scores. Top positive contributors: income stability, savings, verified identity. Top negatives: cash share, seasonal variance. All contributions are visible in the Explainable AI card.",
  "Explain fraud score.":
    "Fraud risk is **Low (0.4%)**: face liveness passed, no deepfake signal, no SIM-swap, no screen replay. Device and geo signatures match your registered profile.",
};

export function CredGuideChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "ai", text: "Hi! I'm **CredGuide AI**. Ask me anything about your CredScore, loans, or how to improve." },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: 9e9, behavior: "smooth" }); }, [msgs, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setInput("");
    setTimeout(() => {
      const reply = ANSWERS[t] ??
        "Great question. I've noted it — in the live build I'd call the explainability API and answer with your latest signals.";
      setMsgs((m) => [...m, { role: "ai", text: reply }]);
    }, 600);
  };

  return (
    <>
      {/* Launcher */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((o) => !o)}
        aria-label="Open CredGuide AI"
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-elegant transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/60"
      >
        {open ? <ChevronDown className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-24 right-6 z-50 w-[min(92vw,400px)]"
          >
            <Card className="flex h-[600px] max-h-[80vh] flex-col overflow-hidden rounded-3xl border-border bg-card shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-foreground">CredGuide AI</h3>
                    <p className="text-[11px] font-medium text-success">● Online</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 scrollbar-thin">
                {msgs.map((m, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className={cn("flex w-full", m.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {m.role === "ai" && (
                      <div className="mr-2 mt-auto grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                        <Bot className="h-3 w-3" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm",
                        m.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm border border-border bg-background text-foreground"
                      )}
                      dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.+?)\*\*/g, "<strong class='font-semibold'>$1</strong>") }}
                    />
                  </motion.div>
                ))}

                <div className="pt-4">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground text-center">Suggested Questions</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SUGGESTED.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Composer */}
              <div className="border-t border-border bg-muted/10 p-3">
                <form
                  onSubmit={(e) => { e.preventDefault(); send(input); }}
                  className="flex items-center gap-2 rounded-full border border-border bg-background p-1 pr-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/40"
                >
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:text-primary">
                    <Mic className="h-4 w-4" />
                  </Button>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything..."
                    className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    disabled={!input.trim()} 
                    className="h-8 w-8 shrink-0 rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5 -ml-0.5" />
                  </Button>
                </form>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
