import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { SectionTitle, riskClass, verifyClass } from "@/components/bank/shared";
import { APPLICATIONS, inr, type Application } from "@/lib/bank-data";
import { cn } from "@/lib/utils";

import { useOfficerQueue } from "@/lib/queries";

export const Route = createFileRoute("/officer/queue")({
  component: QueuePage,
});

type SortKey = "score" | "requested_amount" | "applicant_name";
const PAGE_SIZE = 6;

function QueuePage() {
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState("all");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [asc, setAsc] = useState(false);
  const [page, setPage] = useState(1);

  const { data: queueData = [], isLoading } = useOfficerQueue({ risk_band: risk === "all" ? "" : risk.toUpperCase() });

  const filtered = useMemo(() => {
    let list = (queueData as any[]).filter((a) =>
      (q === "" || `${a.applicant_name} ${a.application_id} ${a.borrower_category}`.toLowerCase().includes(q.toLowerCase())),
    );
    list = [...list].sort((a, b) => {
      const va = a[sortKey] ?? 0;
      const vb = b[sortKey] ?? 0;
      const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
      return asc ? cmp : -cmp;
    });
    return list;
  }, [queueData, q, sortKey, asc]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setAsc((v) => !v);
    else { setSortKey(k); setAsc(false); }
    setPage(1);
  };

  return (
    <div className="space-y-6 pb-12">
      <SectionTitle eyebrow="Application queue" title="Review pending applications" />

      <Card className="rounded-3xl border-border/60 bg-card p-4 shadow-elegant sm:p-5">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search applicant, ID, city…" className="rounded-full pl-9" />
          </div>
          <Select value={risk} onValueChange={(v) => { setRisk(v); setPage(1); }}>
            <SelectTrigger className="w-40 rounded-full"><SelectValue placeholder="Risk" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All risk levels</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortKey} onValueChange={(v) => { setSortKey(v as SortKey); setPage(1); }}>
            <SelectTrigger className="w-44 rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="credScore">Sort: CredScore</SelectItem>
              <SelectItem value="amount">Sort: Loan Amount</SelectItem>
              <SelectItem value="applicant">Sort: Applicant</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/60">
                <TableHead>Applicant</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>
                  <button onClick={() => toggleSort("amount")} className="inline-flex items-center gap-1 hover:text-foreground">Loan Amount <ArrowUpDown className="h-3 w-3" /></button>
                </TableHead>
                <TableHead>
                  <button onClick={() => toggleSort("credScore")} className="inline-flex items-center gap-1 hover:text-foreground">CredScore <ArrowUpDown className="h-3 w-3" /></button>
                </TableHead>
                <TableHead>Risk</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a: any, i) => (
                <motion.tr
                  key={a.application_id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-border/60 last:border-0"
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground text-[11px] font-bold text-white">{a.applicant_name?.substring(0, 2).toUpperCase()}</span>
                      <div>
                        <p className="text-sm font-semibold">{a.applicant_name}</p>
                        <p className="text-[11px] text-muted-foreground">{a.application_id?.substring(0, 8)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{a.borrower_category}</TableCell>
                  <TableCell className="font-num text-sm font-semibold">{a.requested_amount ? inr(a.requested_amount) : "N/A"}</TableCell>
                  <TableCell className="font-num text-sm font-semibold">{a.score ?? "Pending"}</TableCell>
                  <TableCell><Badge className={cn("rounded-full", riskClass(a.risk_band ?? "PENDING"))}>{a.risk_band ?? "Pending"}</Badge></TableCell>
                  <TableCell><Badge className={cn("rounded-full", verifyClass(a.status === "approved" ? "Full KYC" : "Docs Pndg"))}>{a.status === "approved" ? "Verified" : "Pending"}</Badge></TableCell>
                  <TableCell>
                    <span className={cn("text-xs font-semibold", a.requires_human_review ? "text-danger" : "text-success")}>{a.requires_human_review ? "High" : "Low"}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline" className="rounded-full">
                      <Link to="/officer/applications/$id" params={{ id: a.application_id }}><Eye className="mr-1 h-3.5 w-3.5" /> Open</Link>
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">No applications match your filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Showing {rows.length} of {filtered.length} applications</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" disabled={current <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="font-num text-sm">{current} / {pages}</span>
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" disabled={current >= pages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
