"use client";

import { useState } from "react";
import { Portal } from "@/core/ui";
import {
  WEAPONS_CATALOG,
  SHIELDS_CATALOG,
  UNIFORMS_CATALOG,
  TOOL_GRADES,
  TOOL_GRADE_PROGRESSION,
  WEAPON_ENCHANTMENTS,
  SHIELD_ENCHANTMENTS,
  UNIFORM_ENCHANTMENTS,
  ToolGrade,
  ToolTargetType,
  EnchantmentDef,
} from "../../../data";
import { getProficiencyBonus } from "../../../formulas";
import { generateId } from "@/lib/id";
import { X, Hammer, Check, Sparkles, Shield, Swords, Shirt } from "lucide-react";

interface CursedToolBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerLevel: number;
  onForgeComplete: (result: {
    inventoryItem: {
      id: string;
      name: string;
      quantity: number;
      slots: number;
      cost: string;
      description: string;
    };
    weaponEntry?: {
      name: string;
      attackBonus: number;
      damage: string;
      critical: string;
      damageType: string;
      range: string;
    };
  }) => void;
}

export function CursedToolBuilderModal({
  isOpen,
  onClose,
  ownerLevel,
  onForgeComplete,
}: CursedToolBuilderModalProps) {
  const [targetType, setTargetType] = useState<ToolTargetType>("Arma");
  const [baseId, setBaseId] = useState<string>(WEAPONS_CATALOG[0].id);
  const [grade, setGrade] = useState<ToolGrade>("3° Grau");
  const [customName, setCustomName] = useState("");
  const [selectedEnchIds, setSelectedEnchIds] = useState<string[]>([]);
  const [uniqueAbility, setUniqueAbility] = useState("");

  if (!isOpen) return null;

  const ownerBT = getProficiencyBonus(ownerLevel);
  const prog = TOOL_GRADE_PROGRESSION[grade];

  const maxEnchantments =
    targetType === "Arma"
      ? prog.cumulativeWeaponSlots
      : targetType === "Escudo"
      ? prog.cumulativeShieldSlots
      : prog.cumulativeUniformSlots;

  const enchantmentPool: EnchantmentDef[] =
    targetType === "Arma"
      ? WEAPON_ENCHANTMENTS
      : targetType === "Escudo"
      ? SHIELD_ENCHANTMENTS
      : UNIFORM_ENCHANTMENTS;

  const baseList =
    targetType === "Arma"
      ? WEAPONS_CATALOG
      : targetType === "Escudo"
      ? SHIELDS_CATALOG
      : UNIFORMS_CATALOG;

  const activeBase = baseList.find((b) => b.id === baseId) || baseList[0];

  function handleChangeType(nextType: ToolTargetType) {
    setTargetType(nextType);
    setSelectedEnchIds([]);
    if (nextType === "Arma") setBaseId(WEAPONS_CATALOG[0].id);
    if (nextType === "Escudo") setBaseId(SHIELDS_CATALOG[0].id);
    if (nextType === "Uniforme") setBaseId(UNIFORMS_CATALOG[0].id);
  }

  function handleChangeGrade(nextGrade: ToolGrade) {
    setGrade(nextGrade);
    const nextProg = TOOL_GRADE_PROGRESSION[nextGrade];
    const nextMax =
      targetType === "Arma"
        ? nextProg.cumulativeWeaponSlots
        : targetType === "Escudo"
        ? nextProg.cumulativeShieldSlots
        : nextProg.cumulativeUniformSlots;
    if (selectedEnchIds.length > nextMax) {
      setSelectedEnchIds(selectedEnchIds.slice(0, nextMax));
    }
  }

  function toggleEnchantment(id: string) {
    if (selectedEnchIds.includes(id)) {
      setSelectedEnchIds(selectedEnchIds.filter((e) => e !== id));
    } else if (selectedEnchIds.length < maxEnchantments) {
      setSelectedEnchIds([...selectedEnchIds, id]);
    }
  }

  function handleConfirm() {
    const chosenEnchs = enchantmentPool.filter((e) => selectedEnchIds.includes(e.id));
    const finalName = customName.trim() || `${activeBase.name} Amaldiçoada (${grade})`;
    const hasCharges = chosenEnchs.some((e) => e.usesCharges);

    const bonusText =
      targetType === "Arma"
        ? `+${prog.weaponDamageBonus} Dano`
        : targetType === "Escudo"
        ? `+${prog.shieldRdBonus} RD Física`
        : "Uniforme Amaldiçoado";

    const parts = [
      `[${grade} • ${bonusText}]`,
      chosenEnchs.length > 0 ? `Encantamentos: ${chosenEnchs.map((e) => e.name).join(", ")}.` : "",
      hasCharges ? `Cargas: ${ownerBT} (= BT).` : "",
      prog.hasUniqueAbility && uniqueAbility.trim() ? `Habilidade Única: ${uniqueAbility.trim()}` : "",
    ].filter(Boolean);

    const isPrecise = selectedEnchIds.includes("precisa");
    const isCruel = selectedEnchIds.includes("cruel");
    const isPowerful = selectedEnchIds.includes("poderosa");
    const extraDmg = prog.weaponDamageBonus + (isCruel ? 3 : 0) + (isPowerful ? 2 : 0);

    let weaponEntry;
    if (targetType === "Arma") {
      const wBase = activeBase as typeof WEAPONS_CATALOG[number];
      weaponEntry = {
        name: finalName,
        attackBonus: ownerBT + (isPrecise ? 2 : 0),
        damage: `${wBase.damage}${extraDmg > 0 ? `+${extraDmg}` : ""}`,
        critical: wBase.critical,
        damageType: wBase.damageType,
        range: wBase.range,
      };
    }

    onForgeComplete({
      inventoryItem: {
        id: generateId("tool"),
        name: finalName,
        quantity: 1,
        slots: activeBase.slots,
        cost: `${grade}`,
        description: parts.join(" "),
      },
      weaponEntry,
    });
    onClose();
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 animate-in fade-in duration-150">
        <div className="w-full max-w-4xl h-[92dvh] sm:h-[85vh] bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Hammer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">Forjar Ferramenta Amaldiçoada (v2.5)</h3>
                <p className="text-xs text-zinc-400">
                  Equipamento base + Grau + Encantamentos cumulativos (Cargas = BT +{ownerBT}).
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Tipo + Grau */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Tipo de Equipamento</label>
                <div className="grid grid-cols-3 gap-1">
                  {([
                    { id: "Arma", icon: <Swords className="w-3.5 h-3.5" /> },
                    { id: "Escudo", icon: <Shield className="w-3.5 h-3.5" /> },
                    { id: "Uniforme", icon: <Shirt className="w-3.5 h-3.5" /> },
                  ] as const).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleChangeType(t.id)}
                      className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        targetType === t.id
                          ? "bg-rose-600 border-rose-500 text-white"
                          : "bg-[#0B0C0E] border-[#23272F] text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {t.icon} {t.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Item Base</label>
                <select
                  value={baseId}
                  onChange={(e) => setBaseId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                >
                  {baseList.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Grau da Ferramenta</label>
                <select
                  value={grade}
                  onChange={(e) => handleChangeGrade(e.target.value as ToolGrade)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                >
                  {TOOL_GRADES.map((g) => (
                    <option key={g} value={g}>{g} (CD Forja {TOOL_GRADE_PROGRESSION[g].craftDC})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Nome + Resumo de Bônus */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Nome da Ferramenta (Opcional)</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder={`${activeBase.name} Amaldiçoada (${grade})`}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] flex items-center justify-between text-xs">
                <span className="text-zinc-400">
                  Bônus do Grau: <strong className="text-amber-300">
                    {targetType === "Arma" ? `+${prog.weaponDamageBonus} Dano` : targetType === "Escudo" ? `+${prog.shieldRdBonus} RD` : "Vestimenta"}
                  </strong>
                </span>
                <span className="font-mono font-bold text-sky-400">
                  Encantamentos: {selectedEnchIds.length} / {maxEnchantments}
                </span>
              </div>
            </div>

            {/* Habilidade Única (Grau Especial) */}
            {prog.hasUniqueAbility && (
              <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-1.5">
                <label className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Habilidade Única (Grau Especial)
                </label>
                <input
                  type="text"
                  value={uniqueAbility}
                  onChange={(e) => setUniqueAbility(e.target.value)}
                  placeholder="Descreva o efeito único da ferramenta de Grau Especial..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                />
              </div>
            )}

            {/* Lista de Encantamentos */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-zinc-400">
                  Encantamentos de {targetType} ({enchantmentPool.length} oficiais)
                </span>
                {maxEnchantments === 0 && (
                  <span className="text-[11px] text-amber-400">
                    {targetType} de 4° Grau não possui vaga de encantamento (apenas bônus base).
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {enchantmentPool.map((ench) => {
                  const selected = selectedEnchIds.includes(ench.id);
                  const disabled = !selected && selectedEnchIds.length >= maxEnchantments;
                  return (
                    <button
                      key={ench.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggleEnchantment(ench.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selected
                          ? "bg-rose-950/25 border-rose-500/50 cursor-pointer"
                          : disabled
                          ? "bg-[#0B0C0E]/40 border-white/5 opacity-45 cursor-not-allowed"
                          : "bg-[#0B0C0E] border-[#23272F] hover:border-white/20 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-zinc-100">{ench.name}</span>
                        {ench.usesCharges && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-sky-950/60 text-sky-300 border border-sky-800/40">
                            Cargas ({ownerBT})
                          </span>
                        )}
                      </div>
                      {ench.prerequisite && (
                        <span className="text-[10px] text-amber-400/90 block mt-0.5">
                          Req: {ench.prerequisite}
                        </span>
                      )}
                      <p className="text-[11px] text-zinc-400 mt-1 leading-snug">{ench.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-[#23272F] bg-[#0B0C0E] flex items-center justify-end gap-2 shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#14161A] border border-[#23272F] text-zinc-300 cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleConfirm} className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white cursor-pointer">
              <Check className="w-4 h-4" /> Forjar & Equipar
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
