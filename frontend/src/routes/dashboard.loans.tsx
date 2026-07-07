import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Filter, Landmark, Search, Loader2, X, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMarketplace } from "@/lib/queries";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/dashboard/loans")({
  head: () => ({ meta: [{ title: "Loan Marketplace — CredTech™" }] }),
  component: LoansPage,
});

function LoansPage() {
  const { data: marketplaceLoans, isLoading } = useMarketplace() as any;
  const [compareList, setCompareList] = useState<any[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const toggleCompare = (loan: any) => {
    if (compareList.find((l) => l.id === loan.id)) {
      setCompareList(compareList.filter((l) => l.id !== loan.id));
    } else {
      if (compareList.length >= 3) {
        toast.error("You can only compare up to 3 loans at a time.");
        return;
      }
      setCompareList([...compareList, loan]);
    }
  };

  const handleApply = (loanName: string) => {
    toast.success(`Application started for ${loanName}.`);
  };

  return (
    <div className="space-y-6 pb-24">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Marketplace</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Loan marketplace, tuned to your identity</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Every offer is scored against your CredScore, cash-flow rhythm, and category. No hidden fees.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search offers, lenders, tenure…" className="rounded-full pl-9" />
        </div>
        <Button variant="outline" className="rounded-full"><Filter className="mr-1 h-4 w-4" /> Filters</Button>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {marketplaceLoans?.map((l: any) => {
            const isSelected = compareList.find((c) => c.id === l.id);
            return (
              <Card key={l.id} className={`group relative overflow-hidden rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-elegant ${isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}>
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent"><Landmark className="h-5 w-5" /></span>
                  <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">{l.eligibility_pct}% approval</span>
                </div>
                <p className="mt-4 font-display text-base font-semibold">{l.name}</p>
                <p className="text-xs text-muted-foreground">Tenure up to {l.tenure_months} months</p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  {[
                    { l: "Eligibility", v: `${l.eligibility_pct}%` },
                    { l: "Interest", v: l.roi },
                    { l: "EMI / mo", v: l.estimated_emi ? `₹${l.estimated_emi.toLocaleString()}` : "—" },
                  ].map((r) => (
                    <div key={r.l} className="rounded-lg border border-border/60 bg-background/60 p-2 text-center">
                      <p className="text-[9px] uppercase tracking-widest text-muted-foreground">{r.l}</p>
                      <p className="mt-0.5 font-num text-xs font-semibold">{r.v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant={isSelected ? "secondary" : "outline"} onClick={() => toggleCompare(l)} className="h-8 flex-1 rounded-full text-xs">
                    {isSelected ? "Added" : "Compare"}
                  </Button>
                  <Button size="sm" onClick={() => handleApply(l.name)} className="h-8 flex-1 rounded-full text-xs shadow-glow bg-primary text-primary-foreground">
                    Apply <ArrowUpRight className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Compare Bottom Bar */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[min(90vw,600px)]"
          >
            <Card className="flex items-center justify-between gap-4 rounded-full border border-primary/20 bg-card p-2 pl-6 shadow-elegant backdrop-blur-lg">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold">{compareList.length} selected for comparison</span>
                <div className="flex -space-x-2">
                  {compareList.map((l, i) => (
                    <span key={i} className="grid h-8 w-8 place-items-center rounded-full border-2 border-card bg-accent text-[10px] font-bold shadow-sm" title={l.name}>
                      {l.name.substring(0, 2).toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setShowCompare(true)} className="rounded-full shadow-glow bg-primary text-primary-foreground">
                  Compare Now <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => setCompareList([])}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    
      {/* Compare Modal */}
      <Dialog open={showCompare} onOpenChange={setShowCompare}>
        <DialogContent className="max-w-3xl rounded-3xl">
          <DialogHeader>
            <DialogTitle>Compare Loan Offers</DialogTitle>
            <DialogDescription>Side-by-side comparison of your selected offers.</DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {compareList.map((loan) => (
              <div key={loan.id} className="rounded-2xl border border-border/60 bg-muted/30 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-lg font-bold text-primary">{loan.bank[0]}</span>
                  <span className="text-sm font-semibold">{loan.bank}</span>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-num font-bold">₹{loan.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Interest</span>
                    <span className="font-num font-bold text-success">{loan.interest}% p.a.</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Tenure</span>
                    <span className="font-num">{loan.tenure_months} months</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-muted-foreground">Processing Fee</span>
                    <span className="font-num">₹{loan.processing_fee.toLocaleString()}</span>
                  </div>
                </div>
                <Button className="mt-6 w-full rounded-full bg-primary text-primary-foreground shadow-glow" onClick={() => { setShowCompare(false); toast.success("Application started for " + loan.bank); setCompareList([]); }}>Select & Apply</Button>
              </div>
            ))}
          </div>
          <DialogFooter className="sm:justify-start">
            <DialogClose asChild>
              <Button type="button" variant="secondary" className="rounded-full">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
