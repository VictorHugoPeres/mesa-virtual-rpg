"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2 } from "lucide-react";
import { useDialog } from "@/core/ui";

export function ImportCampaignButton() {
  const router = useRouter();
  const { toast } = useDialog();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await fetch("/api/campaigns/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(json),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Falha ao importar backup.");
        return;
      }
      toast.success(`Campanha "${data.campaign?.name}" importada com sucesso!`);
      router.refresh();
    } catch {
      toast.error("Arquivo inválido. Selecione um backup .json gerado pelo D20.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={loading}
        onClick={() => fileRef.current?.click()}
        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
        title="Importar campanha a partir de arquivo .json"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-400" />
        ) : (
          <Upload className="w-3.5 h-3.5 text-zinc-400" />
        )}
        <span className="hidden sm:inline">Importar Backup</span>
      </button>
    </>
  );
}
