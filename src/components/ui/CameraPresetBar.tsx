"use client";

import React from "react";
import { CAMERA_PRESETS } from "@/data/anatomy";
import { useAtlasStore } from "@/store/atlasStore";

export function CameraPresetBar() {
  const applyPreset = useAtlasStore((s) => s.applyPreset);

  return (
    <div className="pointer-events-auto absolute bottom-3 left-1/2 z-20 flex max-w-[92%] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-slate-700/70 bg-slate-950/90 px-2 py-1.5 shadow-2xl backdrop-blur-md">
      {CAMERA_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => applyPreset(preset.id)}
          className="whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-sky-500/20 hover:text-sky-200"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
