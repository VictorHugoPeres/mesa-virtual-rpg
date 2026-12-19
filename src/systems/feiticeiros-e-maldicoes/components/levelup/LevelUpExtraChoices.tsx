"use client";

import { Plus, Minus, Award, Sparkles } from "lucide-react";
import { CustomSelect } from "@/core/ui";
import {
  ATTRIBUTE_KEYS,
  AttributeKey,
  FMCharacterData,
  LevelUpPlan,
  SKILLS_LIST,
} from "@/systems/feiticeiros-e-maldicoes";

const ATTR_NAMES: Record<AttributeKey, string> = {
  FOR: "Força",
  DEX: "Destreza",
  CON: "Constituição",
  INT: "Inteligência",
  SAB: "Sabedoria",
  PRE: "Presença",
};

interface LevelUpExtraChoicesProps {
  data: FMCharacterData;
  plan: LevelUpPlan;
  attributeIncreases: Partial<Record<AttributeKey, number>>;
  onChangeAttributes: (next: Partial<Record<AttributeKey, number>>) => void;
  masterSkillName: string;
  onChangeMasterSkill: (skill: string) => void;
}

export function LevelUpExtraChoices({
  data,
  plan,
  attributeIncreases,
  onChangeAttributes,
  masterSkillName,
  onChangeMasterSkill,
}: LevelUpExtraChoicesProps) {
  const spentAttr = Object.values(attributeIncreases).reduce((a, b) => a + (b ?? 0), 0);
  const remainingAttr = plan.attributePointsToSpend - spentAttr;

  const isRestricted = data.origin === "Restringido" || plan.specialization === "Restringido";
  const adjustAttr = (attr: AttributeKey, delta: number) => {
    const cur = attributeIncreases[attr] ?? 0;
    if (delta > 0 && remainingAttr <= 0) return;
    if (delta < 0 && cur <= 0) return;
    onChangeAttributes({ ...attributeIncreases, [attr]: cur + delta });
  };

  const skillOptions = SKILLS_LIST.filter((s) => !data.skills?.[s.name]?.expert).map((s) => ({
    value: s.name,
    label: s.name,
    sublabel: data.skills?.[s.name]?.trained ? `Treinada (${s.attribute})` : `${s.attribute}`,
  }));

  const specialNotes: string[] = [];
  if (plan.targetLevel === 9) specialNotes.push("Nível 9: lembre-se de conferir o 2º Teste de Resistência (TR) da sua jornada se aplicável na mesa.");
  if (plan.targetClassLevel === 6 && plan.specialization === "Controlador") specialNotes.push("Apogeu (Controlador Nv 6): escolha entre Controle Concentrado ou Controle Disperso.");
  if (plan.targetClassLevel === 10 && plan.specialization === "Especialista em Técnica") specialNotes.push("Foco Amaldiçoado (Nv 10): registra eficiência e concentração aprimoradas.");
  if (isRestricted && [4, 8, 12, 16, 20].includes(plan.targetLevel)) specialNotes.push("Dádiva do Céu (Restringido): ganhe também +2 pontos físicos adicionais (FOR/DES/CON) conforme p. 116.");
  if (data.origin === "Feto Amaldiçoado Híbrido" && [6, 12, 18].includes(plan.targetLevel)) specialNotes.push("Anatomia Híbrida: consulte uma nova característica de Feto Híbrido.");

  return (
    <div className="space-y-4">
      {plan.grantsAttributeIncrease && (
        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Incremento de Atributos (+{plan.attributePointsToSpend})
            </h4>
            <span className="text-[11px] font-mono font-bold text-rose-400">
              Restantes: {remainingAttr}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ATTRIBUTE_KEYS.map((attr) => {
              const baseVal = data.attributes[attr] ?? 10;
              const add = attributeIncreases[attr] ?? 0;
              return (
                <div
                  key={attr}
                  className="p-2.5 rounded-lg bg-[#0B0C0E] border border-[#23272F] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-300">{attr}</span>
                    <span className="text-[10px] text-zinc-500">{ATTR_NAMES[attr]}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-zinc-100">
                      {baseVal} {add > 0 ? <span className="text-rose-400">→ {baseVal + add}</span> : ""}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={add <= 0}
                        onClick={() => adjustAttr(attr, -1)}
                        className="w-6 h-6 rounded bg-[#14161A] border border-[#23272F] flex items-center justify-center text-zinc-300 disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={remainingAttr <= 0}
                        onClick={() => adjustAttr(attr, 1)}
                        className="w-6 h-6 rounded bg-[#14161A] border border-[#23272F] flex items-center justify-center text-zinc-300 disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {plan.grantsMasterSkillAt10 && (
        <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F] space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
            Mestre em 1 Perícia (Nível 10)
          </h4>
          <p className="text-[11px] text-zinc-400">
            Escolha 1 perícia ou TR para promover a Mestre (BT + ⌊BT/2⌋).
          </p>
          <CustomSelect
            value={masterSkillName}
            onChange={onChangeMasterSkill}
            options={skillOptions}
            placeholder="Selecione a perícia para Mestre..."
          />
        </div>
      )}

      {specialNotes.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[#0B0C0E] border border-[#23272F] space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
            Destaques Especiais do Nível
          </span>
          {specialNotes.map((note, i) => (
            <p key={i} className="text-[11px] text-zinc-300 leading-relaxed">
              • {note}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
