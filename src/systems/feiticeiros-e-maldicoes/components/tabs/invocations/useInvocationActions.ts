import { FMCharacterData, InvocationPreset } from "@/systems/feiticeiros-e-maldicoes";
import { generateId } from "@/lib/id";
import type { InvocationItem } from "./InvocationCard";

interface ToastApi {
  success: (msg: string) => void;
  info: (msg: string) => void;
  warning: (msg: string) => void;
  error: (msg: string) => void;
}

export function useInvocationActions(
  data: FMCharacterData,
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void,
  toast: ToastApi,
  characterName?: string,
  characterId?: string,
  campaignId?: string
) {
  const invocations = data.invocations || [];

  function handleAddQuick() {
    onChange((prev) => ({
      ...prev,
      invocations: [
        ...prev.invocations,
        {
          id: generateId("inv"),
          name: `Invocação ${prev.invocations.length + 1}`,
          invocationType: "Shikigami",
          grade: "4° Grau",
          peCost: 2,
          isActive: false,
          isStoredCurse: false,
          hpCurrent: 12,
          hpMax: 12,
          ca: 12,
          movement: 9,
          attributes: { FOR: 12, DEX: 12, CON: 10, INT: 8, SAB: 10, PRE: 8 },
          actionsAndTraits: "AÇÕES:\n• Ataque Básico [Complexa]: +4 para acertar, 2d8+1 físico.",
        },
      ],
    }));
  }

  function handleImportPreset(preset: InvocationPreset) {
    onChange((prev) => ({
      ...prev,
      invocations: [
        ...prev.invocations,
        {
          id: generateId("inv"),
          name: preset.name,
          invocationType: preset.invocationType,
          grade: preset.grade,
          peCost: preset.peCost,
          isActive: false,
          isStoredCurse: false,
          hpCurrent: preset.hp,
          hpMax: preset.hp,
          ca: preset.defense,
          movement: preset.movement,
          attributes: { ...preset.attributes },
          actionsAndTraits: preset.actionsAndTraits,
        },
      ],
    }));
    toast.success(`"${preset.name}" importada para a ficha!`);
  }

  function handleToggleSummon(idx: number) {
    const inv = invocations[idx] as unknown as InvocationItem;
    if (!inv) return;

    if (inv.isActive) {
      onChange((prev) => {
        const list = [...prev.invocations];
        list[idx] = { ...list[idx], isActive: false };
        return { ...prev, invocations: list };
      });
      toast.info(`${inv.name} dissipada.`);
      return;
    }

    const cost = inv.peCost ?? 2;
    const currentPE = data.energy?.current ?? 0;
    if (currentPE < cost) {
      toast.warning(`PE insuficiente! Você tem ${currentPE} PE, mas invocar ${inv.name} requer ${cost} PE.`);
      return;
    }

    onChange((prev) => {
      const list = [...prev.invocations];
      list[idx] = { ...list[idx], isActive: true };
      return {
        ...prev,
        energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - cost) },
        invocations: list,
      };
    });

    if (campaignId) {
      fetch("/api/rolls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "PHYSICAL",
          campaignId,
          characterId,
          roller: characterName || "Personagem",
          formula: `${cost} PE`,
          rawRoll: `Invocou ${inv.name} (-${cost} PE)`,
          modifier: 0,
          total: cost,
          label: `Invocação: ${inv.name}`,
          isCritical: false,
          isFumble: false,
          showOnTv: true,
        }),
      }).catch((e) => console.warn("Erro ao registrar invocação:", e));
    }

    toast.success(`${inv.name} entrou em campo (-${cost} PE)!`);
  }

  async function handleSendToCombat(inv: InvocationItem) {
    if (!campaignId) return;
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/combat`);
      const json = await res.json();
      const combatState = json.combatState;
      if (!combatState || !combatState.isActive) {
        toast.warning("Nenhum combate ativo no momento para adicionar a invocação.");
        return;
      }

      const alreadyIn = combatState.participants.some(
        (p: any) => p.name === inv.name && p.type !== "THREAT"
      );
      if (alreadyIn) {
        toast.info(`${inv.name} já está no combate ativo.`);
        return;
      }

      const dexMod = Math.floor(((inv.attributes?.DEX ?? 10) - 10) / 2);
      const newParticipant = {
        id: generateId("comb"),
        name: inv.name,
        type: "NPC" as const,
        initiative: 10 + dexMod,
        initiativeBonus: dexMod,
        initiativeRolled: false,
        maxHp: inv.hpMax,
        currentHp: inv.hpCurrent,
        defense: inv.ca,
        conditions: [],
        isVisible: true,
        notes: `Invocação de ${characterName || "Personagem"} (${inv.grade})`,
      };

      await fetch(`/api/campaigns/${campaignId}/combat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          combatState: {
            ...combatState,
            participants: [...combatState.participants, newParticipant],
          },
        }),
      });

      toast.success(`${inv.name} enviada para o Rastreador de Combate!`);
    } catch (err) {
      console.error("Erro ao enviar invocação ao combate:", err);
      toast.error("Não foi possível enviar a invocação para o combate.");
    }
  }

  return {
    handleAddQuick,
    handleImportPreset,
    handleToggleSummon,
    handleSendToCombat,
  };
}
