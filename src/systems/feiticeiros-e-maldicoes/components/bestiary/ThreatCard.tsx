"use client";

import Link from "next/link";
import {
  Skull,
  Swords,
  ExternalLink,
  Shield,
  Heart,
  Footprints,
  PlusCircle,
  Pencil,
  Copy,
  Trash2,
} from "lucide-react";
import { useDice } from "@/core/dice/DiceContext";
import { buildThreatAttackRequest, buildThreatDamageRequest } from "@/core/initiative/threatRollHelpers";
import { useDialog } from "@/core/ui";
import { FMCharacterData, parseCharacterData } from "../../schemas";
import { ATTRIBUTE_KEYS } from "../../constants";
import { getModifier } from "../../formulas";

interface ThreatCardProps {
  campaignId: string;
  threat: {
    id: string;
    name: string;
    type: string;
    avatarUrl?: string | null;
    data: string;
  };
  onCloneToCombat?: (charData: FMCharacterData, threatName: string, threatId: string) => void;
  onEdit?: (threat: { id: string; name: string; avatarUrl?: string | null; data: FMCharacterData }) => void;
  onDeleted?: () => void;
}

export function ThreatCard({
  campaignId,
  threat,
  onCloneToCombat,
  onEdit,
  onDeleted,
}: ThreatCardProps) {
  const { openRoller } = useDice();
  const { confirm, toast } = useDialog();

  let parsed: FMCharacterData;
  try {
    parsed = parseCharacterData(threat.data);
  } catch {
    return null;
  }

  function handleAttackRoll(name: string, bonus: number, damageFormula?: string, critical?: string) {
    openRoller(
      buildThreatAttackRequest({
        displayName: threat.name,
        weaponName: name,
        bonus,
        damageFormula,
        critical,
        characterId: threat.id,
        campaignId,
      })
    );
  }

  function handleDamageRoll(name: string, damageFormula: string) {
    openRoller(
      buildThreatDamageRequest({
        displayName: threat.name,
        weaponName: name,
        damageFormula,
        characterId: threat.id,
        campaignId,
      })
    );
  }

  async function handleDuplicate() {
    try {
      const res = await fetch(`/api/characters/${threat.id}/duplicate`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Não foi possível duplicar a ameaça.");
        return;
      }
      toast.success(`"${threat.name}" duplicada!`);
      onDeleted?.();
    } catch {
      toast.error("Erro ao duplicar ameaça.");
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: `Excluir "${threat.name}"?`,
      message: "Esta ameaça será removida permanentemente do bestiário da campanha.",
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/characters/${threat.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erro ao excluir ameaça");
      toast.success(`"${threat.name}" removida do bestiário.`);
      if (onDeleted) onDeleted();
    } catch (err) {
      console.error(err);
      toast.error("Não foi possível excluir a ameaça.");
    }
  }

  const traitsSummary = parsed.features
    ?.map((f) => f.description || f.name)
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] hover:border-white/15 transition-all flex flex-col justify-between gap-3">
      <div className="space-y-3">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#0B0C0E] text-zinc-300 border border-[#23272F] inline-block mb-1.5">
              {parsed.grade || "Ameaça"}
            </span>
            <h4 className="font-semibold text-sm text-zinc-100 flex items-center gap-2 truncate">
              {threat.avatarUrl ? (
                <img
                  src={threat.avatarUrl}
                  alt={threat.name}
                  className="w-6 h-6 rounded-full object-cover border border-[#23272F] shrink-0"
                />
              ) : (
                <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              )}
              <span className="truncate">{threat.name}</span>
            </h4>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onCloneToCombat && (
              <button
                type="button"
                onClick={() => onCloneToCombat(parsed, threat.name, threat.id)}
                className="p-1.5 rounded-lg text-emerald-400 bg-emerald-950/30 border border-emerald-500/25 hover:bg-emerald-900/40 transition-colors cursor-pointer"
                title="Enviar para o combate ativo"
              >
                <PlusCircle className="w-3.5 h-3.5" />
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit({ id: threat.id, name: threat.name, avatarUrl: threat.avatarUrl, data: parsed })}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#0B0C0E] border border-transparent hover:border-[#23272F] transition-colors cursor-pointer"
                title="Editar ameaça"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleDuplicate}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#0B0C0E] border border-transparent hover:border-[#23272F] transition-colors cursor-pointer"
              title="Duplicar ameaça"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <Link
              href={`/mestre/${campaignId}/fichas/${threat.id}`}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#0B0C0E] border border-transparent hover:border-[#23272F] transition-colors"
              title="Abrir ficha completa"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
              title="Excluir ameaça"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Status Chave */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-[#0B0C0E] p-2 rounded-lg border border-[#23272F]">
            <span className="flex items-center justify-center gap-1 text-[10px] text-rose-400 font-semibold">
              <Heart className="w-3 h-3" /> PV
            </span>
            <span className="font-bold text-zinc-100 mt-0.5 block">{parsed.hp.max}</span>
          </div>
          <div className="bg-[#0B0C0E] p-2 rounded-lg border border-[#23272F]">
            <span className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 font-semibold">
              <Shield className="w-3 h-3 text-zinc-300" /> Defesa
            </span>
            <span className="font-bold text-zinc-100 mt-0.5 block">{parsed.defense?.total ?? 10}</span>
          </div>
          <div className="bg-[#0B0C0E] p-2 rounded-lg border border-[#23272F]">
            <span className="flex items-center justify-center gap-1 text-[10px] text-zinc-400 font-semibold">
              <Footprints className="w-3 h-3 text-zinc-400" /> Desloc.
            </span>
            <span className="font-bold text-zinc-100 mt-0.5 block">{parsed.movement || 9}m</span>
          </div>
        </div>

        {/* Atributos */}
        <div className="grid grid-cols-6 gap-1 text-center text-[10px]">
          {ATTRIBUTE_KEYS.map((k) => {
            const val = parsed.attributes[k] ?? 10;
            const mod = getModifier(val);
            return (
              <div key={k} className="bg-[#0B0C0E] border border-[#23272F] py-1 rounded-lg">
                <span className="block text-[9px] text-zinc-500">{k}</span>
                <span className={`font-mono font-semibold ${mod >= 0 ? "text-zinc-200" : "text-rose-400"}`}>
                  {mod >= 0 ? `+${mod}` : mod}
                </span>
              </div>
            );
          })}
        </div>

        {/* Ataques */}
        {parsed.weapons && parsed.weapons.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
              <Swords className="w-3 h-3 text-zinc-400" /> Ações / Ataques
            </p>
            {parsed.weapons.map((w, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 text-xs bg-[#0B0C0E] px-2.5 py-1.5 rounded-lg border border-[#23272F]"
              >
                <span className="font-medium text-zinc-200 truncate flex-1">{w.name}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleAttackRoll(w.name, w.attackBonus, w.damage, w.critical)}
                    className="px-2 py-0.5 rounded-md bg-[#14161A] hover:bg-zinc-800 border border-[#23272F] text-sky-400 font-mono font-bold text-[11px] cursor-pointer"
                    title="Rolar Ataque (d20)"
                  >
                    {w.attackBonus >= 0 ? `+${w.attackBonus}` : w.attackBonus}
                  </button>
                  {w.damage && (
                    <button
                      type="button"
                      onClick={() => handleDamageRoll(w.name, w.damage)}
                      className="px-2 py-0.5 rounded-md bg-[#14161A] hover:bg-zinc-800 border border-[#23272F] text-rose-400 font-mono font-medium text-[11px] cursor-pointer"
                      title="Rolar Dano"
                    >
                      {w.damage}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resumo de Características / Notas */}
      {traitsSummary && (
        <div className="bg-[#0B0C0E] border border-[#23272F] rounded-lg p-2.5 text-[11px] text-zinc-400 leading-relaxed line-clamp-3">
          {traitsSummary}
        </div>
      )}
    </div>
  );
}
