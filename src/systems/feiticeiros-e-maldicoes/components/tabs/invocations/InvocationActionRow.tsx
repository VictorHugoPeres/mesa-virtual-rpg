"use client";

import {
  ATTRIBUTE_KEYS,
  SAVING_THROWS,
  INVOCATION_GRADE_RULES,
  normalizeInvocationGrade,
  calcActionDice,
  calcInvocationTestBonus,
  calcInvocationDC,
} from "@/systems/feiticeiros-e-maldicoes";
import type { InvocationAction } from "@/systems/feiticeiros-e-maldicoes/invocationSchema";
import { useDice } from "@/core/dice/DiceContext";
import { CustomSelect } from "@/core/ui";
import { Trash2, Swords, Heart, Dices } from "lucide-react";

interface InvocationActionRowProps {
  invName: string;
  grade: string;
  attributes: Record<string, number>;
  action: InvocationAction;
  ownerLevel: number;
  ownerBT: number;
  characterName?: string;
  characterId?: string;
  campaignId?: string;
  onChange: (changes: Partial<InvocationAction>) => void;
  onRemove: () => void;
  onSpendPe?: (amount: number, reason: string) => boolean;
}

const fieldCls =
  "px-2 py-1 text-[11px] rounded-lg bg-[#14161A] border border-[#23272F] text-zinc-200 focus:outline-none focus:border-white/25";

