"use client";

import {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_LABELS,
  FMCharacterData,
  calcAttention,
  calcDefense,
  calcInitiative,
  getModifier,
  getProficiencyBonus,
  getSoulState,
} from "@/systems/feiticeiros-e-maldicoes";

interface PrintHeaderProps {
  name: string;
  type: string;
  avatarUrl?: string | null;
  data: FMCharacterData;
}

function fmtMod(n: number) {
  return n >= 0 ? `+${n}` : `${n}`;
}

export function PrintHeader({ name, type, avatarUrl, data }: PrintHeaderProps) {
  const isRestricted = data.origin === "Restringido" || data.specialization === "Restringido";
  const bt = getProficiencyBonus(data.level);
  const halfLevel = Math.floor(data.level / 2);
  const dexMod = getModifier(data.attributes.DEX ?? 10);
  const defTotal = calcDefense(data);
  const initiative = calcInitiative(data);
  const attention = calcAttention(data);
  const soul = getSoulState(data.integrity.current, data.integrity.max);

  const classEntries = data.classLevels ? Object.entries(data.classLevels) : [];
  const specLabel =
    classEntries.length > 1
      ? classEntries.map(([cls, lvl]) => `${cls} ${lvl}`).join(" / ")
      : data.specialization;

  const originLabel = data.clan ? `${data.origin} (${data.clan})` : data.origin;

  return (
    <section className="space-y-2.5 break-inside-avoid">
      {/* Cabeçalho Principal */}
      <div className="flex items-start gap-3 border-b-2 border-zinc-900 pb-2.5">
        <div className="shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-md border-2 border-zinc-900 bg-zinc-900 text-white font-black tracking-tighter leading-none">
          <span className="text-[10px] tracking-widest uppercase opacity-80">RPG</span>
          <span className="text-lg">D20</span>
        </div>

        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={name}
            className="w-12 h-12 rounded-md object-cover border border-zinc-400 shrink-0"
          />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="text-xl font-black uppercase tracking-tight text-zinc-900 truncate">
              {name || "Sem Nome"}
            </h1>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 border border-zinc-400 rounded text-zinc-700 shrink-0">
              {type} • {data.grade}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-x-3 gap-y-0.5 mt-1 text-[10px] text-zinc-700">
            <div>
              <span className="font-bold text-zinc-900">Origem:</span> {originLabel}
            </div>
            <div className="col-span-2 truncate">
              <span className="font-bold text-zinc-900">Especialização:</span> {specLabel}
            </div>
            <div>
              <span className="font-bold text-zinc-900">Nível:</span> {data.level} (BT +{bt})
            </div>
            <div className="col-span-2 truncate">
              <span className="font-bold text-zinc-900">Jogador:</span> {data.player || "—"}
            </div>
            <div className="col-span-2 truncate">
              <span className="font-bold text-zinc-900">Campanha:</span> {data.campaign || "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Status Vitais */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">
            Pontos de Vida (PV)
          </div>
          <div className="text-base font-black text-zinc-900">
            {data.hp.current} / {data.hp.max}
          </div>
          {data.hp.temp > 0 && (
            <div className="text-[9px] font-semibold text-zinc-600">+{data.hp.temp} Temp</div>
          )}
        </div>

        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">
            {isRestricted ? "Estamina" : "Energia (PE)"}
          </div>
          <div className="text-base font-black text-zinc-900">
            {data.energy.current} / {data.energy.max}
          </div>
          {data.energy.temp > 0 && (
            <div className="text-[9px] font-semibold text-zinc-600">+{data.energy.temp} Temp</div>
          )}
        </div>

        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">
            Integridade da Alma
          </div>
          <div className="text-base font-black text-zinc-900">
            {data.integrity.current} / {data.integrity.max}
          </div>
          <div className="text-[9px] font-semibold text-zinc-700">Estado: {soul.state}</div>
        </div>

        <div className="border border-zinc-400 rounded p-1.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-600">
            Defesa
          </div>
          <div className="text-base font-black text-zinc-900">{defTotal}</div>
          <div className="text-[8.5px] text-zinc-600 leading-tight">
            10 {fmtMod(dexMod)} DES +{halfLevel} Nív +{data.defense?.uniform ?? 0} Unif +
            {data.defense?.shield ?? 0} Esc +{data.defense?.other ?? 0} Out
          </div>
        </div>
      </div>

      {/* Derivados + Morte */}
      <div className="grid grid-cols-5 gap-2 text-center text-[10px]">
        <div className="border border-zinc-300 rounded py-1 px-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Iniciativa</div>
          <div className="font-black text-sm text-zinc-900">{fmtMod(initiative)}</div>
        </div>
        <div className="border border-zinc-300 rounded py-1 px-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Deslocamento</div>
          <div className="font-black text-sm text-zinc-900">{data.movement ?? 9}m</div>
        </div>
        <div className="border border-zinc-300 rounded py-1 px-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Atenção Passiva</div>
          <div className="font-black text-sm text-zinc-900">{attention}</div>
        </div>
        <div className="border border-zinc-300 rounded py-1 px-1.5">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Dados de Vida</div>
          <div className="font-black text-sm text-zinc-900">
            {(data.hitDice?.total ?? data.level) - (data.hitDice?.spent ?? 0)}/
            {data.hitDice?.total ?? data.level} {data.hitDice?.die ?? "d10"}
          </div>
        </div>
        <div className="border border-zinc-300 rounded py-1 px-1.5 flex flex-col justify-center">
          <div className="text-[8.5px] font-bold uppercase text-zinc-500">Testes Morte</div>
          <div className="flex items-center justify-center gap-2 mt-0.5 text-[9px] font-bold">
            <span className="inline-flex items-center gap-0.5">
              S:
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`inline-block w-2.5 h-2.5 rounded-full border border-zinc-700 ${
                    i < (data.deathSaves?.successes ?? 0) ? "bg-zinc-900" : "bg-white"
                  }`}
                />
              ))}
            </span>
            <span className="inline-flex items-center gap-0.5">
              F:
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`inline-block w-2.5 h-2.5 rounded-full border border-zinc-700 ${
                    i < (data.deathSaves?.failures ?? 0) ? "bg-zinc-900" : "bg-white"
                  }`}
                />
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* 6 Atributos */}
      <div className="grid grid-cols-6 gap-2 text-center">
        {ATTRIBUTE_KEYS.map((key) => {
          const val = data.attributes[key] ?? 10;
          const mod = getModifier(val);
          const displayKey = key === "DEX" ? "DES" : key;
          return (
            <div key={key} className="border border-zinc-400 rounded py-1.5 px-1 flex flex-col items-center justify-between">
              <div className="text-[10px] font-black uppercase tracking-wider text-zinc-900 leading-none">
                {displayKey}
              </div>
              <div className="text-[8px] font-semibold uppercase text-zinc-500 leading-tight truncate max-w-full mt-0.5">
                {ATTRIBUTE_LABELS[key]}
              </div>
              <div className="text-lg font-black text-zinc-900 leading-tight mt-0.5">{val}</div>
              <div className="text-[11px] font-bold text-zinc-700 border-t border-zinc-200 mt-0.5 pt-0.5 w-full">
                {fmtMod(mod)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
