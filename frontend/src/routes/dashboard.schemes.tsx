import { createFileRoute } from "@tanstack/react-router";
import { Award, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SCHEMES } from "@/components/dashboard/data";
import { useSchemes } from "@/lib/queries";

export const Route = createFileRoute("/dashboard/schemes")({
  head: () => ({ meta: [{ title: "Government Schemes — CredTech™" }] }),
  component: SchemesPage,
});

function SchemesPage() {
  const { data: schemes, isLoading } = useSchemes() as any;
  
  return (
    <div className="space-y-6 pb-16">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Public capital</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Government schemes matched to you</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">CredTech maps your Financial Identity to central + state schemes, so you never miss subsidised credit.</p>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {schemes?.map((s: any) => (
            <Card key={s.id} className="rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-elegant">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary/15 text-secondary"><Award className="h-5 w-5" /></span>
                <span className="rounded-full border border-border/60 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{s.nodal_ministry}</span>
              </div>
              <p className="mt-3 font-display text-base font-semibold">{s.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.benefit_summary}</p>
              <p className="mt-3 rounded-xl bg-accent px-3 py-2 text-xs"><span className="font-semibold text-foreground">Target · </span>{s.applicable_category_configs}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="h-8 flex-1 rounded-full text-xs">Learn more</Button>
                <Button size="sm" className="h-8 flex-1 rounded-full text-xs" onClick={() => window.open(s.portal_link, '_blank')}>Apply</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
