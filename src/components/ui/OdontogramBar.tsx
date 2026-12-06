"use client";

import React from "react";
import { X } from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import { ANESTHESIA_BLOCKS, STRUCTURE_BY_ID } from "@/data/anatomy";
import type { ToothNumberingSystem } from "@/types/anatomy";

const UPPER_ARCH_FDI = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_ARCH_FDI = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export function OdontogramBar() {
  const open = useAtlasStore((s) => s.odontogramOpen);
  const setOpen = useAtlasStore((s) => s.setOdontogramOpen);
  const selectedId = useAtlasStore((s) => s.selectedId);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const setNumberingSystem = useAtlasStore((s) => s.setNumberingSystem);
  const activeBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const focusStructure = useAtlasStore((s) => s.focusStructure);

  if (!open) return null;

  const activeBlock = ANESTHESIA_BLOCKS.find((b) => b.id === activeBlockId);

  const renderRow = (fdiList: number[], label: string) => (
    <div className="flex items-center gap-1.5">
      <span className="w-11 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
        {label}
      </span>
      <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto py-0.5">
        {fdiList.map((fdi, idx) => {
          const id = `tooth_${fdi}`;
          const tooth = STRUCTURE_BY_ID[id];
          if (!tooth?.toothMeta) return null;
          const isSelected = selectedId === id;
          const isNumb = activeBlock?.anesthetizedToothIds.includes(id) ?? false;
          const displayCode =
            numberingSystem === "FDI"
              ? String(tooth.toothMeta.fdi)
              : numberingSystem === "UNIVERSAL"
              ? String(tooth.toothMeta.universal)
              : tooth.toothMeta.palmer;

          return (
            <React.Fragment key={id}>
              {idx === 8 && <div className="mx-1 h-6 w-px shrink-0 bg-slate-600/80" />}
              <button
                type="button"
                onClick={() => focusStructure(id)}
                title={`${tooth.name} (${tooth.toothMeta.dimensionsMm.overallLength}mm)`}
                className={`flex h-8 min-w-[32px] flex-1 items-center justify-center rounded-lg text-[11px] font-mono font-bold transition sm:min-w-[28px] ${
                  isSelected
                    ? "bg-sky-500 text-slate-950 shadow-sm shadow-sky-400/50"
                    : isNumb
                    ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                    : "bg-slate-800/90 text-slate-200 active:bg-sky-500/30 hover:bg-slate-700 hover:text-white"
                }`}
              >
                {displayCode}
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="pointer-events-auto absolute inset-x-2.5 top-2.5 z-20 mx-auto max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-950/95 p-3 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:left-1/2 sm:w-[94%] sm:-translate-x-1/2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-semibold text-slate-100">32-Tooth Chart</span>
          {/* Built-in numbering switch right on the chart for iPhones & iPads! */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5">
            {(["FDI", "UNIVERSAL", "PALMER"] as ToothNumberingSystem[]).map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => setNumberingSystem(sys)}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                  numberingSystem === sys
                    ? "bg-sky-500/25 text-sky-200"
                    : "text-slate-400"
                }`}
              >
                {sys === "UNIVERSAL" ? "Univ" : sys}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-1.5">
        {renderRow(UPPER_ARCH_FDI, "Upper")}
        {renderRow(LOWER_ARCH_FDI, "Lower")}
      </div>
    </div>
  );
}
