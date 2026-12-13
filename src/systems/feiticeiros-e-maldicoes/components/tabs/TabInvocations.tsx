"use client";

import { useState } from "react";
import { FMCharacterData, getMaxActiveInvocations } from "@/systems/feiticeiros-e-maldicoes";
import { useDialog } from "@/core/ui";
import { InvocationCard, InvocationItem } from "./invocations/InvocationCard";
import { GuidedInvocationModal } from "./invocations/GuidedInvocationModal";
import { InvocationCatalogModal } from "./invocations/InvocationCatalogModal";
import { useInvocationActions } from "./invocations/useInvocationActions";
import { Ghost, Plus, Sparkles, BookOpen, Info } from "lucide-react";

interface TabInvocationsProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
  characterName?: string;
  characterId?: string;
  campaignId?: string;
}

export function TabInvocations({
  data,
  onChange,
  characterName,
  characterId,
  campaignId,
}: TabInvocationsProps) {
  const { confirm, toast } = useDialog();
  const [isGuidedOpen, setIsGuidedOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const invocations = data.invocations || [];
  const activeCount = invocations.filter((inv: any) => inv.isActive).length;
  const maxActive = getMaxActiveInvocations(data.specialization, data.level);

  const {
    handleAddQuick,
    handleImportPreset,
    handleToggleSummon,
    handleRestoreExorcised,
    handleSendToCombat,
  } = useInvocationActions(data, onChange, toast, characterName, characterId, campaignId, confirm);

  function handleSpendOwnerPe(amount: number, reason: string): boolean {
    const current = data.energy?.current ?? 0;
    if (current < amount) {
      toast.warning(`PE insuficiente para ${reason}: requer ${amount} PE, você tem ${current}.`);
      return false;
    }
    onChange((prev) => ({
      ...prev,
      energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - amount) },
    }));
    return true;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
                <Ghost className="w-5 h-5 text-rose-400" />
                Shikigamis, Marionetes & Maldições ({invocations.length})
              </h3>
              <span
                className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                  activeCount > maxActive
                    ? "bg-amber-950/60 text-amber-300 border-amber-800/50"
                    : "bg-emerald-950/50 text-emerald-300 border-emerald-800/40"
                }`}
              >
                Em Campo: {activeCount} / {maxActive}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              Comandos em Combate: Ação Comum = Ação Complexa • Ação Bônus = Ação Simples • Ação Livre = Mover todas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCatalogOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-zinc-200 transition-all cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-zinc-400" /> 🐺 Catálogo Pronto
            </button>

            <button
              type="button"
              onClick={() => setIsGuidedOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" /> ✨ Nova Invocação Guiada (v2.5)
            </button>

            <button
              type="button"
              onClick={handleAddQuick}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-zinc-400" /> Rápido
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Invocações */}
      {invocations.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-[#14161A] border border-[#23272F]">
          <Ghost className="w-10 h-10 mx-auto mb-2 text-zinc-600" />
          <p className="text-sm text-zinc-300 font-medium">Nenhuma invocação cadastrada.</p>
          <p className="text-xs text-zinc-500 mt-1">
            Use o <strong>Catálogo Pronto</strong> (Dez Sombras, Rika, Garuda...) ou a <strong>Nova Invocação Guiada</strong>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {invocations.map((inv, idx) => (
            <InvocationCard
              key={inv.id || idx}
              inv={inv as unknown as InvocationItem}
              idx={idx}
              ownerLevel={data.level}
              characterName={characterName}
              characterId={characterId}
              campaignId={campaignId}
              onSpendPe={handleSpendOwnerPe}
              onUpdate={(i, updater) => {
                onChange((prev) => {
                  const list = [...prev.invocations];
                  list[i] = updater(list[i] as unknown as InvocationItem) as any;
                  return { ...prev, invocations: list };
                });
              }}
              onRemove={(i) => {
                onChange((prev) => ({
                  ...prev,
                  invocations: prev.invocations.filter((_, index) => index !== i),
                }));
              }}
              onToggleSummon={handleToggleSummon}
              onRestoreExorcised={handleRestoreExorcised}
              onSendToCombat={campaignId ? handleSendToCombat : undefined}
            />
          ))}
        </div>
      )}

      <GuidedInvocationModal
        isOpen={isGuidedOpen}
        onClose={() => setIsGuidedOpen(false)}
        ownerLevel={data.level}
        onCreateInvocation={(newInv) => {
          onChange((prev) => ({
            ...prev,
            invocations: [...prev.invocations, newInv as any],
          }));
          toast.success(`"${newInv.name}" criada com sucesso!`);
        }}
      />

      <InvocationCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        ownerLevel={data.level}
        onImportPreset={handleImportPreset}
      />
    </div>
  );
}
