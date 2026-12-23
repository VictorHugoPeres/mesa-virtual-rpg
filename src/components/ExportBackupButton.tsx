"use client";

import { Download } from "lucide-react";
import { useDialog } from "@/core/ui";

interface ExportBackupButtonProps {
  campaignId: string;
  campaignName?: string;
  compact?: boolean;
}

export function ExportBackupButton({
  campaignId,
  campaignName,
  compact = false,
}: ExportBackupButtonProps) {
  const { toast } = useDialog();

  async function handleExport(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    try {
      const res = await fetch(`/api/campaigns/${campaignId}/export`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Não foi possível exportar o backup.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      a.href = url;
      a.download = match?.[1] || `d20-backup-${campaignId}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(
        campaignName
          ? `Backup de "${campaignName}" baixado!`
          : "Backup da campanha baixado!"
      );
    } catch {
      toast.error("Erro ao gerar arquivo de backup.");
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleExport}
        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-[#23272F] transition-all cursor-pointer"
        title="Exportar backup (.json)"
      >
        <Download className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-zinc-200 hover:text-white transition-all shadow-xs cursor-pointer"
      title="Exportar backup completo da campanha em .json"
    >
      <Download className="w-3.5 h-3.5 text-zinc-400" />
      <span className="hidden sm:inline">Backup</span>
    </button>
  );
}
