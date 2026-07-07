import { createFileRoute } from "@tanstack/react-router";
import { Bell, Globe, Lock, Palette, ShieldCheck, Trash2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useSettings, useUpdateSettings, useDeleteAccount } from "@/lib/queries";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({ meta: [{ title: "Settings — CredTech™" }] }),
  component: SettingsPage,
});

function Row({ Icon, title, desc, control }: any) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      {control}
    </div>
  );
}

function SettingsPage() {
  const { data: settings, isLoading } = useSettings() as any;
  const updateSettings = useUpdateSettings();
  const deleteAccount = useDeleteAccount();

  const handleToggle = (key: string, checked: boolean) => {
    updateSettings.mutate({ [key]: checked });
  };

  if (isLoading) {
    return <div className="p-12 text-center text-muted-foreground"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div>;
  }

  const s = settings || { notifications_enabled: true, data_sharing_consent: true, mfa_enabled: false };

  return (
    <div className="space-y-6 pb-16">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Settings</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Preferences & controls</h1>
      </div>

      <div className="space-y-3">
        <Row Icon={Palette} title="Theme" desc="Auto-switches with your device." control={<Button size="sm" variant="outline" className="rounded-full">System</Button>} />
        <Row Icon={Globe} title="Language" desc="Interface and AI responses." control={<Button size="sm" variant="outline" className="rounded-full">English</Button>} />
        <Row Icon={Bell} title="Notifications" desc="Loan updates, AI suggestions, security." control={<Switch checked={s.notifications_enabled} onCheckedChange={(v) => handleToggle('notifications_enabled', v)} />} />
        <Row Icon={Lock} title="Privacy" desc="Control what lenders can request." control={<Switch checked={s.data_sharing_consent} onCheckedChange={(v) => handleToggle('data_sharing_consent', v)} />} />
        <Row Icon={ShieldCheck} title="Security" desc="2FA, biometric unlock, session timeouts." control={<Switch checked={s.mfa_enabled} onCheckedChange={(v) => handleToggle('mfa_enabled', v)} />} />
        <Card className="flex items-center gap-4 rounded-2xl border-danger/40 bg-danger/5 p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-danger/15 text-danger"><Trash2 className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Delete account</p>
            <p className="text-xs text-muted-foreground">Permanently erase your identity, documents and history.</p>
          </div>
          <Button size="sm" variant="destructive" className="rounded-full" onClick={() => deleteAccount.mutate()} disabled={deleteAccount.isPending}>Delete</Button>
        </Card>
      </div>
    </div>
  );
}
