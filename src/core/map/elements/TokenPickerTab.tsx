"use client";

import { useState, useEffect, useMemo } from "react";
import { User, Skull, Plus, Ghost } from "lucide-react";
import { MapElement } from "./elementTypes";
import { generateId } from "@/lib/id";

interface CampaignCharItem {
  id: string;
  name: string;
  type: string;
  avatarUrl?: string | null;
  data: string;
}

interface ParsedInvocationOption {
  ownerId: string;
  ownerName: string;
  invocationId: string;
  name: string;
  avatarUrl?: string;
  invocationType: string;
  grade: string;
  hpCurrent: number;
  hpMax: number;
}

interface TokenPickerTabProps {
  campaignId: string;
  spawnPosition: { x: number; y: number };
  onAddElement: (elem: MapElement) => void;
  onClose: () => void;
}

export function TokenPickerTab({
  campaignId,
  spawnPosition,
  onAddElement,
  onClose,
}: TokenPickerTabProps) {
  const [characters, setCharacters] = useState<CampaignCharItem[]>([]);
  const [tokenSize, setTokenSize] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchChars() {
      setLoading(true);
      try {
        const res = await fetch(`/api/campaigns/${campaignId}/characters`);
        if (res.ok) {
          const data = await res.json();
          setCharacters(data.characters || []);
        }
      } catch (err) {
        console.warn("Erro ao buscar combatentes:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchChars();
  }, [campaignId]);

  const invocations = useMemo<ParsedInvocationOption[]>(() => {
    const list: ParsedInvocationOption[] = [];
    for (const char of characters) {
      try {
        const parsed = JSON.parse(char.data);
        if (!Array.isArray(parsed?.invocations)) continue;
        for (const inv of parsed.invocations) {
          if (!inv?.id || !inv?.name) continue;
          list.push({
            ownerId: char.id,
            ownerName: char.name,
            invocationId: String(inv.id),
            name: String(inv.name),
            avatarUrl: typeof inv.avatarUrl === "string" && inv.avatarUrl.trim() ? inv.avatarUrl.trim() : undefined,
            invocationType: String(inv.invocationType || "Shikigami"),
            grade: String(inv.grade || "4° Grau"),
            hpCurrent: Number(inv.hpCurrent ?? inv.hpMax ?? 10),
            hpMax: Number(inv.hpMax ?? 10),
          });
        }
      } catch {
        // Ignora JSON inválido
      }
    }
    return list;
  }, [characters]);

  function handleAddCharacterToken(char: CampaignCharItem) {
    const isThreat = char.type === "THREAT";
    let hp = isThreat ? 30 : 20;

    try {
      const parsed = JSON.parse(char.data);
      if (parsed.hp?.max) hp = parsed.hp.max;
    } catch {}

    const newElement: MapElement = {
      id: generateId("token"),
      type: "TOKEN",
      name: char.name,
      characterId: char.id,
      tokenType: isThreat ? "THREAT" : "PC",
      imageUrl: char.avatarUrl || undefined,
      currentHp: hp,
      maxHp: hp,
      healthStatus: "Saudável",
      widthCells: tokenSize,
      heightCells: tokenSize,
      rotation: 0,
      x: spawnPosition.x + Math.floor(Math.random() * 40 - 20),
      y: spawnPosition.y + Math.floor(Math.random() * 40 - 20),
    };

    onAddElement(newElement);
    onClose();
  }

  function handleAddInvocationToken(inv: ParsedInvocationOption) {
    const newElement: MapElement = {
      id: generateId("token"),
      type: "TOKEN",
      name: inv.name,
      characterId: inv.ownerId,
      invocationId: inv.invocationId,
      tokenType: "NPC",
      imageUrl: inv.avatarUrl || undefined,
      currentHp: inv.hpCurrent,
      maxHp: inv.hpMax,
      healthStatus: "Saudável",
      widthCells: tokenSize,
      heightCells: tokenSize,
      rotation: 0,
      x: spawnPosition.x + Math.floor(Math.random() * 40 - 20),
      y: spawnPosition.y + Math.floor(Math.random() * 40 - 20),
    };

    onAddElement(newElement);
    onClose();
  }

  return (
    <div className="space-y-4">
      {/* Seletor de Tamanho */}
      <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 border border-white/10">
        <span className="text-xs text-zinc-300 font-medium">Tamanho inicial do Token:</span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setTokenSize(size)}
              className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                tokenSize === size
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {size}x{size}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Combatentes */}
      {loading ? (
        <div className="py-8 text-center text-xs text-zinc-400">Carregando combatentes...</div>
      ) : characters.length === 0 ? (
        <div className="py-8 text-center text-xs text-zinc-400">
          Nenhum combatente cadastrado nesta campanha.
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {characters.map((char) => {
              const isThreat = char.type === "THREAT";
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleAddCharacterToken(char)}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 text-left transition-all group cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border overflow-hidden ${
                      isThreat
                        ? "bg-red-950/80 border-red-500/40 text-red-400"
                        : "bg-blue-950/80 border-blue-500/40 text-blue-400"
                    }`}
                  >
                    {char.avatarUrl ? (
                      <img
                        src={char.avatarUrl}
                        alt={char.name}
                        className="w-full h-full object-cover"
                      />
                    ) : isThreat ? (
                      <Skull className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate group-hover:text-emerald-400">
                      {char.name}
                    </p>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {isThreat ? "Ameaça" : "Personagem"}
                    </span>
                  </div>
                  <Plus className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Invocações & Shikigamis */}
          {invocations.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Ghost className="w-3.5 h-3.5 text-zinc-400" />
                Invocações & Shikigamis ({invocations.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {invocations.map((inv) => (
                  <button
                    key={`${inv.ownerId}-${inv.invocationId}`}
                    type="button"
                    onClick={() => handleAddInvocationToken(inv)}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#14161A] hover:bg-[#1A1D24] border border-[#23272F] text-left transition-all group cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border bg-zinc-900 border-zinc-700 text-zinc-300 overflow-hidden">
                      {inv.avatarUrl ? (
                        <img
                          src={inv.avatarUrl}
                          alt={inv.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Ghost className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-zinc-100 truncate group-hover:text-emerald-400">
                        {inv.name}
                      </p>
                      <span className="text-[10px] text-zinc-400 block truncate">
                        {inv.invocationType} • {inv.grade} • {inv.ownerName}
                      </span>
                    </div>
                    <Plus className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
