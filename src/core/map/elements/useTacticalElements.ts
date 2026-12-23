"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MapElement } from "./elementTypes";
import { TacticalMapData } from "../mapTypes";
import { useCampaignSync } from "../../sync/useCampaignSync";
import { SyncEvent } from "../../sync/syncTypes";

interface UseTacticalElementsProps {
  campaignId: string;
  maps: TacticalMapData[];
}

export function useTacticalElements({ campaignId, maps }: UseTacticalElementsProps) {
  const [elementsByMap, setElementsByMap] = useState<Record<string, MapElement[]>>({});
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const saveTimersRef = useRef<Record<string, NodeJS.Timeout>>({});
  const masterClientIdRef = useRef<string>(`master-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);

  // Escuta movimentos atômicos vindos de celulares e outros clientes em tempo real
  const handleSyncEvent = useCallback((event: SyncEvent) => {
    if (event.type === "MAP_ELEMENTS_UPDATE") {
      const payload = event.payload as { mapId: string; elementsData: string; senderId?: string };
      if (!payload?.mapId || !payload?.elementsData) return;
      if (payload.senderId && payload.senderId === masterClientIdRef.current) return;

      try {
        const parsed = JSON.parse(payload.elementsData);
        if (Array.isArray(parsed)) {
          setElementsByMap((prev) => ({
            ...prev,
            [payload.mapId]: parsed,
          }));
        }
      } catch {}
    }
  }, []);

  const { emit } = useCampaignSync({ campaignId, onEvent: handleSyncEvent });

  // Inicializa ou sincroniza os elementos de cada mapa a partir de maps (sem sobrescrever edição pendente)
  useEffect(() => {
    setElementsByMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const m of maps) {
        if (saveTimersRef.current[m.id]) continue;
        let parsedList: MapElement[] = [];
        try {
          const parsed = m.elementsData ? JSON.parse(m.elementsData) : [];
          parsedList = Array.isArray(parsed) ? parsed : [];
        } catch {
          parsedList = [];
        }
        const currentJson = next[m.id] ? JSON.stringify(next[m.id]) : null;
        const incomingJson = JSON.stringify(parsedList);
        if (currentJson !== incomingJson) {
          next[m.id] = parsedList;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [maps]);

  const getElementsByMap = useCallback(
    (mapId: string): MapElement[] => {
      return elementsByMap[mapId] || [];
    },
    [elementsByMap]
  );

  const persistAndBroadcast = useCallback(
    (mapId: string, newElements: MapElement[]) => {
      const jsonStr = JSON.stringify(newElements);

      // Emite sincronização isolada para o Telão e Celulares com mapId específico
      emit("MAP_ELEMENTS_UPDATE", {
        mapId,
        elementsData: jsonStr,
        senderId: masterClientIdRef.current,
      });

      // Salva no SQLite via PUT com debounce por mapa
      if (saveTimersRef.current[mapId]) {
        clearTimeout(saveTimersRef.current[mapId]);
      }

      saveTimersRef.current[mapId] = setTimeout(async () => {
        try {
          await fetch(`/api/campaigns/${campaignId}/maps/${mapId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elementsData: jsonStr }),
          });
        } catch (err) {
          console.warn(`Erro ao salvar elementos do mapa ${mapId}:`, err);
        }
      }, 500);
    },
    [campaignId, emit]
  );

  const addElement = useCallback(
    (mapId: string, elem: MapElement) => {
      setElementsByMap((prev) => {
        const current = prev[mapId] || [];
        const next = [...current, elem];
        persistAndBroadcast(mapId, next);
        return { ...prev, [mapId]: next };
      });
      setSelectedElementId(elem.id);
    },
    [persistAndBroadcast]
  );

  const updateElement = useCallback(
    (mapId: string, updated: MapElement) => {
      setElementsByMap((prev) => {
        const current = prev[mapId] || [];
        const next = current.map((el) => (el.id === updated.id ? updated : el));
        persistAndBroadcast(mapId, next);
        return { ...prev, [mapId]: next };
      });
    },
    [persistAndBroadcast]
  );

  // Arraste visual puro (ZERO rede, 60fps)
  const updateElementVisual = useCallback((mapId: string, updated: MapElement) => {
    setElementsByMap((prev) => {
      const current = prev[mapId] || [];
      const next = current.map((el) => (el.id === updated.id ? updated : el));
      return { ...prev, [mapId]: next };
    });
  }, []);

  // Confirmação ao soltar o clique
  const commitElementMove = useCallback(
    (mapId: string, finalElem: MapElement) => {
      setElementsByMap((prev) => {
        const current = prev[mapId] || [];
        const next = current.map((el) => (el.id === finalElem.id ? finalElem : el));
        persistAndBroadcast(mapId, next);
        return { ...prev, [mapId]: next };
      });
    },
    [persistAndBroadcast]
  );

  const deleteElement = useCallback(
    (mapId: string, id: string) => {
      setElementsByMap((prev) => {
        const current = prev[mapId] || [];
        const next = current.filter((el) => el.id !== id);
        persistAndBroadcast(mapId, next);
        return { ...prev, [mapId]: next };
      });
      setSelectedElementId(null);
    },
    [persistAndBroadcast]
  );

  const transferElement = useCallback(
    async (sourceMapId: string, targetMapId: string, elementId: string) => {
      if (!sourceMapId || !targetMapId || sourceMapId === targetMapId) return;

      let movedElem: MapElement | undefined;
      let newSource: MapElement[] = [];
      let newTarget: MapElement[] = [];

      setElementsByMap((prev) => {
        const srcList = prev[sourceMapId] || [];
        const dstList = prev[targetMapId] || [];
        movedElem = srcList.find((el) => el.id === elementId);
        if (!movedElem) return prev;

        newSource = srcList.filter((el) => el.id !== elementId);
        newTarget = [...dstList, { ...movedElem }];

        return {
          ...prev,
          [sourceMapId]: newSource,
          [targetMapId]: newTarget,
        };
      });

      if (!movedElem) return;

      setSelectedElementId(null);

      // Transmite atualizações imediatas para ambos os mapas na TV e Celulares
      emit("MAP_ELEMENTS_UPDATE", {
        mapId: sourceMapId,
        elementsData: JSON.stringify(newSource),
        senderId: masterClientIdRef.current,
      });
      emit("MAP_ELEMENTS_UPDATE", {
        mapId: targetMapId,
        elementsData: JSON.stringify(newTarget),
        senderId: masterClientIdRef.current,
      });

      // Salva imediatamente no banco para ambos os mapas
      try {
        await Promise.all([
          fetch(`/api/campaigns/${campaignId}/maps/${sourceMapId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elementsData: JSON.stringify(newSource) }),
          }),
          fetch(`/api/campaigns/${campaignId}/maps/${targetMapId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ elementsData: JSON.stringify(newTarget) }),
          }),
        ]);
      } catch (err) {
        console.warn("Erro ao salvar transferência de elemento:", err);
      }
    },
    [campaignId, emit]
  );

  return {
    elementsByMap,
    getElementsByMap,
    selectedElementId,
    setSelectedElementId,
    addElement,
    updateElement,
    updateElementVisual,
    commitElementMove,
    deleteElement,
    transferElement,
  };
}
