"use client";

import React from "react";
import { CAMERA_PRESETS } from "@/data/anatomy";
import { useAtlasStore } from "@/store/atlasStore";

export function CameraPresetBar() {
  const applyPreset = useAtlasStore((s) => s.applyPreset);

  return (
    <div className="no-scrollbar pointer-events-auto absolute bottom-[calc(0.6rem+env(safe-area-inset-bottom))] left-1/2 z-20 flex max-w-[95%] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-slate-700/70 bg-slate-950/95 px-2 py-1.5 shadow-2xl md:backdrop-blur-xl">
      {CAMERA_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => applyPreset(preset.id)}
          className="whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium text-slate-300 transition active:bg-sky-500/30 hover:bg-sky-500/20 hover:text-sky-200"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
