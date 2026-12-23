"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, ArrowRight } from "lucide-react";

interface MasterPinFormProps {
  nextPath: string;
}

export function MasterPinForm({ nextPath }: MasterPinFormProps) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pin.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/master-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "PIN incorreto.");
        return;
      }
      const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Erro de conexão ao validar o PIN.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm p-6 rounded-2xl bg-[#14161A] border border-[#23272F] shadow-2xl space-y-4"
    >
      <div className="text-center space-y-1">
        <div className="w-10 h-10 mx-auto rounded-xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="text-base font-bold text-zinc-100">Acesso do Mestre</h1>
        <p className="text-xs text-zinc-400">
          Digite o PIN configurado em <code className="text-zinc-300">MASTER_PIN</code> para desbloquear o painel.
        </p>
      </div>

      {error && (
        <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-800/60 text-xs text-rose-300 text-center">
          {error}
        </div>
      )}

      <input
        type="password"
        inputMode="numeric"
        autoFocus
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        placeholder="Digite o PIN"
        className="w-full h-11 px-4 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center text-lg tracking-widest font-mono text-zinc-100 placeholder:text-zinc-600 placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:border-rose-500"
      />

      <button
        type="submit"
        disabled={loading || !pin.trim()}
        className="w-full h-10 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
        {loading ? "Validando..." : "Desbloquear"}
      </button>
    </form>
  );
}
