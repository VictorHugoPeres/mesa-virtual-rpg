import { FMCharacterData, InvocationPreset, getMaxActiveInvocations } from "@/systems/feiticeiros-e-maldicoes";
import { generateId } from "@/lib/id";
import type { InvocationItem } from "./InvocationCard";
import {
  addInvocationToCombat,
  removeInvocationFromCombat,
  logInvocationRoll,
} from "./invocationCombatClient";

interface ToastApi {
  success: (msg: string) => void;
  info: (msg: string) => void;
  warning: (msg: string) => void;
  error: (msg: string) => void;
}

type ConfirmFn = (opts: {
  title: string;
  message: string;
  confirmText?: string;
  variant?: "danger" | "warning" | "info";
}) => Promise<boolean>;

export function useInvocationActions(
  data: FMCharacterData,
  onChange: (updater: (prev: FMCharacterData) => FMCharacterData) => void,
  toast: ToastApi,
  characterName?: string,
  characterId?: string,
  campaignId?: string,
  confirm?: ConfirmFn
) {
  const invocations = data.invocations || [];
  const maxActive = getMaxActiveInvocations(data.specialization, data.level);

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
          status: "DISMISSED",
          freeReturn: false,
          returnsAtHalf: false,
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
          status: "DISMISSED",
          freeReturn: false,
          returnsAtHalf: false,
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

  async function handleToggleSummon(idx: number) {
    const inv = invocations[idx] as unknown as InvocationItem;
    if (!inv) return;

    if (inv.status === "EXORCISED") {
      toast.error(`${inv.name} foi exorcizada e não pode ser invocada até ser restaurada.`);
      return;
    }

    if (inv.isActive || inv.status === "ACTIVE") {
      onChange((prev) => {
        const list = [...prev.invocations];
        list[idx] = { ...list[idx], isActive: false, status: "DISMISSED", freeReturn: true };
        return { ...prev, invocations: list };
      });
      await removeInvocationFromCombat(campaignId, characterId, inv.id);
      toast.info(`${inv.name} dissipada voluntariamente (retorno grátis com ${inv.hpCurrent} PV).`);
      return;
    }

    const activeCount = invocations.filter((i) => i.isActive || i.status === "ACTIVE").length;
    if (activeCount >= maxActive && confirm) {
      const ok = await confirm({
        title: "Limite de invocações em campo",
        message: `Você já possui ${activeCount} invocação(ões) em campo (limite padrão: ${maxActive}). Habilidades como Controle Disperso permitem exceder esse limite. Invocar mesmo assim?`,
        confirmText: "Invocar",
        variant: "warning",
      });
      if (!ok) return;
    }

    const cost = inv.freeReturn ? 0 : (inv.peCost ?? 2);
    const currentPE = data.energy?.current ?? 0;
    if (currentPE < cost) {
      toast.warning(`PE insuficiente! Você tem ${currentPE} PE, mas invocar ${inv.name} requer ${cost} PE.`);
      return;
    }

    const nextHp = inv.freeReturn
      ? Math.max(1, inv.hpCurrent)
      : inv.returnsAtHalf
        ? Math.ceil(inv.hpMax / 2)
        : inv.hpMax;

    onChange((prev) => {
      const list = [...prev.invocations];
      list[idx] = {
        ...list[idx],
        isActive: true,
        status: "ACTIVE",
        hpCurrent: nextHp,
        freeReturn: false,
      };
      return {
        ...prev,
        energy: { ...prev.energy, current: Math.max(0, (prev.energy?.current ?? 0) - cost) },
        invocations: list,
      };
    });

    const label = cost > 0 ? `Invocação: ${inv.name} (-${cost} PE)` : `Invocação: ${inv.name} (retorno grátis)`;
    logInvocationRoll(campaignId, characterId, characterName || "Personagem", label, cost);

    const added = await addInvocationToCombat(campaignId, characterId, characterName || "Personagem", inv, nextHp);
    toast.success(
      `${inv.name} entrou em campo${cost > 0 ? ` (-${cost} PE)` : " (retorno sem custo)"}${added ? " e no combate ativo" : ""}!`
    );
  }

  function handleRestoreExorcised(idx: number) {
    const inv = invocations[idx];
    if (!inv) return;
    onChange((prev) => {
      const list = [...prev.invocations];
      list[idx] = {
        ...list[idx],
        isActive: false,
        status: "DISMISSED",
        freeReturn: false,
        returnsAtHalf: false,
        hpCurrent: list[idx].hpMax,
      };
      return { ...prev, invocations: list };
    });
    toast.success(`${inv.name} restaurada ao estado normal.`);
  }

  async function handleSendToCombat(inv: InvocationItem) {
    if (!campaignId) return;
    try {
      const added = await addInvocationToCombat(campaignId, characterId, characterName || "Personagem", inv, inv.hpCurrent);
      if (!added) {
        toast.warning("Nenhum combate ativo no momento para adicionar a invocação.");
        return;
      }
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
    handleRestoreExorcised,
    handleSendToCombat,
  };
}
