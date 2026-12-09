"use client";

import { useState } from "react";
import { Portal } from "@/core/ui";
import {
  READY_CURSED_TOOLS,
  ALL_SPECIAL_ITEMS,
  ReadyCursedTool,
  SpecialItemDef,
} from "../../../data";
import { getProficiencyBonus } from "../../../formulas";
import { generateId } from "@/lib/id";
import { X, Search, Plus, Backpack, Sparkles, Swords } from "lucide-react";

type CatalogFilter =
  | "Ferramentas Prontas"
  | "Talismãs"
  | "Pérolas & Fármacos"
  | "Venenos & Óleos"
  | "Acessórios"
  | "Refeições";

interface SpecialItemsCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerLevel: number;
  onAddItem: (result: {
    inventoryItem: {
      id: string;
      name: string;
      quantity: number;
      slots: number;
      cost: string;
      description: string;
    };
    weaponEntry?: {
      name: string;
      attackBonus: number;
      damage: string;
      critical: string;
      damageType: string;
      range: string;
    };
  }) => void;
}

const CATEGORIES: CatalogFilter[] = [
  "Ferramentas Prontas",
  "Talismãs",
  "Pérolas & Fármacos",
  "Venenos & Óleos",
  "Acessórios",
  "Refeições",
];

export function SpecialItemsCatalogModal({
  isOpen,
  onClose,
  ownerLevel,
  onAddItem,
}: SpecialItemsCatalogModalProps) {
  const [category, setCategory] = useState<CatalogFilter>("Ferramentas Prontas");
  const [costFilter, setCostFilter] = useState<number | "todos">("todos");
  const [search, setSearch] = useState("");

  if (!isOpen) return null;

  const ownerBT = getProficiencyBonus(ownerLevel);
  const q = search.trim().toLowerCase();

  const filteredTools = READY_CURSED_TOOLS.filter((t) => {
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.uniqueAbility.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  const filteredSpecials = ALL_SPECIAL_ITEMS.filter((it) => {
    const matchesCat =
      (category === "Talismãs" && it.category === "Talismã") ||
      (category === "Pérolas & Fármacos" && (it.category === "Fármaco" || it.category === "Espiritual")) ||
      (category === "Venenos & Óleos" && it.category === "Mistura") ||
      (category === "Acessórios" && it.category === "Acessório") ||
      (category === "Refeições" && it.category === "Refeição (Cozinheiro)");

    const matchesCost = costFilter === "todos" || it.cost === costFilter;
    const matchesSearch =
      !q || it.name.toLowerCase().includes(q) || it.description.toLowerCase().includes(q);
    return matchesCat && matchesCost && matchesSearch;
  });

  function handleImportTool(tool: ReadyCursedTool) {
    const desc = `[${tool.grade}] Encantamentos: ${tool.enchantments.join(", ")}. ${tool.uniqueAbility}`;
    const weaponEntry =
      tool.toolType === "Arma"
        ? {
            name: tool.name,
            attackBonus: ownerBT,
            damage: tool.damage || "2d8+5",
            critical: tool.critical || "19 / x2",
            damageType: tool.damageType || "Cortante",
            range: tool.range || "Corpo a corpo",
          }
        : undefined;

    onAddItem({
      inventoryItem: {
        id: generateId("tool"),
        name: tool.name,
        quantity: 1,
        slots: tool.slots,
        cost: tool.cost,
        description: desc,
      },
      weaponEntry,
    });
    onClose();
  }

  function handleImportSpecial(item: SpecialItemDef) {
    onAddItem({
      inventoryItem: {
        id: generateId("item"),
        name: item.name,
        quantity: 1,
        slots: item.slots,
        cost: String(item.cost),
        description: `[${item.category} • ${item.action}] ${item.description}`,
      },
    });
    onClose();
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/80 animate-in fade-in duration-150">
        <div className="w-full max-w-4xl h-[92dvh] sm:h-[85vh] bg-[#14161A] border border-[#23272F] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#23272F] bg-[#0B0C0E] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                <Backpack className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">Catálogo de Ferramentas & Itens Especiais</h3>
                <p className="text-xs text-zinc-400">
                  Ferramentas Amaldiçoadas Prontas, Talismãs, Pérolas, Fármacos, Venenos, Acessórios e Refeições.
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filtros */}
          <div className="p-3.5 border-b border-[#23272F] bg-[#0B0C0E]/50 space-y-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                    category === cat
                      ? "bg-rose-600 text-white"
                      : "bg-[#0B0C0E] text-zinc-400 hover:text-white border border-[#23272F]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {category !== "Ferramentas Prontas" ? (
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-zinc-400 mr-1">Custo:</span>
                  {(["todos", 1, 2, 3, 4] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCostFilter(c)}
                      className={`px-2 py-0.5 text-[11px] font-mono font-bold rounded-lg cursor-pointer ${
                        costFilter === c
                          ? "bg-amber-600 text-white"
                          : "bg-[#0B0C0E] text-zinc-400 border border-[#23272F]"
                      }`}
                    >
                      {c === "todos" ? "Todos" : `Custo ${c}`}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Swords className="w-3.5 h-3.5 text-rose-400" /> {filteredTools.length} Ferramentas Prontas da Obra
                </span>
              )}

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar item..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#0B0C0E] border border-[#23272F] text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Lista */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
            {category === "Ferramentas Prontas"
              ? filteredTools.map((tool) => (
                  <div
                    key={tool.id}
                    className="p-4 rounded-xl bg-[#0B0C0E] border border-[#23272F] hover:border-white/20 flex flex-col justify-between space-y-2.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">{tool.name}</h4>
                          <span className="text-[11px] text-zinc-400">{tool.baseItem} • {tool.grade}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/50 text-rose-300 border border-rose-800/40 shrink-0">
                          {tool.toolType}
                        </span>
                      </div>
                      {tool.damage && (
                        <p className="text-[11px] font-mono text-amber-300">
                          Dano: {tool.damage} ({tool.damageType}) • Crit: {tool.critical}
                        </p>
                      )}
                      <p className="text-[11px] text-zinc-400">
                        <strong className="text-zinc-300">Encantamentos:</strong> {tool.enchantments.join(", ")}
                      </p>
                      <p className="text-[11px] text-zinc-300 leading-snug">{tool.uniqueAbility}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleImportTool(tool)}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar {tool.toolType === "Arma" ? "ao Inventário e Armas" : "ao Inventário"}
                    </button>
                  </div>
                ))
              : filteredSpecials.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#0B0C0E] border border-[#23272F] hover:border-white/20 flex flex-col justify-between space-y-2.5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
                            {item.name}
                            {item.consumableEffect && <Sparkles className="w-3 h-3 text-emerald-400" />}
                          </h4>
                          <span className="text-[11px] text-zinc-400">
                            {item.category} • {item.action} • {item.slots} esp.
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#14161A] text-amber-300 border border-[#23272F] shrink-0">
                          Custo {item.cost}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-snug">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleImportSpecial(item)}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#14161A] hover:bg-rose-600 border border-[#23272F] hover:border-rose-500 text-zinc-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar ao Inventário
                    </button>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </Portal>
  );
}
