"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpCircle, CheckCircle2, Loader2, X } from "lucide-react";
import { Portal, useDialog } from "@/core/ui";
import {
  AptitudeArea,
  AttributeKey,
  FMCharacterData,
  Specialization,
  applyLevelUp,
  getLevelUpPlan,
} from "@/systems/feiticeiros-e-maldicoes";
import { LevelUpStep1Class } from "./LevelUpStep1Class";
import { LevelUpStep2Gains } from "./LevelUpStep2Gains";
import { LevelUpStep3Review } from "./LevelUpStep3Review";

interface LevelUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterId: string;
  characterName: string;
  data: FMCharacterData;
  onApplied: (updated: FMCharacterData) => void;
}

const STEPS = [
  { id: 1, label: "1. Classe do Nível" },
  { id: 2, label: "2. Ganhos do Nível" },
  { id: 3, label: "3. Revisão" },
] as const;

export function LevelUpModal({
  isOpen,
  onClose,
  characterId,
  characterName,
  data,
  onApplied,
}: LevelUpModalProps) {
  const { toast } = useDialog();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);

  const [selectedSpec, setSelectedSpec] = useState<Specialization>(
    (data.specialization as Specialization) || "Lutador"
  );
  const [masterOverride, setMasterOverride] = useState(false);
  const [ignorePrereqs, setIgnorePrereqs] = useState(false);

  const [hpMode, setHpMode] = useState<"fixed" | "rolled">("fixed");
  const [rolledHpValue, setRolledHpValue] = useState<number | undefined>(undefined);
  const [attributeIncreases, setAttributeIncreases] = useState<Partial<Record<AttributeKey, number>>>({});
  const [abilityMode, setAbilityMode] = useState<"class" | "talent">("class");
  const [chosenAbility, setChosenAbility] = useState<{ name: string; description: string } | undefined>(undefined);
  const [aptitudeLevelIncreases, setAptitudeLevelIncreases] = useState<
    Partial<Record<"aura" | "control" | "barrier" | "domain" | "rct", number>>
  >({});
  const [chosenAptitude, setChosenAptitude] = useState<
    { name: string; category: AptitudeArea; description: string } | undefined
  >(undefined);
  const [masterSkillName, setMasterSkillName] = useState("");

  const targetLevel = Math.min(20, (data.level || 1) + 1);
  const plan = useMemo(
    () => getLevelUpPlan(data, selectedSpec, targetLevel),
    [data, selectedSpec, targetLevel]
  );

  const preview = useMemo(
    () =>
      applyLevelUp(data, {
        targetLevel,
        specialization: selectedSpec,
        hpMode,
        rolledHpValue,
        attributeIncreases,
        chosenClassAbility: abilityMode === "class" ? chosenAbility : undefined,
        chosenTalent: abilityMode === "talent" ? chosenAbility : undefined,
        aptitudeLevelIncreases,
        chosenAptitudes: chosenAptitude ? [chosenAptitude] : undefined,
        masterSkillName: masterSkillName || undefined,
      }),
    [
      data,
      targetLevel,
      selectedSpec,
      hpMode,
      rolledHpValue,
      attributeIncreases,
      abilityMode,
      chosenAbility,
      aptitudeLevelIncreases,
      chosenAptitude,
      masterSkillName,
    ]
  );

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/characters/${characterId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: preview.updated }),
      });
      if (!res.ok) throw new Error("Falha ao salvar subida de nível.");
      onApplied(preview.updated);
      toast.success(`${characterName} subiu para o Nível ${targetLevel}!`);
      onClose();
    } catch (err) {
      console.error("Erro ao subir de nível:", err);
      toast.error("Não foi possível salvar o novo nível. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-2 sm:p-4">
        <div className="w-full max-w-3xl h-[92dvh] sm:h-[85vh] rounded-2xl bg-[#0B0C0E] border border-[#23272F] flex flex-col overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#23272F] bg-[#14161A] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-rose-600/15 border border-rose-500/30 flex items-center justify-center shrink-0">
                <ArrowUpCircle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-zinc-100 truncate">
                  Subir de Nível — {characterName}
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Nível {data.level} → Nível {targetLevel} (F&M v2.5)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-[#1A1D24] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="px-4 py-2.5 border-b border-[#23272F] bg-[#0B0C0E] flex gap-2 overflow-x-auto shrink-0">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? "bg-rose-500/15 border-rose-500 text-rose-300"
                      : done
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-[#14161A] border-[#23272F] text-zinc-400"
                  }`}
                >
                  {done ? "✓ " : ""}
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            {step === 1 && (
              <LevelUpStep1Class
                data={data}
                selectedSpec={selectedSpec}
                onSelectSpec={setSelectedSpec}
                masterOverride={masterOverride}
                onToggleMasterOverride={setMasterOverride}
              />
            )}
            {step === 2 && (
              <LevelUpStep2Gains
                data={data}
                plan={plan}
                hpMode={hpMode}
                onChangeHpMode={setHpMode}
                rolledHpValue={rolledHpValue}
                onChangeRolledHp={setRolledHpValue}
                attributeIncreases={attributeIncreases}
                onChangeAttributes={setAttributeIncreases}
                abilityMode={abilityMode}
                onChangeAbilityMode={setAbilityMode}
                chosenAbility={chosenAbility}
                onSelectAbility={setChosenAbility}
                aptitudeLevelIncreases={aptitudeLevelIncreases}
                onChangeAptitudeLevels={setAptitudeLevelIncreases}
                chosenAptitude={chosenAptitude}
                onSelectAptitude={setChosenAptitude}
                masterSkillName={masterSkillName}
                onChangeMasterSkill={setMasterSkillName}
                ignorePrereqs={ignorePrereqs}
                onToggleIgnorePrereqs={setIgnorePrereqs}
              />
            )}
            {step === 3 && <LevelUpStep3Review before={data} plan={plan} preview={preview} />}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-[#23272F] bg-[#14161A] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => (step === 1 ? onClose() : setStep((s) => (s - 1) as 1 | 2))}
              className="h-9 px-3.5 rounded-lg bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {step === 1 ? "Cancelar" : "Anterior"}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 2 | 3)}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                Próximo Passo
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirm}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                Confirmar Nível {targetLevel}
              </button>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}
