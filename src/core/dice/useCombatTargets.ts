"use client";

import { useState, useEffect, useMemo } from "react";
import { CombatParticipant, CombatState } from "../initiative/initiativeTypes";

export interface CombatTarget {
  id: string;
  name: string;
  type: "PC" | "NPC" | "THREAT";
  defense: number;
  currentHp: number;
  maxHp: number;
  characterId?: string;
  isSelfOption?: boolean;
}

export interface UseCombatTargetsOptions {
  includeSelf?: boolean;
  selfCharacterId?: string;
  selfName?: string;
  selectedTargetId?: string | null;
  onSelectTargetId?: (id: string | null) => void;
}

export function useCombatTargets(
  campaignId?: string,
  excludeName?: string,
  options?: UseCombatTargetsOptions
) {
  const [participants, setParticipants] = useState<CombatParticipant[]>([]);
  const [internalTargetId, setInternalTargetId] = useState<string | null>(null);
  const [hasCombat, setHasCombat] = useState(false);

  const selectedTargetId = options?.selectedTargetId !== undefined ? options.selectedTargetId : internalTargetId;
  const setSelectedTargetId = options?.onSelectTargetId ?? setInternalTargetId;

  useEffect(() => {
    if (!campaignId) {
      setParticipants([]);
      setHasCombat(false);
      return;
    }

    const abortController = new AbortController();

    fetch(`/api/campaigns/${campaignId}/combat`, { signal: abortController.signal })
      .then((res) => res.json())
      .then((data) => {
        const cs: CombatState | undefined = data.combatState;
        if (cs?.participants && cs.participants.length > 0) {
          setHasCombat(true);
          setParticipants(cs.participants);
        } else {
          setHasCombat(false);
          setParticipants([]);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.warn("Erro ao buscar alvos de combate:", err);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [campaignId]);

  const includeSelf = Boolean(options?.includeSelf);
  const selfCharacterId = options?.selfCharacterId;
  const selfName = options?.selfName;

  const targets = useMemo<CombatTarget[]>(() => {
    const visible: CombatTarget[] = participants
      .filter((p) => {
        if (!p.isVisible) return false;
        if (!includeSelf && excludeName && p.name.toLowerCase() === excludeName.toLowerCase()) {
          return false;
        }
        return true;
      })
      .map((p) => ({
        id: p.id,
        name: p.name,
        type: p.type,
        defense: p.defense ?? 10,
        currentHp: p.currentHp,
        maxHp: p.maxHp,
        characterId: p.characterId,
      }));

    if (includeSelf && selfCharacterId) {
      const alreadyInList = visible.some(
        (t) =>
          t.characterId === selfCharacterId ||
          (selfName && t.name.toLowerCase() === selfName.toLowerCase())
      );
      if (!alreadyInList) {
        visible.unshift({
          id: `self:${selfCharacterId}`,
          name: `Si mesmo (${selfName || "Personagem"})`,
          type: "PC",
          defense: 10,
          currentHp: 0,
          maxHp: 0,
          characterId: selfCharacterId,
          isSelfOption: true,
        });
      }
    }

    return visible;
  }, [participants, includeSelf, excludeName, selfCharacterId, selfName]);

  const selectedTarget = targets.find((t) => t.id === selectedTargetId) || null;

  return {
    targets,
    selectedTargetId,
    setSelectedTargetId,
    selectedTarget,
    hasCombat,
  };
}
