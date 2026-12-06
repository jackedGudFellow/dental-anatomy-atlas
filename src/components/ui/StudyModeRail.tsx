"use client";

import React from "react";
import {
  Compass,
  Sparkles,
  ScanLine,
  Syringe,
  Flame,
  Smile,
  GraduationCap,
} from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import type { StudyModeId } from "@/types/anatomy";

const MODES: Array<{
  id: StudyModeId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
}> = [
  {
    id: "explore",
    label: "Explore",
    icon: Compass,
    activeClass: "bg-slate-100 text-slate-950 shadow-sm",
  },
  {
    id: "xray",
    label: "X-Ray",
    icon: Sparkles,
    activeClass: "bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50",
  },
  {
    id: "radiograph",
    label: "Radiograph",
    icon: ScanLine,
    activeClass: "bg-slate-200/20 text-white ring-1 ring-slate-300/50",
  },
  {
    id: "anesthesia",
    label: "Anesthesia",
    icon: Syringe,
    activeClass: "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50",
  },
  {
    id: "infections",
    label: "Infections",
    icon: Flame,
    activeClass: "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50",
  },
  {
    id: "ortho",
    label: "Braces",
    icon: Smile,
    activeClass: "bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50",
  },
  {
    id: "quiz",
    label: "Quiz (50)",
    icon: GraduationCap,
    activeClass: "bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/50",
  },
];

export function StudyModeRail() {
  const studyMode = useAtlasStore((s) => s.studyMode);
  const setStudyMode = useAtlasStore((s) => s.setStudyMode);
  const odontogramOpen = useAtlasStore((s) => s.odontogramOpen);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);

  if (odontogramOpen || toothStudioId) return null;

  return (
    <div className="no-scrollbar pointer-events-auto absolute left-1/2 top-2.5 z-20 flex max-w-[95%] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-slate-700/70 bg-slate-950/95 p-1 shadow-2xl md:backdrop-blur-xl">
      {MODES.map(({ id, label, icon: Icon, activeClass }) => {
        const active = studyMode === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setStudyMode(id)}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-150 ${
              active
                ? activeClass
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
