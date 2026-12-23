"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2 } from "lucide-react";
import { useDialog } from "@/core/ui";

interface DuplicateCharacterButtonProps {
  characterId: string;
  characterName: string;
}

export function DuplicateCharacterButton({
  characterId,
  characterName,
}: DuplicateCharacterButtonProps) {
  const router = useRouter();
  const { toast } = useDialog();
  const [loading, setLoading] = useState(false);

  async function handleDuplicate(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/characters/${characterId}/duplicate`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Não foi possível duplicar.");
        return;
      }
      toast.success(`"${characterName}" duplicado com sucesso!`);
      router.refresh();
    } catch {
      toast.error("Erro ao duplicar personagem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDuplicate}
      disabled={loading}
      title="Duplicar personagem"
      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-[#23272F] transition-all cursor-pointer disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}
