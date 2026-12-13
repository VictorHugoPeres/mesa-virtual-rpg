"use client";

import { useState } from "react";
import { Portal } from "@/core/ui";
import { ATTRIBUTE_KEYS, AttributeKey } from "../../../constants";
import { getProficiencyBonus } from "../../../formulas";
import {
  INVOCATION_TYPES,
  INVOCATION_GRADES,
  INVOCATION_GRADE_RULES,
  InvocationType,
  InvocationGrade,
  calcInvocationHP,
  calcInvocationDefense,
  calcInvocationDC,
  calcInvocationTestBonus,
  calcActionDice,
} from "../../../data/invocations";
import type { InvocationAction } from "../../../invocationSchema";
import { generateId } from "@/lib/id";
import { X, Sparkles, Plus, Minus, Shield, Heart, Zap } from "lucide-react";

interface GuidedInvocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerLevel: number;
  onCreateInvocation: (inv: {
    id: string;
    name: string;
    invocationType: InvocationType;
    grade: InvocationGrade;
    peCost: number;
    isActive: boolean;
    isStoredCurse: boolean;
    hpCurrent: number;
    hpMax: number;
    ca: number;
    movement: number;
    attributes: Record<AttributeKey, number>;
    actions?: InvocationAction[];
    actionsAndTraits: string;
  }) => void;
}

