"use client";

import React from "react";
import { X } from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import { ANESTHESIA_BLOCKS, STRUCTURE_BY_ID } from "@/data/anatomy";
import manifestJson from "../../../public/models/export_manifest.json";

const NODE_CENTERS = manifestJson.nodes as unknown as Record<
  string,
  { center: [number, number, number] }
>;

const UPPER_ARCH_FDI = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_ARCH_FDI = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export function OdontogramBar() {
  const open = useAtlasStore((s) => s.odontogramOpen);
  const setOpen = useAtlasStore((s) => s.setOdontogramOpen);
  const selectedId = useAtlasStore((s) => s.selectedId);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const activeBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const selectStructure = useAtlasStore((s) => s.selectStructure);
  const setLayerVisible = useAtlasStore((s) => s.setLayerVisible);
  const setRightPanelOpen = useAtlasStore((s) => s.setRightPanelOpen);
  const flyCameraTo = useAtlasStore((s) => s.flyCameraTo);

  if (!open) return null;

  const activeBlock = ANESTHESIA_BLOCKS.find((b) => b.id === activeBlockId);

  const handleSelectTooth = (fdi: number) => {
    const id = `tooth_${fdi}`;
    setLayerVisible("dentition", true);
    selectStructure(id);
    setRightPanelOpen(true);
    const meta = NODE_CENTERS[id];
    if (meta) {
      const [x, y, z] = meta.center;
      const sideSign = x === 0 ? 0.2 : Math.sign(x) * 0.55;
      flyCameraTo([x + sideSign * 1.4, y + 0.12, z + 1.45], [x, y, z]);
    }
  };

  const renderRow = (fdiList: number[], label: string) => (
    <div className="flex items-center gap-1.5">
      <span className="w-12 shrink-0 text-[10px] font-semibold uppercase text-slate-400">
        {label}
      </span>
      <div className="flex flex-1 items-center gap-0.5 overflow-x-auto">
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
                onClick={() => handleSelectTooth(fdi)}
                title={`${tooth.name} (FDI ${tooth.toothMeta.fdi} / #${tooth.toothMeta.universal})`}
                className={`flex h-7 min-w-[26px] flex-1 items-center justify-center rounded text-[10px] font-mono font-semibold transition ${
                  isSelected
                    ? "bg-sky-500 text-slate-950 shadow-sm shadow-sky-400/50"
                    : isNumb
                    ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white"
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
    <div className="pointer-events-auto absolute left-1/2 top-3 z-20 w-[94%] max-w-2xl -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/92 p-3 shadow-2xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-semibold text-slate-100">
            Interactive 32-Tooth Odontogram
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300">
            {numberingSystem}
          </span>
          <span className="hidden text-[10px] text-slate-400 sm:inline">
            Patient Right ← | → Patient Left
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="space-y-1.5">
        {renderRow(UPPER_ARCH_FDI, "Upper")}
        {renderRow(LOWER_ARCH_FDI, "Lower")}
      </div>
    </div>
  );
}
