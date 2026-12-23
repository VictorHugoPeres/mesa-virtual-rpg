"use client";

import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function MasterLockButton() {
  const router = useRouter();

  async function handleLock() {
    await fetch("/api/auth/master-pin", { method: "DELETE" });
    router.replace("/acesso-mestre");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLock}
      title="Bloquear painel do Mestre"
      className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-lg bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 hover:text-white transition-colors cursor-pointer"
    >
      <Lock className="w-3.5 h-3.5 text-zinc-400" />
      <span className="hidden sm:inline">Bloquear</span>
    </button>
  );
}
