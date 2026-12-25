import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DuplicateCharacterButton } from "@/components/DuplicateCharacterButton";
import { getServerSystem } from "@/core/systems-registry/server";

interface CampaignCharacterCardProps {
  campaignId: string;
  systemId?: string;
  char: {
    id: string;
    name: string;
    type: string;
    avatarUrl?: string | null;
    data: string;
  };
}

const COLOR_MAP: Record<string, string> = {
  rose: "#f43f5e",
  sky: "#38bdf8",
  violet: "#a855f7",
  amber: "#f59e0b",
  emerald: "#10b981",
  zinc: "#d4d4d8",
};

export function CampaignCharacterCard({
  campaignId,
  systemId,
  char,
}: CampaignCharacterCardProps) {
  const system = getServerSystem(systemId);
  let summary = null;
  try {
    const parsed = system.adapters.parseCharacter(char.data);
    summary = system.adapters.extractCardSummary?.(parsed) ?? null;
  } catch {
    summary = null;
  }

  return (
    <Link
      href={`/mestre/${campaignId}/fichas/${char.id}`}
      className="group block p-4 sm:p-5 rounded-xl border border-[#23272F]
                 bg-[#14161A] hover:bg-[#1A1D24]
                 hover:border-white/20 transition-all duration-200 shadow-sm"
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {char.avatarUrl && (
            <img
              src={char.avatarUrl}
              alt={char.name}
              className="w-10 h-10 rounded-full object-cover border border-[#23272F] bg-[#0B0C0E] shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-semibold text-zinc-100 group-hover:text-white transition-colors truncate">
                {char.name}
              </h3>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 shrink-0" />
            </div>
            {summary?.subtitle && (
              <p className="text-xs text-zinc-400 mt-0.5 truncate">
                {summary.subtitle}
                {summary.grade ? ` · ${summary.grade}` : ""}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <DuplicateCharacterButton characterId={char.id} characterName={char.name} />
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold border ${
              char.type === "PC"
                ? "bg-sky-500/10 text-sky-400 border-sky-500/20"
                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
            }`}
          >
            {char.type}
          </span>
        </div>
      </div>

      {summary && (
        <>
          {/* Barras de recursos */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            {summary.resources.slice(0, 2).map((res) => (
              <ResourceMini
                key={res.label}
                label={res.label}
                current={res.current}
                max={res.max}
                color={COLOR_MAP[res.colorClass || "sky"] || "#38bdf8"}
              />
            ))}
            {summary.defense !== undefined && (
              <ResourceMini
                label="Defesa"
                current={summary.defense}
                max={null}
                color="#d4d4d8"
              />
            )}
          </div>

          {/* Atributos compactos */}
          {summary.attributes && summary.attributes.length > 0 && (
            <div className="grid grid-cols-6 gap-1 text-center">
              {summary.attributes.map((attr) => {
                const mod = attr.mod;
                return (
                  <div
                    key={attr.key}
                    className="py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F]"
                  >
                    <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                      {attr.key}
                    </p>
                    <p className="text-xs font-bold text-zinc-200">{attr.value}</p>
                    {mod !== undefined && (
                      <p
                        className={`text-[11px] font-medium ${
                          mod > 0
                            ? "text-emerald-400"
                            : mod < 0
                            ? "text-rose-400"
                            : "text-zinc-400"
                        }`}
                      >
                        {mod >= 0 ? `+${mod}` : mod}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </Link>
  );
}

function ResourceMini({
  label,
  current,
  max,
  color,
}: {
  label: string;
  current: number;
  max: number | null;
  color: string;
}) {
  const pct = max ? Math.min(100, (current / max) * 100) : 100;
  return (
    <div>
      <p className="text-[10px] font-semibold text-zinc-500 mb-1 uppercase tracking-wider">
        {label}
      </p>
      <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-xs font-semibold mt-0.5" style={{ color }}>
        {current}
        {max !== null && <span className="text-zinc-500 font-normal">/{max}</span>}
      </p>
    </div>
  );
}