export function GuidedInvocationModal({
  isOpen,
  onClose,
  ownerLevel,
  onCreateInvocation,
}: GuidedInvocationModalProps) {
  const [name, setName] = useState("");
  const [invocationType, setInvocationType] = useState<InvocationType>("Shikigami");
  const [grade, setGrade] = useState<InvocationGrade>("4° Grau");
  const [isStoredCurse, setIsStoredCurse] = useState(false);
  const [attributes, setAttributes] = useState<Record<AttributeKey, number>>({
    FOR: 10,
    DEX: 10,
    CON: 10,
    INT: 8,
    SAB: 8,
    PRE: 8,
  });

  if (!isOpen) return null;

  const ownerBT = getProficiencyBonus(ownerLevel);
  const rule = INVOCATION_GRADE_RULES[grade];
  const spentPoints = ATTRIBUTE_KEYS.reduce((acc, k) => acc + (attributes[k] - 8), 0);
  const remainingPoints = rule.attributePoints - spentPoints;

  const calcHP = calcInvocationHP(grade, attributes.CON, ownerLevel, isStoredCurse);
  const calcDef = calcInvocationDefense(grade, attributes.DEX, ownerBT);
  const bestAttackAttr = Math.max(attributes.FOR, attributes.DEX);
  const calcAtk = calcInvocationTestBonus(bestAttackAttr, ownerLevel, ownerBT, true);
  const calcDC = calcInvocationDC(ownerLevel, bestAttackAttr);
  const attrMod = Math.floor((bestAttackAttr - 10) / 2);
  const modStr = attrMod >= 0 ? `+${attrMod}` : `${attrMod}`;

  function adjustAttr(key: AttributeKey, delta: number) {
    setAttributes((prev) => {
      const next = prev[key] + delta;
      if (next < 6 || next > rule.maxAttribute) return prev;
      return { ...prev, [key]: next };
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalName = name.trim() || `${invocationType} (${grade})`;
    const bestKey = attributes.FOR >= attributes.DEX ? "FOR" : "DEX";
    const initialActions: InvocationAction[] = [
      {
        id: generateId("act"),
        name: "Ataque Principal",
        actionType: "complexa",
        category: "ataque",
        resolution: "jogada",
        targeting: "unico",
        melee: true,
        attribute: bestKey,
        saveName: "Reflexos",
        damageType: "Impacto",
        peCost: 0,
        bonusLevels: 0,
        diceOverride: "",
        healAsTemp: true,
        description: "Ataque corpo a corpo pela tabela do Grau (+3 níveis).",
      },
      {
        id: generateId("act"),
        name: "Auxílio Tático",
        actionType: "simples",
        category: "auxilio",
        resolution: "jogada",
        targeting: "unico",
        melee: false,
        attribute: bestKey,
        saveName: "Reflexos",
        damageType: "",
        peCost: 0,
        bonusLevels: 0,
        diceOverride: "",
        healAsTemp: true,
        description: `CD ${calcDC}.`,
      },
    ];
    const meleeDice = calcActionDice(grade, initialActions[0], attributes) ?? `${rule.singleTargetMeleeDamage}${modStr}`;
    const actionsText = `AÇÕES:\n• Ataque Principal [Complexa]: +${calcAtk} para acertar, ${meleeDice} físico (Corpo a Corpo) ou ${rule.singleTargetRangedDamage}${modStr} a ${rule.rangedDistance}.\n• Auxílio Tático [Simples]: CD ${calcDC}.\n\nCARACTERÍSTICAS:\n• Tipo: ${invocationType}${isStoredCurse ? " (Estoque de Maldição)" : ""}.`;

    onCreateInvocation({
      id: generateId("inv"),
      name: finalName,
      invocationType,
      grade,
      peCost: rule.peCost,
      isActive: false,
      isStoredCurse,
      hpCurrent: calcHP,
      hpMax: calcHP,
      ca: calcDef,
      movement: 9,
      attributes,
      actions: initialActions,
      actionsAndTraits: actionsText,
    });
    setName("");
    onClose();
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 animate-in fade-in duration-150">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl max-h-[92dvh] bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">Nova Invocação Guiada (v2.5)</h3>
                <p className="text-xs text-zinc-400">Cálculo automático de PV, Defesa, CD, PE e Dano (Cap. 10).</p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Nome da Invocação</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Cão Sombras, Marionete Blindada, Maldição Rastejante..."
                  className="w-full px-3 py-2 text-sm rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Tipo</label>
                <select
                  value={invocationType}
                  onChange={(e) => setInvocationType(e.target.value as InvocationType)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                >
                  {INVOCATION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">Grau</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as InvocationGrade)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                >
                  {INVOCATION_GRADES.map((g) => (
                    <option key={g} value={g}>{g} ({INVOCATION_GRADE_RULES[g].peCost} PE)</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <label className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] cursor-pointer text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isStoredCurse}
                    onChange={(e) => setIsStoredCurse(e.target.checked)}
                    className="rounded border-zinc-700 text-rose-600 focus:ring-0"
                  />
                  <span className="truncate" title="Dobra o bônus fixo de PV (Manipulação de Maldições)">Estoque (2x PV Base)</span>
                </label>
              </div>
            </div>

            {/* Atributos */}
            <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">Distribuição de Atributos</span>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                  remainingPoints < 0
                    ? "bg-rose-950/60 text-rose-300 border border-rose-800/50"
                    : "bg-emerald-950/50 text-emerald-300 border border-emerald-800/40"
                }`}>
                  Restantes: {remainingPoints} / {rule.attributePoints} pts (Máx {rule.maxAttribute})
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {ATTRIBUTE_KEYS.map((k) => {
                  const val = attributes[k];
                  const mod = Math.floor((val - 10) / 2);
                  return (
                    <div key={k} className="p-2 rounded-xl bg-[#14161A] border border-[#23272F] text-center space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 block">{k}</span>
                      <div className="flex items-center justify-center gap-1">
                        <button type="button" onClick={() => adjustAttr(k, -1)} className="p-0.5 rounded hover:bg-white/10 text-zinc-400 cursor-pointer"><Minus className="w-3 h-3" /></button>
                        <span className="text-sm font-bold text-zinc-100 w-5">{val}</span>
                        <button type="button" onClick={() => adjustAttr(k, 1)} className="p-0.5 rounded hover:bg-white/10 text-zinc-400 cursor-pointer"><Plus className="w-3 h-3" /></button>
                      </div>
                      <span className={`text-[10px] font-mono font-bold ${mod >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {mod >= 0 ? `+${mod}` : mod}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Preview Calculado v2.5 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
                <span className="text-[10px] text-rose-400 font-bold uppercase flex items-center justify-center gap-1"><Heart className="w-3 h-3" /> PV Máx</span>
                <p className="text-lg font-bold text-zinc-100 mt-0.5">{calcHP}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
                <span className="text-[10px] text-zinc-300 font-bold uppercase flex items-center justify-center gap-1"><Shield className="w-3 h-3" /> Defesa</span>
                <p className="text-lg font-bold text-zinc-100 mt-0.5">{calcDef}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
                <span className="text-[10px] text-sky-400 font-bold uppercase flex items-center justify-center gap-1"><Zap className="w-3 h-3" /> Custo</span>
                <p className="text-lg font-bold text-sky-300 mt-0.5">{rule.peCost} PE</p>
              </div>
              <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-center">
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Acerto / CD</span>
                <p className="text-sm font-bold text-emerald-300 mt-1">+{calcAtk} / CD {calcDC}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-[11px] text-zinc-300 space-y-1">
              <span className="font-bold text-zinc-200 block">Sugestão Oficial de Dano ({grade}):</span>
              <p>• Alvo Único Corpo a Corpo: <strong className="text-amber-300">{rule.singleTargetMeleeDamage}{modStr}</strong></p>
              <p>• Alvo Único À Distância ({rule.rangedDistance}): <strong className="text-sky-300">{rule.singleTargetRangedDamage}{modStr}</strong></p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-[#23272F] bg-[#0B0C0E] flex items-center justify-end gap-2 shrink-0">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 cursor-pointer">
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-sm cursor-pointer">
              Criar Invocação
            </button>
          </div>
        </form>
      </div>
    </Portal>
  );
}
