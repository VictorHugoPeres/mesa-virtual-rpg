"use client";

import {
  FMCharacterData,
  SPECIALIZATIONS,
  ORIGINS,
  getProficiencyBonus,
  getGradeForLevel,
  calcAttention,
} from "@/systems/feiticeiros-e-maldicoes";
import { CustomSelect } from "@/core/ui";

const CLANS = ["Gojo", "Zenin", "Kamo", "Inumaki"] as const;

interface PersonalHeaderProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

export function PersonalHeader({ data, onChange }: PersonalHeaderProps) {
  const profBonus = getProficiencyBonus(data.level);
  const isHerdado = data.origin === "Herdado";

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 p-4 rounded-xl bg-[#14161A] border border-[#23272F]">
      {/* Nível */}
      <div className="col-span-1">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Nível
        </label>
        <input
          type="number"
          min={1}
          max={20}
          value={data.level}
          onChange={(e) => {
            const lvl = Math.max(1, Math.min(20, parseInt(e.target.value) || 1));
            onChange((prev) => ({
              ...prev,
              level: lvl,
              grade: getGradeForLevel(lvl),
              attention: calcAttention({ ...prev, level: lvl }),
            }));
          }}
          className="w-full text-center font-bold text-lg py-1 rounded bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
        />
      </div>

      {/* Maestria (Auto) */}
      <div className="col-span-1 text-center">
        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Maestria (BT)
        </p>
        <div className="py-1 rounded bg-[#0B0C0E] border border-[#23272F] font-bold text-lg text-emerald-400">
          +{profBonus}
        </div>
      </div>

      {/* Grau */}
      <div className="col-span-2">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Grau Jujutsu
        </label>
        <input
          type="text"
          value={data.grade}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, grade: e.target.value }))
          }
          className="w-full px-2.5 py-1.5 text-sm rounded bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
        />
      </div>

      {/* Especialização */}
      <div className="col-span-2">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Especialização
        </label>
        <CustomSelect
          value={data.specialization}
          onChange={(val) =>
            onChange((prev) => ({ ...prev, specialization: val }))
          }
          options={SPECIALIZATIONS.map((s) => ({ value: s, label: s }))}
        />
      </div>

      {/* Origem e Clã (se Herdado) */}
      <div className="col-span-2">
        <div className="flex items-center justify-between mb-1">
          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            Origem
          </label>
          {isHerdado && (
            <span className="text-[10px] font-bold text-rose-400 uppercase">
              Clã
            </span>
          )}
        </div>
        <div className={`grid ${isHerdado ? "grid-cols-2 gap-1.5" : "grid-cols-1"}`}>
          <CustomSelect
            value={data.origin}
            onChange={(val) =>
              onChange((prev) => ({
                ...prev,
                origin: val,
                clan: val === "Herdado" ? (prev.clan || "Gojo") : "",
              }))
            }
            options={ORIGINS.map((o) => ({ value: o, label: o }))}
          />

          {isHerdado && (
            <CustomSelect
              value={data.clan || "Gojo"}
              onChange={(val) =>
                onChange((prev) => ({ ...prev, clan: val }))
              }
              options={CLANS.map((c) => ({ value: c, label: `Clã ${c}` }))}
              className="border-rose-900/50 text-rose-300"
            />
          )}
        </div>
      </div>

      {/* Técnica Inata */}
      <div className="col-span-2 md:col-span-4">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Técnica Inata
        </label>
        <input
          type="text"
          placeholder="Ex: Proporções, Dez Sombras, Sem Técnica..."
          value={data.technique}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, technique: e.target.value }))
          }
          className="w-full px-2.5 py-1.5 text-sm rounded bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
        />
      </div>

      {/* Jogador */}
      <div className="col-span-2 md:col-span-4">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
          Jogador / Campanha
        </label>
        <input
          type="text"
          placeholder="Nome do Jogador"
          value={data.player}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, player: e.target.value }))
          }
          className="w-full px-2.5 py-1.5 text-sm rounded bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
        />
      </div>
    </div>
  );
}
