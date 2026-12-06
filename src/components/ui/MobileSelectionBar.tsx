"use client";

import React from "react";
import { ChevronUp, Box, Focus } from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import {
  DENTAL_LANDMARK_PINS,
  STRUCTURE_BY_ID,
  formatToothCode,
} from "@/data/anatomy";

/**
 * Compact floating selection pill for iPhone / mobile viewports (<768px).
 * Lets students tap structures in full-screen 3D without a drawer blocking the skull,
 * with 1-tap access to open the full iOS Bottom Sheet Inspector or 3D Tooth Studio.
 */
export function MobileSelectionBar() {
  const selectedId = useAtlasStore((s) => s.selectedId);
  const selectedLandmarkId = useAtlasStore((s) => s.selectedLandmarkId);
  const leftPanelOpen = useAtlasStore((s) => s.leftPanelOpen);
  const rightPanelOpen = useAtlasStore((s) => s.rightPanelOpen);
  const quizActive = useAtlasStore((s) => s.quizActive);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);
  const isolatedId = useAtlasStore((s) => s.isolatedId);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);

  const setRightPanelOpen = useAtlasStore((s) => s.setRightPanelOpen);
  const enterToothStudio = useAtlasStore((s) => s.enterToothStudio);
  const toggleIsolate = useAtlasStore((s) => s.toggleIsolate);

  if (leftPanelOpen || rightPanelOpen || quizActive || toothStudioId) return null;

  const structure = selectedId ? STRUCTURE_BY_ID[selectedId] : null;
  const landmark = selectedLandmarkId
    ? DENTAL_LANDMARK_PINS.find((p) => p.id === selectedLandmarkId) ?? null
    : null;

  if (!structure && !landmark) return null;

  const toothCode = structure ? formatToothCode(structure, numberingSystem) : null;

  return (
    <div className="pointer-events-auto absolute inset-x-3 bottom-[calc(3.35rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-2 rounded-2xl border border-slate-700/80 bg-slate-950/92 px-3 py-2 shadow-2xl backdrop-blur-xl md:hidden">
      <button
        type="button"
        onClick={() => setRightPanelOpen(true)}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs font-bold text-slate-100">
            {landmark ? landmark.name : structure?.name}
          </span>
          {toothCode && (
            <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
              {toothCode}
            </span>
          )}
        </div>
        <div className="truncate text-[10px] text-slate-400">
          {structure?.toothMeta
            ? `Wheeler: ${structure.toothMeta.dimensionsMm.overallLength}mm len · ${structure.toothMeta.dimensionsMm.mesiodistalCrown}mm MD`
            : landmark
            ? landmark.latinName
            : structure?.latinName}
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-1.5">
        {structure?.toothMeta && (
          <button
            type="button"
            onClick={() => enterToothStudio(structure.id)}
            className="flex h-8 items-center gap-1 rounded-xl bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-200 ring-1 ring-sky-400/40"
          >
            <Box className="h-3.5 w-3.5" />
            <span>3D</span>
          </button>
        )}
        {structure && !structure.toothMeta && (
          <button
            type="button"
            onClick={() => toggleIsolate(structure.id)}
            className={`flex h-8 items-center justify-center rounded-xl border px-2 text-[11px] font-medium ${
              isolatedId === structure.id
                ? "border-sky-400 bg-sky-500/25 text-sky-100"
                : "border-slate-700 bg-slate-900 text-slate-300"
            }`}
            aria-label="Isolate structure"
          >
            <Focus className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setRightPanelOpen(true)}
          className="flex h-8 items-center gap-1 rounded-xl bg-slate-100 px-2.5 text-[11px] font-bold text-slate-950"
        >
          <span>Inspect</span>
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
