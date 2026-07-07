import { createFileRoute } from "@tanstack/react-router";
import { Download, Eye, FileText, Lock, Trash2, UploadCloud, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DOCUMENTS } from "@/components/dashboard/data";
import { cn, formatBytes } from "@/lib/utils";
import { useVaultDocs, useUploadDoc, useDeleteDoc } from "@/lib/queries";
import { useRef } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/vault")({
  head: () => ({ meta: [{ title: "Document Vault — CredTech™" }] }),
  component: VaultPage,
});

function VaultPage() {
  const { data: documents, isLoading } = useVaultDocs() as any;
  const uploadDoc = useUploadDoc();
  const deleteDoc = useDeleteDoc();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("doc_type", "Identity"); // default type for UI simplicity
      
      toast.promise(uploadDoc.mutateAsync(formData), {
        loading: 'Uploading document...',
        success: 'Document uploaded successfully',
        error: 'Upload failed',
      });
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Document vault</p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Encrypted · consent-first · lender ready</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground"><Lock className="mr-1 inline h-3.5 w-3.5" />End-to-end encrypted. Only shared with your explicit consent.</p>
        </div>
        <div>
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
          <Button className="rounded-full shadow-glow" onClick={handleUploadClick} disabled={uploadDoc.isPending}>
            {uploadDoc.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-1.5 h-4 w-4" />}
            Upload document
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl border-border/60 bg-card">
        {isLoading ? (
          <div className="py-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <ul className="divide-y divide-border/60">
            {documents?.map((d: any) => (
              <li key={d.id} className="flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent"><FileText className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{d.file_name.split('_').slice(1).join('_')}</p>
                  <p className="text-[11px] text-muted-foreground">{d.doc_type} · {formatBytes(d.file_size_bytes)}</p>
                </div>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                  d.status === "verified" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
                )}>{d.status}</span>
                <div className="ml-1 flex gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" aria-label="Download" onClick={() => window.open(d.download_url, '_blank')}><Download className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-danger hover:text-danger" aria-label="Delete" onClick={() => deleteDoc.mutate(d.id)} disabled={deleteDoc.isPending}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </li>
            ))}
            {(!documents || documents.length === 0) && (
              <li className="p-8 text-center text-sm text-muted-foreground">No documents uploaded yet.</li>
            )}
          </ul>
        )}
      </Card>
    </div>
  );
}
