import { createFileRoute } from "@tanstack/react-router";
import { Fingerprint, Link2, Lock, ShieldCheck, User2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { USER } from "@/components/dashboard/data";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({ meta: [{ title: "Profile — CredTech™" }] }),
  component: ProfilePage,
});

const SECTIONS = [
  { key: "personal", title: "Personal details", desc: "Name, DOB, address and category.", Icon: User2 },
  { key: "docs", title: "Documents", desc: "Aadhaar, PAN, Udyam and more.", Icon: Fingerprint },
  { key: "security", title: "Security", desc: "Passwords, 2FA and device sessions.", Icon: ShieldCheck },
  { key: "connected", title: "Connected accounts", desc: "Banks, UPI handles and DigiLocker.", Icon: Link2 },
  { key: "privacy", title: "Privacy", desc: "Who can see what, and for how long.", Icon: Lock },
  { key: "consent", title: "Consent management", desc: "Revoke or renew any permission.", Icon: ShieldCheck },
];

function ProfilePage() {
  return (
    <div className="space-y-6 pb-16">
      <Card className="flex items-center gap-4 rounded-3xl border-border/60 bg-card p-6">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground text-lg font-bold text-white shadow-glow">
          {USER.avatarInitials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold">{USER.name}</p>
          <p className="text-sm text-muted-foreground">{USER.category} · {USER.city}</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
            <ShieldCheck className="h-3 w-3" /> Verified Financial Identity
          </span>
        </div>
        <Button variant="outline" className="rounded-full">Edit profile</Button>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Card key={s.key} className="rounded-2xl border-border/60 bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-elegant">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><s.Icon className="h-5 w-5" /></span>
            <p className="mt-3 font-display text-sm font-semibold">{s.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
            <Button size="sm" variant="outline" className="mt-4 rounded-full text-xs">Manage</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
