"use client";

import { FMCharacterData } from "@/systems/feiticeiros-e-maldicoes";
import { TRAINING_LINES_DATA } from "../../data/trainingLines";

interface PrintExtrasProps {
  data: FMCharacterData;
}

export function PrintExtras({ data }: PrintExtrasProps) {
  const maxSlots = Math.max(8, 8 + Math.floor((data.attributes.FOR ?? 10) / 2));
  const usedSlots = (data.inventory ?? []).reduce(
    (sum, item) => sum + (item.slots ?? 1) * (item.quantity ?? 1),
    0
  );

  const p = data.personal;
  const aspectEntries = [
    ["Idade", p?.age],
    ["Gênero", p?.gender],
    ["Altura", p?.height],
    ["Peso", p?.weight],
    ["Olhos", p?.eyes],
    ["Cabelo", p?.hair],
    ["Pele", p?.skin],
    ["Vestimentas", p?.clothing],
    ["Aura", p?.aura],
  ].filter(([, v]) => v && v.trim().length > 0) as [string, string][];

  const textAspects = [
    ["Personalidade", p?.personality],
    ["Ideais", p?.ideals],
    ["Vínculos", p?.bonds],
    ["Defeitos", p?.flaws],
    ["Domínio Inato", p?.innateDomain],
    ["História", p?.backstory],
  ].filter(([, v]) => v && v.trim().length > 0) as [string, string][];

  const activeTrainings = Object.entries(data.trainings || {}).filter(
    ([, t]) => t.stage1 || t.stage2 || t.stage3 || t.stage4 || t.completed
  );

  const invocations = data.invocations ?? [];

  return (
    <div className="space-y-3">
      {/* Inventário */}
      <section className="break-inside-avoid border border-zinc-300 rounded p-2">
        <div className="flex items-center justify-between border-b border-zinc-300 pb-1 mb-1.5">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900">
            Inventário & Equipamento
          </h2>
          <span className="text-[9px] font-mono font-bold text-zinc-700">
            Carga: {usedSlots} / {maxSlots} espaços
          </span>
        </div>
        {data.inventory.length === 0 ? (
          <p className="text-[9.5px] text-zinc-500 italic">Nenhum item registrado.</p>
        ) : (
          <table className="w-full text-[9.5px] border-collapse">
            <thead>
              <tr className="text-left border-b border-zinc-300 text-zinc-600 uppercase text-[8.5px]">
                <th className="py-0.5 pr-2">Item</th>
                <th className="py-0.5 px-1 text-center">Qtd</th>
                <th className="py-0.5 px-1 text-center">Esp.</th>
                <th className="py-0.5 px-1">Custo</th>
                <th className="py-0.5 pl-1">Descrição</th>
              </tr>
            </thead>
            <tbody>
              {data.inventory.map((item, idx) => (
                <tr key={item.id || idx} className="border-b border-zinc-100">
                  <td className="py-0.5 pr-2 font-bold text-zinc-900">{item.name}</td>
                  <td className="py-0.5 px-1 text-center font-mono">{item.quantity}</td>
                  <td className="py-0.5 px-1 text-center font-mono">{item.slots}</td>
                  <td className="py-0.5 px-1 text-zinc-700">{item.cost || "—"}</td>
                  <td className="py-0.5 pl-1 text-zinc-700">{item.description || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Aspectos Pessoais */}
      {(aspectEntries.length > 0 || textAspects.length > 0) && (
        <section className="break-inside-avoid border border-zinc-300 rounded p-2 space-y-1.5">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-300 pb-0.5">
            Aspectos Pessoais & História
          </h2>
          {aspectEntries.length > 0 && (
            <div className="grid grid-cols-3 gap-x-3 gap-y-0.5 text-[9.5px]">
              {aspectEntries.map(([label, val]) => (
                <div key={label}>
                  <span className="font-bold text-zinc-900">{label}:</span>{" "}
                  <span className="text-zinc-800">{val}</span>
                </div>
              ))}
            </div>
          )}
          {textAspects.map(([label, val]) => (
            <div key={label} className="text-[9.5px]">
              <div className="font-bold text-zinc-900">{label}</div>
              <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug">{val}</p>
            </div>
          ))}
        </section>
      )}

      {/* Invocações */}
      {invocations.length > 0 && (
        <section className="space-y-1.5">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-900 pb-0.5">
            Invocações / Shikigamis ({invocations.length})
          </h2>
          {invocations.map((inv, idx) => (
            <div
              key={inv.id || idx}
              className="break-inside-avoid border border-zinc-300 rounded p-2 text-[9.5px] space-y-1"
            >
              <div className="flex items-start gap-2">
                {inv.avatarUrl && (
                  <img
                    src={inv.avatarUrl}
                    alt={inv.name}
                    className="w-9 h-9 rounded object-cover border border-zinc-400 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-zinc-900">{inv.name}</span>
                    <span className="text-[8.5px] font-mono text-zinc-700 shrink-0">
                      {inv.grade} • PV {inv.hpCurrent}/{inv.hpMax} • Def {inv.ca} • {inv.movement}m
                    </span>
                  </div>
                  <div className="text-[8.5px] font-mono text-zinc-700 mt-0.5">
                    FOR {inv.attributes.FOR} | DES {inv.attributes.DEX} | CON {inv.attributes.CON} | INT{" "}
                    {inv.attributes.INT} | SAB {inv.attributes.SAB} | PRE {inv.attributes.PRE}
                  </div>
                </div>
              </div>
              {inv.actions && inv.actions.length > 0 && (
                <div className="space-y-0.5 border-t border-zinc-200 pt-1">
                  {inv.actions.map((act, ai) => (
                    <div key={act.id || ai} className="text-[9px] text-zinc-800">
                      <span className="font-bold text-zinc-900">{act.name}</span>{" "}
                      <span className="text-zinc-600">({act.actionType})</span>
                      {act.description ? `: ${act.description}` : ""}
                    </div>
                  ))}
                </div>
              )}
              {inv.actionsAndTraits && (
                <p className="text-[9px] text-zinc-800 whitespace-pre-line leading-snug border-t border-zinc-200 pt-1">
                  {inv.actionsAndTraits}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Treinamentos (apenas linhas com >= 1/4 etapas concluídas) */}
      {activeTrainings.length > 0 && (
        <section className="break-inside-avoid border border-zinc-300 rounded p-2">
          <h2 className="text-[11px] font-black uppercase tracking-wider text-zinc-900 border-b border-zinc-300 pb-1 mb-1.5">
            Treinamentos em Andamento / Concluídos
          </h2>
          <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
            {activeTrainings.map(([key, t]) => {
              const baseId = key.split("::")[0];
              const def = TRAINING_LINES_DATA.find((l) => l.id === baseId);
              const doneCount = [t.stage1, t.stage2, t.stage3, t.stage4].filter(Boolean).length;
              return (
                <div key={key} className="border border-zinc-200 rounded px-2 py-1 flex items-center justify-between gap-2">
                  <div className="min-w-0 truncate">
                    <span className="font-bold text-zinc-900">{def?.name || baseId}</span>
                    {t.targetLabel && <span className="text-zinc-600"> — {t.targetLabel}</span>}
                  </div>
                  <span className="font-mono font-bold text-zinc-900 shrink-0">
                    {doneCount}/4{t.completed ? " ✓" : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
