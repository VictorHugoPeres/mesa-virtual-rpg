"use client";

import { useState } from "react";
import {
  FMCharacterData,
  detectConsumableEffect,
  applyConsumableUse,
} from "@/systems/feiticeiros-e-maldicoes";
import { useDialog } from "@/core/ui";
import { CursedToolBuilderModal } from "./CursedToolBuilderModal";
import { SpecialItemsCatalogModal } from "./SpecialItemsCatalogModal";
import { Package, Plus, Trash2, Hammer, Backpack, Sparkles } from "lucide-react";

interface InventoryListProps {
  data: FMCharacterData;
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void;
}

export function InventoryList({ data, onChange }: InventoryListProps) {
  const { toast } = useDialog();
  const [isForgeOpen, setIsForgeOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const items = data.inventory || [];
  const strVal = data.attributes["FOR"] ?? 10;
  const maxCapacity = Math.max(10, strVal * 2);
  const currentSlots = items.reduce((acc, it) => acc + (it.slots || 0) * (it.quantity || 1), 0);

  function handleAddFromModal(result: {
    inventoryItem: FMCharacterData["inventory"][number];
    weaponEntry?: FMCharacterData["weapons"][number];
  }) {
    onChange((prev) => ({
      ...prev,
      inventory: [...prev.inventory, result.inventoryItem],
      weapons: result.weaponEntry ? [...prev.weapons, result.weaponEntry] : prev.weapons,
    }));
    toast.success(
      result.weaponEntry
        ? `"${result.inventoryItem.name}" adicionada ao Inventário e à tabela de Armas!`
        : `"${result.inventoryItem.name}" adicionado ao Inventário!`
    );
  }

  function handleUseConsumable(idx: number) {
    const item = items[idx];
    if (!item) return;
    const effect = detectConsumableEffect(item.name, item.description);
    if (!effect) return;

    let msg = "";
    onChange((prev) => {
      const res = applyConsumableUse(prev, idx, effect);
      msg = res.feedback;
      return res.next;
    });
    if (msg) toast.success(msg);
  }

  return (
    <div className="p-4 rounded-xl bg-[#14161A] border border-[#23272F]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-base font-semibold text-zinc-100">Inventário & Equipamentos</h3>
            <p className="text-xs text-zinc-400">
              Capacidade de Carga: {currentSlots} / {maxCapacity} espaços (Força {strVal})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-24 h-2 rounded-full bg-[#0B0C0E] border border-[#23272F] overflow-hidden hidden sm:block mr-1">
            <div
              className={`h-full transition-all duration-300 ${
                currentSlots > maxCapacity ? "bg-rose-500" : "bg-amber-500"
              }`}
              style={{ width: `${Math.min(100, (currentSlots / (maxCapacity || 1)) * 100)}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setIsCatalogOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] hover:border-white/20 text-zinc-200 transition-all cursor-pointer"
          >
            <Backpack className="w-3.5 h-3.5 text-zinc-400" /> 🎒 Catálogo de Ferramentas & Itens
          </button>

          <button
            type="button"
            onClick={() => setIsForgeOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <Hammer className="w-3.5 h-3.5" /> ⚒️ Forjar Ferramenta
          </button>

          <button
            type="button"
            onClick={() => {
              onChange((prev) => ({
                ...prev,
                inventory: [
                  ...prev.inventory,
                  {
                    id: Math.random().toString(36).substring(2, 9),
                    name: "Novo Item",
                    quantity: 1,
                    slots: 1,
                    cost: "1",
                    description: "",
                  },
                ],
              }));
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl bg-[#0B0C0E] hover:bg-[#1A1D24] border border-[#23272F] text-zinc-300 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-zinc-400" /> Rápido
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-zinc-500 py-6 text-center">
          Inventário vazio. Use o <strong>Catálogo</strong> ou o <strong>Forjador de Ferramentas Amaldiçoadas</strong>.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#23272F] text-zinc-400 uppercase tracking-wider text-[10px]">
                <th className="py-2 px-2">Item</th>
                <th className="py-2 px-2 text-center">Qtd.</th>
                <th className="py-2 px-2 text-center">Esp.</th>
                <th className="py-2 px-2 text-center">Custo</th>
                <th className="py-2 px-2">Descrição / Efeito</th>
                <th className="py-2 px-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#23272F]">
              {items.map((item, idx) => {
                const consumable = detectConsumableEffect(item.name, item.description);
                return (
                  <tr key={item.id || idx} className="hover:bg-[#0B0C0E]/50">
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => {
                            const inv = [...prev.inventory];
                            inv[idx] = { ...inv[idx], name: val };
                            return { ...prev, inventory: inv };
                          });
                        }}
                        className="w-full px-2 py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] font-medium text-zinc-100"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          onChange((prev) => {
                            const inv = [...prev.inventory];
                            inv[idx] = { ...inv[idx], quantity: val };
                            return { ...prev, inventory: inv };
                          });
                        }}
                        className="w-12 text-center py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-zinc-100"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        value={item.slots}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          onChange((prev) => {
                            const inv = [...prev.inventory];
                            inv[idx] = { ...inv[idx], slots: val };
                            return { ...prev, inventory: inv };
                          });
                        }}
                        className="w-12 text-center py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-amber-300"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input
                        type="text"
                        value={item.cost}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => {
                            const inv = [...prev.inventory];
                            inv[idx] = { ...inv[idx], cost: val };
                            return { ...prev, inventory: inv };
                          });
                        }}
                        className="w-16 text-center py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-zinc-300"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        placeholder="Propriedades, encantamentos..."
                        value={item.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          onChange((prev) => {
                            const inv = [...prev.inventory];
                            inv[idx] = { ...inv[idx], description: val };
                            return { ...prev, inventory: inv };
                          });
                        }}
                        className="w-full px-2 py-1 rounded-lg bg-[#0B0C0E] border border-[#23272F] text-zinc-300"
                      />
                    </td>
                    <td className="py-2 px-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {consumable && (
                          <button
                            type="button"
                            onClick={() => handleUseConsumable(idx)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                            title="Consumir item (-1) e aplicar recuperação na ficha"
                          >
                            <Sparkles className="w-3 h-3" /> Usar (-1)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onChange((prev) => ({
                              ...prev,
                              inventory: prev.inventory.filter((_, i) => i !== idx),
                            }));
                          }}
                          className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <CursedToolBuilderModal
        isOpen={isForgeOpen}
        onClose={() => setIsForgeOpen(false)}
        ownerLevel={data.level}
        onForgeComplete={handleAddFromModal}
      />

      <SpecialItemsCatalogModal
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        ownerLevel={data.level}
        onAddItem={handleAddFromModal}
      />
    </div>
  );
}
