"use client";

import { useState, useEffect, useCallback } from "react";
import { CombatParticipant, getHealthStatus } from "@/core/initiative/initiativeTypes";
import { useCampaignSync } from "@/core/sync/useCampaignSync";
import { MapElement } from "./elementTypes";

/**
 * Carrega o combate ativo e mantém em memória um snapshot leve dos combatentes
 * (status de saúde + condições) para atualizar anéis e badges nos tokens do mapa
 * sem nunca expor PV numérico de inimigos na TV ou no celular.
 */
export function useCombatTokenSync(campaignId?: string) {
  const [participants, setParticipants] = useState<CombatParticipant[]>([]);

  const loadCombat = useCallback(async () => {
    if (!campaignId) return;
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/combat`);
      if (!res.ok) return;
      const data = await res.json();
      setParticipants(data.combatState?.participants ?? []);
    } catch {
      // Silencioso em falhas transitórias
    }
  }, [campaignId]);

  useEffect(() => {
    loadCombat();
  }, [loadCombat]);

  useCampaignSync({
    campaignId: campaignId || "",
    onEvent: (event) => {
      if (event.type === "INITIATIVE_UPDATE") {
        loadCombat();
      }
    },
  });

  const enrichElements = useCallback(
    (elements: MapElement[]): MapElement[] => {
      if (participants.length === 0) return elements;
      return elements.map((el) => {
        if (el.type !== "TOKEN") return el;
        const match =
          (el.participantId && participants.find((p) => p.id === el.participantId)) ||
          (el.invocationId && participants.find((p) => p.invocation?.invocationId === el.invocationId)) ||
          (!el.invocationId && el.characterId && participants.find((p) => !p.invocation && p.characterId === el.characterId)) ||
          participants.find((p) => p.name.toLowerCase() === el.name.toLowerCase());
        if (!match) return el;

        const healthStatus = getHealthStatus(match.currentHp, match.maxHp);
        return {
          ...el,
          healthStatus,
          conditions: match.conditions || [],
        };
      });
    },
    [participants]
  );

  return { enrichElements, participants };
}
