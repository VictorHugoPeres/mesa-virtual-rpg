"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { TacticalMapData, CameraState, DEFAULT_CAMERA, MapDisplayMode, MapToolMode, TokenLabelMode } from "./mapTypes";
import { MapHeaderBar } from "./MapHeaderBar";
import { MapToolsToolbar } from "./MapToolsToolbar";
import { SplitEditingToolbar } from "./SplitEditingToolbar";
import { MapEditorCanvas } from "./MapEditorCanvas";
import { EmptyMapState } from "./EmptyMapState";
import { AddMapModal } from "./AddMapModal";
import { AddElementDrawer } from "./elements/AddElementDrawer";
import { CombatQuickDrawer } from "./CombatQuickDrawer";
import { useTacticalElements } from "./elements/useTacticalElements";
import { useTacticalFog } from "./fog/useTacticalFog";
import { useTacticalRuler } from "./ruler/useTacticalRuler";
import { useMapBroadcast } from "./useMapBroadcast";
import { useCampaignSync } from "../sync/useCampaignSync";
import { useDice } from "../dice/DiceContext";
import { Portal, useDialog } from "@/core/ui";

interface CampaignCharItem {
  id: string;
  name: string;
  type: string;
  data: string;
}

interface TacticalMapWorkspaceProps {
  campaignId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TacticalMapWorkspace({ campaignId, isOpen, onClose }: TacticalMapWorkspaceProps) {
  const [maps, setMaps] = useState<TacticalMapData[]>([]);
  const [characters, setCharacters] = useState<CampaignCharItem[]>([]);
  const [selectedMapId, setSelectedMapId] = useState<string>("");
  const [secondaryMapId, setSecondaryMapId] = useState<string>("");
  const [activeEditSlot, setActiveEditSlot] = useState<1 | 2>(1);
  const [gmSplitView, setGmSplitView] = useState(false);
  const [displayMode, setDisplayMode] = useState<MapDisplayMode>("fit");
  const [labelMode, setLabelMode] = useState<TokenLabelMode>("turn_hover");
  const [cameras, setCameras] = useState<Record<string, CameraState>>({});
  const [imageSizes, setImageSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [isProjected, setIsProjected] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showElementsDrawer, setShowElementsDrawer] = useState(false);
  const [showCombatDrawer, setShowCombatDrawer] = useState(false);

  // Ferramentas Etapa 3C
  const [toolMode, setToolMode] = useState<MapToolMode>("select");
  const [brushSize, setBrushSize] = useState<number>(1);

  const { emit } = useCampaignSync({ campaignId });
  const { openRoller } = useDice();
  const { confirm, toast } = useDialog();
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const cameraSyncTimerRef = useRef<NodeJS.Timeout | null>(null);

  const primaryMap = maps.find((m) => m.id === selectedMapId) || maps[0];
  const secondaryMap = maps.find((m) => m.id === secondaryMapId);
  const currentEditingMap = activeEditSlot === 2 && secondaryMap ? secondaryMap : primaryMap;

  const {
    getElementsByMap,
    selectedElementId,
    setSelectedElementId,
    addElement,
    updateElement,
    updateElementVisual,
    commitElementMove,
    deleteElement,
    transferElement,
  } = useTacticalElements({ campaignId, maps });

  const { getFogByMap, coverAll, revealAll, paintCells, commitFog } = useTacticalFog({
    campaignId,
    maps,
  });

  const {
    getRulerByMap,
    shape: rulerShape,
    setShape: setRulerShape,
    showOnTv: showRulerOnTv,
    toggleShowOnTv: toggleShowRulerOnTv,
    updateRuler,
    clearRuler,
  } = useTacticalRuler({ campaignId });

  const { broadcastMapState } = useMapBroadcast({
    campaignId,
    emit,
    displayMode,
    labelMode,
    secondaryMapId,
    secondaryMap,
    cameras,
    getElementsByMap,
    getFogByMap,
  });

  const loadMaps = useCallback(async () => {
    try {
      const [mapsRes, charsRes] = await Promise.all([
        fetch(`/api/campaigns/${campaignId}/maps`),
        fetch(`/api/campaigns/${campaignId}/characters`),
      ]);
      if (mapsRes.ok) {
        const data = await mapsRes.json();
        const list: TacticalMapData[] = data.maps || [];
        setMaps(list);
        setSelectedMapId((prev) =>
          prev && list.some((m) => m.id === prev) ? prev : list[0]?.id || ""
        );
      }
      if (charsRes.ok) {
        const data = await charsRes.json();
        setCharacters(data.characters || []);
      }
    } catch (err) {
      console.warn("Erro ao carregar mapas ou personagens:", err);
    }
  }, [campaignId]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;
      if (e.key === "1") setToolMode("select");
      else if (e.key === "2") setToolMode("fog_reveal");
      else if (e.key === "3") setToolMode("fog_hide");
      else if (e.key === "4") setToolMode("ruler");
      else if (e.key === "Escape") {
        setSelectedElementId(null);
        setToolMode("select");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setSelectedElementId]);

  useEffect(() => {
    if (!isOpen) return;
    loadMaps();

    async function checkActiveMap() {
      try {
        const res = await fetch(`/api/campaigns/${campaignId}/maps/active`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data.activeMap?.isProjected) {
          setIsProjected(true);
          if (data.activeMap.id) {
            setSelectedMapId((prev) => prev || data.activeMap.id);
          }
          if (data.activeMap.displayMode) setDisplayMode(data.activeMap.displayMode);
          if (data.activeMap.labelMode) setLabelMode(data.activeMap.labelMode);
          if (data.activeMap.secondaryMapId) setSecondaryMapId(data.activeMap.secondaryMapId);
        }
      } catch (err) {
        console.warn("Erro ao buscar mapa ativo:", err);
      }
    }
    checkActiveMap();
    // Executa apenas ao abrir o workspace ou trocar de campanha (nunca ao trocar de mapa)
  }, [isOpen, campaignId, loadMaps]);

  async function handleDeleteMap(mapId: string) {
    const target = maps.find((m) => m.id === mapId);
    if (!target) return;

    const ok = await confirm({
      title: "Excluir Mapa",
      message: `Deseja excluir permanentemente o mapa "${target.title}"? Todos os tokens, props e névoa deste mapa serão removidos.`,
      confirmText: "Excluir",
      cancelText: "Cancelar",
      variant: "danger",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/campaigns/${campaignId}/maps/${mapId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Falha ao excluir o mapa.");
        return;
      }

      if (isProjected && (selectedMapId === mapId || secondaryMapId === mapId)) {
        setIsProjected(false);
        broadcastMapState(target, false);
      }

      const remaining = maps.filter((m) => m.id !== mapId);
      setMaps(remaining);
      if (selectedMapId === mapId) {
        setSelectedMapId(remaining[0]?.id || "");
        setActiveEditSlot(1);
      }
      if (secondaryMapId === mapId) {
        setSecondaryMapId("");
      }
      toast.success(`Mapa "${target.title}" excluído.`);
    } catch {
      toast.error("Erro ao excluir o mapa.");
    }
  }

  function handleGridChange(updates: Partial<TacticalMapData>) {
    if (!currentEditingMap) return;
    const targetId = currentEditingMap.id;
    const nextMaps = maps.map((m) => (m.id === targetId ? { ...m, ...updates } : m));
    const updatedPrimary = nextMaps.find((m) => m.id === selectedMapId) || nextMaps[0];
    const updatedSecondary = nextMaps.find((m) => m.id === secondaryMapId);

    setMaps(nextMaps);

    if (isProjected && updatedPrimary) {
      broadcastMapState(updatedPrimary, true, undefined, undefined, updatedSecondary);
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await fetch(`/api/campaigns/${campaignId}/maps/${targetId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
      } catch (err) {
        console.warn("Erro ao salvar ajustes do mapa:", err);
      }
    }, 600);
  }

  function handleCameraChange(newCam: CameraState) {
    if (!currentEditingMap) return;
    setCameras((prev) => ({ ...prev, [currentEditingMap.id]: newCam }));

    if (isProjected && primaryMap && displayMode === "follow" && currentEditingMap.id === primaryMap.id) {
      if (cameraSyncTimerRef.current) clearTimeout(cameraSyncTimerRef.current);
      cameraSyncTimerRef.current = setTimeout(() => {
        broadcastMapState(primaryMap, true);
      }, 120);
    }
  }

  if (!isOpen) return null;

  const currentCam = currentEditingMap ? cameras[currentEditingMap.id] || DEFAULT_CAMERA : DEFAULT_CAMERA;

  const renderEditor = (map: TacticalMapData, slot: 1 | 2, isSplit: boolean) => (
    <MapEditorCanvas
      map={map}
      campaignId={campaignId}
      camera={cameras[map.id] || DEFAULT_CAMERA}
      onCameraChange={(cam) => setCameras((p) => ({ ...p, [map.id]: cam }))}
      onGridChange={handleGridChange}
      labelMode={labelMode}
      onLabelModeChange={(mode) => {
        setLabelMode(mode);
        if (isProjected && primaryMap) {
          broadcastMapState(primaryMap, true, undefined, undefined, undefined, mode);
        }
      }}
      elements={getElementsByMap(map.id)}
      selectedElementId={selectedElementId}
      onSelectElement={setSelectedElementId}
      onUpdateElement={(updated) => updateElement(map.id, updated)}
      onLocalMove={(updated) => updateElementVisual(map.id, updated)}
      onCommitMove={(updated) => commitElementMove(map.id, updated)}
      onDeleteElement={(id) => deleteElement(map.id, id)}
      availableMaps={maps.filter((m) => m.id !== map.id).map((m) => ({ id: m.id, title: m.title }))}
      onTransferElement={(elemId, targetId) => transferElement(map.id, targetId, elemId)}
      badge={isSplit || (displayMode === "split" && secondaryMap) ? `Slot ${slot}: ${map.title}` : undefined}
      isActive={activeEditSlot === slot}
      onActivate={() => setActiveEditSlot(slot)}
      toolMode={toolMode}
      fog={getFogByMap(map.id)}
      brushSize={brushSize}
      onPaintFog={(cells, mode) => paintCells(map.id, cells, mode)}
      onCommitFog={() => commitFog(map.id)}
      ruler={getRulerByMap(map.id)}
      rulerShape={rulerShape}
      showRulerOnTv={showRulerOnTv}
      onRulerChange={(r) => updateRuler(map.id, r)}
      onRulerCommit={(r) => updateRuler(map.id, r)}
      onImageSizeChange={(size) =>
        setImageSizes((prev) =>
          prev[map.id]?.width === size.width && prev[map.id]?.height === size.height
            ? prev
            : { ...prev, [map.id]: size }
        )
      }
    />
  );

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex flex-col bg-[#050508] text-white animate-in fade-in duration-200">
      <MapHeaderBar
        maps={maps}
        selectedMapId={selectedMapId || ""}
        onSelectMapId={(id) => {
          setSelectedMapId(id);
          if (secondaryMapId === id) setSecondaryMapId("");
          setActiveEditSlot(1);
          setIsProjected(false);
        }}
        onOpenAddModal={() => setShowAddModal(true)}
        onDeleteSelectedMap={primaryMap ? () => handleDeleteMap(primaryMap.id) : undefined}
        onOpenElementsDrawer={() => setShowElementsDrawer(true)}
        isProjected={isProjected}
        onToggleProjection={() => {
          if (!primaryMap) return;
          const nextState = !isProjected;
          setIsProjected(nextState);
          broadcastMapState(primaryMap, nextState);
        }}
        displayMode={displayMode}
        onDisplayModeChange={(newMode) => {
          setDisplayMode(newMode);
          if (newMode !== "split") setActiveEditSlot(1);
          if (isProjected && primaryMap) broadcastMapState(primaryMap, true, newMode);
        }}
        secondaryMapId={secondaryMapId}
        onSecondaryMapIdChange={(newSecId) => {
          setSecondaryMapId(newSecId);
          if (isProjected && primaryMap && displayMode === "split") {
            broadcastMapState(primaryMap, true, "split", newSecId);
          }
        }}
        campaignId={campaignId}
        onClose={onClose}
        isCombatOpen={showCombatDrawer}
        onToggleCombatDrawer={() => setShowCombatDrawer(!showCombatDrawer)}
        onOpenDiceModal={() =>
          openRoller({ label: "Rolagem do Mestre", modifier: 0, roller: "Mestre", campaignId })
        }
      />

      {displayMode === "split" && secondaryMap && (
        <SplitEditingToolbar
          map1Title={primaryMap?.title || "Mapa 1"}
          map2Title={secondaryMap.title}
          activeEditSlot={activeEditSlot}
          onSelectSlot={(slot) => setActiveEditSlot(slot)}
          gmSplitView={gmSplitView}
          onToggleGmSplitView={() => setGmSplitView(!gmSplitView)}
        />
      )}

      <div className="relative flex-1 w-full h-full overflow-hidden">
        {currentEditingMap ? (
          gmSplitView && displayMode === "split" && secondaryMap ? (
            <div className="grid grid-cols-2 w-full h-full divide-x-2 divide-emerald-500/40">
              {renderEditor(primaryMap, 1, true)}
              {renderEditor(secondaryMap, 2, true)}
            </div>
          ) : (
            renderEditor(currentEditingMap, activeEditSlot, false)
          )
        ) : (
          <EmptyMapState onOpenAddModal={() => setShowAddModal(true)} />
        )}

        {/* Barra de Ferramentas Flutuante: Selecionar, Névoa e Régua */}
        {currentEditingMap && (
          <MapToolsToolbar
            activeTool={toolMode}
            onSelectTool={setToolMode}
            onCoverAll={() => coverAll(currentEditingMap.id)}
            onRevealAll={() => revealAll(currentEditingMap.id)}
            brushSize={brushSize}
            onBrushSizeChange={setBrushSize}
            rulerShape={rulerShape}
            onRulerShapeChange={setRulerShape}
            showRulerOnTv={showRulerOnTv}
            onToggleShowRulerOnTv={toggleShowRulerOnTv}
            onClearRuler={() => clearRuler(currentEditingMap.id)}
          />
        )}
      </div>

      <AddMapModal
        campaignId={campaignId}
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={loadMaps}
      />

      <AddElementDrawer
        campaignId={campaignId}
        isOpen={showElementsDrawer}
        onClose={() => setShowElementsDrawer(false)}
        onAddElement={(elem) => {
          if (!currentEditingMap) return;
          const imgSize = imageSizes[currentEditingMap.id];
          const grid = Math.max(10, currentEditingMap.gridSize || 50);
          const elemW = Math.max(grid, elem.widthCells * grid);
          const elemH = Math.max(grid, elem.heightCells * grid);
          const maxX = imgSize?.width ? Math.max(0, imgSize.width - elemW) : undefined;
          const maxY = imgSize?.height ? Math.max(0, imgSize.height - elemH) : undefined;
          const clampedX = Math.max(0, maxX !== undefined ? Math.min(elem.x, maxX) : elem.x);
          const clampedY = Math.max(0, maxY !== undefined ? Math.min(elem.y, maxY) : elem.y);
          addElement(currentEditingMap.id, { ...elem, x: Math.round(clampedX), y: Math.round(clampedY) });
        }}
        spawnPosition={(() => {
          const imgSize = currentEditingMap ? imageSizes[currentEditingMap.id] : undefined;
          const rawX = Math.round(-currentCam.panX / (currentCam.zoom || 1) + 250);
          const rawY = Math.round(-currentCam.panY / (currentCam.zoom || 1) + 200);
          if (imgSize?.width && imgSize?.height) {
            const fallbackX = Math.round(imgSize.width / 2);
            const fallbackY = Math.round(imgSize.height / 2);
            const baseX = rawX >= 0 && rawX <= imgSize.width - 50 ? rawX : fallbackX;
            const baseY = rawY >= 0 && rawY <= imgSize.height - 50 ? rawY : fallbackY;
            return { x: Math.max(0, baseX), y: Math.max(0, baseY) };
          }
          return { x: Math.max(0, rawX), y: Math.max(0, rawY) };
        })()}
      />

      {/* Gaveta Rápida de Combate sobre o Mapa Tático */}
      <CombatQuickDrawer
        campaignId={campaignId}
        isOpen={showCombatDrawer}
        onClose={() => setShowCombatDrawer(false)}
        characters={characters}
      />
    </div>
  </Portal>
  );
}
