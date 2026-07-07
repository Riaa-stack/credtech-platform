import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { ShieldHalf, LogOut, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/components/bank/shared";
import {
  ADMIN_KPIS, ADMIN_OFFICERS, ADMIN_PRODUCTS, ADMIN_BANKS, ADMIN_MODELS,
  ADMIN_CATEGORIES, AUDIT_LOGS, ADMIN_SYSTEM, RISK_DISTRIBUTION, FRAUD_CASES,
} from "@/lib/bank-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "@/lib/auth";
import { 
  useAdminKpis, useAdminOfficers, useAdminProducts, useAdminBanks, useAdminModels,
  useAdminCategories, useAdminAuditLogs, useAdminSystem, useAdminFraud 
} from "@/lib/queries";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — CredTech Control Center" }] }),
  component: AdminDashboard,
});

const tooltipStyle = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--color-foreground)",
};

function statusBadge(s: string) {
  if (["Active", "Live"].includes(s)) return "bg-success/15 text-success";
  if (["Pending", "On Leave", "Beta", "Draft"].includes(s)) return "bg-warning/15 text-warning";
  return "bg-muted text-muted-foreground";
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { admin, logoutAdmin } = useAdminAuth();

  const { data: kpis } = useAdminKpis() as any;
  const { data: officers = [] } = useAdminOfficers() as any;
  const { data: products = [] } = useAdminProducts() as any;
  const { data: banks = [] } = useAdminBanks() as any;
  const { data: models = [] } = useAdminModels() as any;
  const { data: categories = [] } = useAdminCategories() as any;
  const { data: auditLogs = [] } = useAdminAuditLogs() as any;
  const { data: systemData = [] } = useAdminSystem() as any;
  const { data: fraudData } = useAdminFraud() as any;

  const handleLogout = () => {
    logoutAdmin();
    navigate({ to: "/admin-login" });
  };

  const kpiList = kpis ? [
    { label: "Total Applications", value: kpis.total_applications, accent: "primary" as const },
    { label: "Approved Loans", value: kpis.approved, accent: "success" as const },
    { label: "Total Officers", value: kpis.total_officers, accent: "warning" as const },
    { label: "Total Borrowers", value: kpis.total_borrowers, accent: "danger" as const },
  ] : [];

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow"><ShieldHalf className="h-4 w-4" /></span>
            <div className="leading-none">
              <p className="font-display text-sm font-bold">CredTech Control Center</p>
              <p className="text-[11px] text-muted-foreground">{admin?.name ?? "Administrator"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" className="rounded-full" onClick={handleLogout}>
              <LogOut className="mr-1.5 h-3.5 w-3.5" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-8 px-4 py-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Overview</p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">System administration</h1>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpiList.map((k, i) => <StatCard key={k.label} label={k.label} value={k.value} accent={k.accent} i={i} />)}
        </div>

        <Tabs defaultValue="officers">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-muted p-1">
            {[
              ["officers", "Officers"], ["products", "Loan Products"], ["banks", "Banks"],
              ["models", "AI Models"], ["categories", "Categories"], ["audit", "Audit Logs"],
              ["system", "System Analytics"], ["fraud", "Fraud Analytics"],
            ].map(([v, l]) => (
              <TabsTrigger key={v} value={v} className="rounded-xl text-xs data-[state=active]:bg-card data-[state=active]:shadow">{l}</TabsTrigger>
            ))}
          </TabsList>

          {/* Officers */}
          <TabsContent value="officers" className="mt-5">
            <TableCard title="Manage Officers" onAdd="Add officer" columns={["Officer", "Branch", "Role", "Status"]}>
              {officers.map((o: any) => (
                <TableRow key={o.id} className="border-b border-border/60 last:border-0">
                  <TableCell><p className="font-medium">{o.name}</p><p className="text-[11px] text-muted-foreground">{o.employee_id}</p></TableCell>
                  <TableCell className="text-sm">{o.branch_name ?? "Head Office"}</TableCell>
                  <TableCell className="text-sm">{o.role}</TableCell>
                  <TableCell><Badge className={cn("rounded-full", statusBadge(o.status))}>{o.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableCard>
          </TabsContent>

          {/* Products */}
          <TabsContent value="products" className="mt-5">
            <TableCard title="Manage Loan Products" onAdd="Add product" columns={["Product", "Interest Range", "Max Amount", "Status"]}>
              {products.map((p: any) => (
                <TableRow key={p.id} className="border-b border-border/60 last:border-0">
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="font-num text-sm">{p.interest_rate_range}</TableCell>
                  <TableCell className="font-num text-sm">{p.max_amount}</TableCell>
                  <TableCell><Badge className={cn("rounded-full", statusBadge(p.is_active ? "Active" : "Inactive"))}>{p.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableCard>
          </TabsContent>

          {/* Banks */}
          <TabsContent value="banks" className="mt-5">
            <TableCard title="Manage Banks" onAdd="Add bank" columns={["Bank", "Code", "Status"]}>
              {banks.map((b: any) => (
                <TableRow key={b.id} className="border-b border-border/60 last:border-0">
                  <TableCell className="font-medium">{b.name}</TableCell>
                  <TableCell className="font-num text-sm">{b.bank_code}</TableCell>
                  <TableCell><Badge className={cn("rounded-full", statusBadge(b.is_active ? "Active" : "Inactive"))}>{b.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableCard>
          </TabsContent>

          {/* Models */}
          <TabsContent value="models" className="mt-5">
            <TableCard title="Manage AI Models" onAdd="Deploy model" columns={["Model", "Type", "Status"]}>
              {models.map((m: any) => (
                <TableRow key={m.id} className="border-b border-border/60 last:border-0">
                  <TableCell><p className="font-medium">{m.model_name}</p><p className="text-[11px] text-muted-foreground">{m.version}</p></TableCell>
                  <TableCell className="text-sm">{m.model_type}</TableCell>
                  <TableCell><Badge className={cn("rounded-full", statusBadge(m.is_active ? "Active" : "Inactive"))}>{m.is_active ? "Active" : "Inactive"}</Badge></TableCell>
                </TableRow>
              ))}
            </TableCard>
          </TabsContent>

          <TabsContent value="categories" className="mt-5">
            <Card className="rounded-2xl border-border/60 bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold">Manage Categories</h3>
                <Button size="sm" className="rounded-full" onClick={() => toast.success("Category added.")}><Plus className="mr-1 h-3.5 w-3.5" /> Add category</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c: any) => (
                  <span key={c.slug} className="rounded-full border border-border/60 bg-background/60 px-3 py-1.5 text-sm">{c.slug}</span>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="audit" className="mt-5">
            <Card className="rounded-2xl border-border/60 bg-card p-5">
              <h3 className="mb-4 font-display text-sm font-semibold">Audit Logs</h3>
              <ol className="space-y-3">
                {auditLogs.map((l: any) => (
                  <li key={l.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3">
                    <div><p className="text-sm font-medium">{l.action}</p><p className="text-[11px] text-muted-foreground">by {l.actor}</p></div>
                    <span className="text-[11px] text-muted-foreground">{new Date(l.when).toLocaleString()}</span>
                  </li>
                ))}
              </ol>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="mt-5">
            <Card className="rounded-2xl border-border/60 bg-card p-4">
              <p className="font-display text-sm font-semibold">System Analytics</p>
              <p className="mb-2 text-[11px] text-muted-foreground">API requests · last 7 days</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={systemData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs><linearGradient id="sys" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="requests" stroke="var(--color-primary)" fill="url(#sys)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="fraud" className="mt-5">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="rounded-2xl border-border/60 bg-card p-4">
                <p className="font-display text-sm font-semibold">Risk Distribution</p>
                <p className="mb-2 text-[11px] text-muted-foreground">Portfolio-wide</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={fraudData?.risk_distribution || RISK_DISTRIBUTION} dataKey="count" nameKey="band" innerRadius={50} outerRadius={80} paddingAngle={2}>
                        {(fraudData?.risk_distribution || RISK_DISTRIBUTION).map((e: any, idx: number) => {
                          const colors = ["var(--color-success)", "var(--color-primary)", "var(--color-warning)", "var(--color-danger)"];
                          return <Cell key={e.band || e.name} fill={colors[idx % colors.length]} />;
                        })}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card className="rounded-2xl border-border/60 bg-card p-4">
                <p className="font-display text-sm font-semibold">Fraud Exposure Focus</p>
                <p className="mb-2 text-[11px] text-muted-foreground">High risk accounts</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={fraudData?.top_fraud_cases || FRAUD_CASES} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border)" />
                      <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={11} />
                      <YAxis type="category" dataKey={fraudData?.top_fraud_cases ? "application_id" : "id"} stroke="var(--color-muted-foreground)" fontSize={11} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey={fraudData?.top_fraud_cases ? "fraud_exposure" : "risk"} radius={[0, 4, 4, 0]} fill="var(--color-danger)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export function TableCard({ title, onAdd, columns, children }: { title: string; onAdd: string; columns: string[]; children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden rounded-2xl border-border/60 bg-card">
      <div className="flex items-center justify-between border-b border-border/60 p-5">
        <h3 className="font-display text-sm font-semibold">{title}</h3>
        <Button size="sm" className="rounded-full"><Plus className="mr-1 h-3.5 w-3.5" /> {onAdd}</Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow className="border-border/60">{columns.map((c) => <TableHead key={c}>{c}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{children}</TableBody>
        </Table>
      </div>
    </Card>
  );
}