export function InvocationActionRow({
  invName,
  grade,
  attributes,
  action,
  ownerLevel,
  ownerBT,
  characterName,
  characterId,
  campaignId,
  onChange,
  onRemove,
  onSpendPe,
}: InvocationActionRowProps) {
  const { openRoller } = useDice();
  const normGrade = normalizeInvocationGrade(grade);
  const rules = INVOCATION_GRADE_RULES[normGrade];
  const dice = calcActionDice(normGrade, action, attributes);
  const attrVal = attributes[action.attribute] ?? 10;
  const attackBonus = calcInvocationTestBonus(attrVal, ownerLevel, ownerBT, true);
  const saveDC = calcInvocationDC(ownerLevel, attrVal);
  const useCost = (action.peCost || 0) + (action.category === "cura" && !action.healAsTemp ? 2 : 0);
  const isAttack = action.category === "ataque";
  const isHeal = action.category === "cura";
  const noGradeDice = (isAttack || isHeal) && action.targeting !== "unico" && normGrade === "4° Grau" && !action.diceOverride?.trim();

  function handleUse() {
    if (useCost > 0 && onSpendPe && !onSpendPe(useCost, `${invName}: ${action.name}`)) return;
    const roller = characterName ? `${characterName} (${invName})` : invName;
    const base = { roller, characterId, campaignId };

    if (isAttack && action.resolution === "jogada" && action.targeting === "unico") {
      openRoller({
        ...base,
        label: `${invName}: ${action.name} (Ataque)`,
        modifier: attackBonus,
        defaultDice: "1d20",
        linkedDamage: dice ?? undefined,
        kind: "attack",
        critical: "20",
      });
    } else if (isAttack && dice) {
      const how = action.resolution === "tr" ? `TR ${action.saveName} CD ${saveDC}` : `Ataque +${attackBonus}`;
      openRoller({
        ...base,
        label: `${invName}: ${action.name} — Dano (${how})`,
        modifier: 0,
        defaultDice: dice,
        kind: "damage",
      });
    } else if (isHeal && dice) {
      openRoller({
        ...base,
        label: `${invName}: ${action.name} (Cura)`,
        modifier: 0,
        defaultDice: dice,
        kind: "heal",
        healAsTemp: action.healAsTemp,
      });
    } else {
      openRoller({
        ...base,
        label: `${invName}: ${action.name}`,
        modifier: attackBonus,
        defaultDice: dice || "1d20",
        kind: dice ? "damage" : "check",
      });
    }
  }

  return (
    <div className="p-2.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-2">
      <div className="flex items-center gap-1.5">
        <input
          value={action.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className={`${fieldCls} flex-1 font-semibold`}
          placeholder="Nome da ação"
        />
        <CustomSelect
          value={action.actionType}
          onChange={(val) => onChange({ actionType: val as InvocationAction["actionType"] })}
          options={[
            { value: "complexa", label: "Complexa" },
            { value: "simples", label: "Simples" },
            { value: "reacao", label: "Reação" },
          ]}
          className="py-1 px-2 text-[11px] min-w-[96px]"
        />
        <button
          type="button"
          onClick={onRemove}
          className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer"
          title="Remover ação"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <CustomSelect
          value={action.category}
          onChange={(val) => onChange({ category: val as InvocationAction["category"] })}
          options={[
            { value: "ataque", label: "Ataque" },
            { value: "cura", label: "Cura" },
            { value: "auxilio", label: "Auxílio" },
          ]}
          className="py-1 px-2 text-[11px] min-w-[88px]"
        />

        {action.category !== "auxilio" && (
          <CustomSelect
            value={action.targeting}
            onChange={(val) => onChange({ targeting: val as InvocationAction["targeting"] })}
            options={[
              { value: "unico", label: "Alvo único" },
              { value: "multiplo", label: "Alvos múltiplos" },
              ...(isAttack ? [{ value: "area", label: `Área (${rules.areaSize ?? "—"}m)` }] : []),
            ]}
            className="py-1 px-2 text-[11px] min-w-[116px]"
          />
        )}

        {isAttack && (
          <>
            <CustomSelect
              value={action.resolution}
              onChange={(val) => onChange({ resolution: val as InvocationAction["resolution"] })}
              options={[
                { value: "jogada", label: "Jogada de Ataque" },
                { value: "tr", label: "Teste de Resistência" },
              ]}
              className="py-1 px-2 text-[11px] min-w-[138px]"
            />
            <CustomSelect
              value={action.melee ? "corpo" : "dist"}
              onChange={(val) => onChange({ melee: val === "corpo" })}
              options={[
                { value: "corpo", label: "Corpo a corpo (+3 níveis)" },
                { value: "dist", label: `À distância (${rules.rangedDistance})` },
              ]}
              className="py-1 px-2 text-[11px] min-w-[148px]"
            />
            {action.resolution === "tr" && (
              <CustomSelect
                value={action.saveName}
                onChange={(val) => onChange({ saveName: val })}
                options={SAVING_THROWS.map((s) => ({ value: s.name, label: `TR ${s.name}` }))}
                className="py-1 px-2 text-[11px] min-w-[106px]"
              />
            )}
          </>
        )}

        <CustomSelect
          value={action.attribute}
          onChange={(val) => onChange({ attribute: val })}
          options={ATTRIBUTE_KEYS.map((k) => ({ value: k, label: k }))}
          title="Atributo da ação"
          className="py-1 px-2 text-[11px] min-w-[68px]"
        />

        {isAttack && (
          <input
            value={action.damageType}
            onChange={(e) => onChange({ damageType: e.target.value })}
            placeholder="Tipo dano"
            className={`${fieldCls} w-24`}
          />
        )}

        {isHeal && (
          <label className="flex items-center gap-1.5 text-[11px] text-zinc-300 px-1.5">
            <input
              type="checkbox"
              checked={!action.healAsTemp}
              onChange={(e) => onChange({ healAsTemp: !e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span>Recupera PV (ER, +2 PE)</span>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
        <label className="flex items-center gap-1" title="Ação com Custo: 1 PE = +2 níveis de dano/cura (p.270)">
          <span>PE extra</span>
          <input
            type="number"
            min={0}
            max={rules.maxActionPe}
            value={action.peCost}
            onChange={(e) => {
              const pe = Math.min(rules.maxActionPe, Math.max(0, parseInt(e.target.value) || 0));
              onChange({ peCost: pe, bonusLevels: pe * 2 });
            }}
            className={`${fieldCls} w-12 text-center`}
          />
        </label>
        <label className="flex items-center gap-1" title="Deixe vazio para usar a tabela do Grau">
          <span>Dados manuais</span>
          <input
            value={action.diceOverride}
            onChange={(e) => onChange({ diceOverride: e.target.value })}
            placeholder={dice ?? "—"}
            className={`${fieldCls} w-24 font-mono`}
          />
        </label>
      </div>

      <input
        value={action.description}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder="Efeito / descrição curta da ação"
        className={`${fieldCls} w-full`}
      />

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <p className="text-[11px] font-mono text-zinc-400 truncate">
          {isAttack && action.resolution === "jogada" && <>+{attackBonus} · </>}
          {isAttack && action.resolution === "tr" && <>CD {saveDC} ({action.saveName}) · </>}
          {dice ? (
            <span className="text-zinc-200">{dice}{isAttack ? ` ${action.damageType}` : ""}</span>
          ) : noGradeDice ? (
            <span className="text-amber-300">4° Grau: apenas alvo único</span>
          ) : (
            "sem dados"
          )}
          {useCost > 0 && <span className="text-sky-400"> · {useCost} PE</span>}
        </p>

        <button
          type="button"
          onClick={handleUse}
          disabled={noGradeDice}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white cursor-pointer shrink-0 transition-colors"
        >
          {isAttack ? <Swords className="w-3 h-3" /> : isHeal ? <Heart className="w-3 h-3" /> : <Dices className="w-3 h-3" />}
          Usar
        </button>
      </div>
    </div>
  );
}
