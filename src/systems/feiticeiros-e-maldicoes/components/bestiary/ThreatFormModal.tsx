"use client";

import { useState, useEffect } from "react";
import { Skull, X, Loader2 } from "lucide-react";
import { Portal } from "@/core/ui";
import { createDefaultCharacter } from "../../defaultCharacter";
import { AttributeKey } from "../../constants";
import { FMCharacterData } from "../../schemas";
import { getModifier } from "../../formulas";
import { GeneratedEnemyStats } from "../../data/bestiary";
import { ThreatAttributesForm } from "./ThreatAttributesForm";
import { ThreatAttacksForm, AttackItem } from "./ThreatAttacksForm";
import { EnemyGeneratorPanel } from "./EnemyGeneratorPanel";
import { AvatarPicker } from "@/components/AvatarPicker";

interface ThreatFormModalProps {
  campaignId: string;
  onSuccess: () => void;
  editingThreat?: { id: string; name: string; avatarUrl?: string | null; data: FMCharacterData } | null;
  onCloseEdit?: () => void;
}

export function ThreatFormModal({
  campaignId,
  onSuccess,
  editingThreat,
  onCloseEdit,
}: ThreatFormModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [grade, setGrade] = useState("4° Grau");
  const [maxHp, setMaxHp] = useState(25);
  const [maxPe, setMaxPe] = useState(8);
  const [defense, setDefense] = useState(13);
  const [movement, setMovement] = useState(9);
  const [attributes, setAttributes] = useState<Record<AttributeKey, number>>({
    FOR: 12,
    DEX: 12,
    CON: 12,
    INT: 8,
    SAB: 10,
    PRE: 8,
  });

  const [attacks, setAttacks] = useState<AttackItem[]>([
    { id: "1", name: "Golpe Amaldiçoado", attackBonus: 4, damage: "1d8+2" },
  ]);
  const [traits, setTraits] = useState("");

  useEffect(() => {
    if (editingThreat) {
      const d = editingThreat.data;
      setName(editingThreat.name);
      setAvatarUrl(editingThreat.avatarUrl ?? null);
      setGrade(d.grade || "4° Grau");
      setMaxHp(d.hp?.max ?? 25);
      setMaxPe(d.energy?.max ?? 0);
      setDefense(d.defense?.total ?? 10);
      setMovement(d.movement ?? 9);
      setAttributes({
        FOR: d.attributes?.FOR ?? 10,
        DEX: d.attributes?.DEX ?? 10,
        CON: d.attributes?.CON ?? 10,
        INT: d.attributes?.INT ?? 10,
        SAB: d.attributes?.SAB ?? 10,
        PRE: d.attributes?.PRE ?? 10,
      });
      setAttacks(
        d.weapons && d.weapons.length > 0
          ? d.weapons.map((w, i) => ({
              id: `atk-${i}`,
              name: w.name,
              attackBonus: w.attackBonus,
              damage: w.damage,
            }))
          : [{ id: "1", name: "Golpe Amaldiçoado", attackBonus: 4, damage: "1d8+2" }]
      );
      setTraits(d.features?.map((f) => f.description).filter(Boolean).join("\n\n") || "");
      setIsOpen(true);
    }
  }, [editingThreat]);

  function handleClose() {
    setIsOpen(false);
    if (onCloseEdit) onCloseEdit();
  }

  function handleApplyGenerated(
    stats: GeneratedEnemyStats,
    originTraits: string,
    isRestringido: boolean
  ) {
    setGrade(stats.grade);
    setMaxHp(stats.hp);
    setMaxPe(isRestringido ? 0 : stats.pe);
    setDefense(stats.defense);
    setMovement(stats.movement);
    setAttributes(stats.suggestedAttributes);
    setAttacks([
      {
        id: "gen-1",
        name: isRestringido ? "Golpe Físico / Arma" : "Ataque Amaldiçoado",
        attackBonus: stats.attackBonus,
        damage: stats.suggestedDamageDice,
      },
    ]);
    setTraits(originTraits);
  }

  function handleToggleDote(doteSummary: string) {
    setTraits((prev) => {
      if (prev.includes(doteSummary)) {
        const lines = prev.split("\n").filter((line) => !line.includes(doteSummary));
        return lines.join("\n").trim();
      }
      return prev.trim() ? `${prev.trim()}\n• ${doteSummary}` : `• ${doteSummary}`;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError("");

    try {
      const charData = editingThreat
        ? { ...editingThreat.data }
        : createDefaultCharacter(name.trim(), "NPC", "Lutador", "Inato");

      charData.grade = grade;
      charData.hp = {
        current: editingThreat ? Math.min(editingThreat.data.hp?.current ?? maxHp, maxHp) : maxHp,
        max: maxHp,
        temp: editingThreat?.data.hp?.temp ?? 0,
      };
      charData.energy = {
        current: editingThreat ? Math.min(editingThreat.data.energy?.current ?? maxPe, maxPe) : maxPe,
        max: maxPe,
        temp: editingThreat?.data.energy?.temp ?? 0,
      };
      charData.defense = {
        natural: defense,
        uniform: 0,
        shield: 0,
        dexMod: getModifier(attributes.DEX),
        other: 0,
        total: defense,
      };
      charData.movement = movement;
      charData.attributes = attributes;
      charData.initiative = getModifier(attributes.DEX);
      charData.weapons = attacks.map((a) => ({
        name: a.name,
        attackBonus: a.attackBonus,
        damage: a.damage,
        critical: "20",
        damageType: "Amaldiçoado",
        range: "1.5m",
      }));
      charData.features = traits.trim()
        ? [
            {
              id: editingThreat?.data.features?.[0]?.id || Date.now().toString(),
              name: "Habilidades da Maldição",
              current: 0,
              max: 0,
              cost: "",
              description: traits.trim(),
            },
          ]
        : [];

      const url = editingThreat
        ? `/api/characters/${editingThreat.id}`
        : `/api/campaigns/${campaignId}/characters`;
      const method = editingThreat ? "PUT" : "POST";
      const bodyPayload = editingThreat
        ? { name: name.trim(), avatarUrl, data: charData }
        : { name: name.trim(), type: "THREAT", avatarUrl, data: charData };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Erro ao salvar ameaça");
      }

      handleClose();
      if (!editingThreat) {
        setName("");
        setAvatarUrl(null);
      }
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!editingThreat && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-all cursor-pointer shadow-xs"
        >
          <Skull className="w-3.5 h-3.5" /> + Nova Ameaça
        </button>
      )}

      {isOpen && (
        <Portal>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80">
            <div className="w-full max-w-2xl bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
                <h3 className="text-base font-semibold flex items-center gap-2 text-zinc-100">
                  <Skull className="w-4 h-4 text-rose-400" />
                  {editingThreat ? `Editar Ameaça: ${editingThreat.name}` : "Cadastrar Maldição / Ameaça (F&M v2.5)"}
                </h3>
                <button type="button" onClick={handleClose} className="text-zinc-400 hover:text-white transition-colors cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto">
                {error && (
                  <div className="p-3 text-xs rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200">
                    {error}
                  </div>
                )}

                <EnemyGeneratorPanel
                  currentTraits={traits}
                  onApplyGenerated={handleApplyGenerated}
                  onToggleDote={handleToggleDote}
                />

                <div className="grid grid-cols-2 gap-3">
                <div className="flex items-end gap-3">
                  <AvatarPicker
                    campaignId={campaignId}
                    value={avatarUrl}
                    onChange={setAvatarUrl}
                    title={name || "Ameaça"}
                    variant="threat"
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Nome da Ameaça</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Maldição Feto Híbrido..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-zinc-100 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Grau</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-zinc-100"
                    >
                      <option value="4° Grau">4° Grau</option>
                      <option value="3° Grau">3° Grau</option>
                      <option value="2° Grau">2° Grau</option>
                      <option value="1° Grau">1° Grau</option>
                      <option value="Grau Especial">Grau Especial</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">PV Máx</label>
                    <input type="number" min="1" value={maxHp} onChange={(e) => setMaxHp(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-rose-400 font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">PE Máx</label>
                    <input type="number" min="0" value={maxPe} onChange={(e) => setMaxPe(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-sky-400 font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Defesa</label>
                    <input type="number" min="1" value={defense} onChange={(e) => setDefense(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-zinc-100 font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Desloc. (m)</label>
                    <input type="number" step="0.5" min="1" value={movement} onChange={(e) => setMovement(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-sm text-zinc-100 font-bold" />
                  </div>
                </div>

                <ThreatAttributesForm attributes={attributes} onChange={(k, v) => setAttributes((p) => ({ ...p, [k]: v }))} />

                <ThreatAttacksForm
                  attacks={attacks}
                  onAddAttack={() => setAttacks((p) => [...p, { id: Date.now().toString(), name: "Novo Ataque", attackBonus: 3, damage: "1d6+1" }])}
                  onRemoveAttack={(id) => setAttacks((p) => p.filter((a) => a.id !== id))}
                  onUpdateAttack={(id, field, val) => setAttacks((p) => p.map((a) => (a.id === id ? { ...a, [field]: val } : a)))}
                />

                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">
                    Características, Dotes & Efeitos Amaldiçoados
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Ex: Regeneração Passiva, Domínio Incompleto..."
                    value={traits}
                    onChange={(e) => setTraits(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0B0C0E] border border-[#23272F] text-xs text-zinc-200 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#23272F]">
                  <button type="button" onClick={handleClose} className="px-4 py-2 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-300 cursor-pointer">
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !name.trim()}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white cursor-pointer"
                  >
                    {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {loading ? "Salvando..." : editingThreat ? "Salvar Alterações" : "Cadastrar Ameaça"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
