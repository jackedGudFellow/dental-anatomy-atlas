"use client";

import React from "react";
import { X, ExternalLink } from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";

export function CreditsModal() {
  const open = useAtlasStore((s) => s.showCreditsModal);
  const setOpen = useAtlasStore((s) => s.setShowCreditsModal);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#0b111c] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-slate-100">
            3D Anatomical Sources & CC BY-SA 4.0 Attribution
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300">
          <p>
            All 243 3D craniofacial, dental, TMJ, cranial nerve, vasculature, salivary
            gland, and musculature meshes in{" "}
            <strong className="text-slate-100">DentAtlas 3D</strong> are exported directly
            from medically validated open-source anatomical datasets via our reproducible
            Blender pipeline (<code>scripts/export_z_anatomy.py</code>):
          </p>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[11px]">
            <div className="font-semibold text-sky-300">Keyboard Shortcuts</div>
            <div className="mt-1.5 grid grid-cols-2 gap-1 text-slate-300">
              <span><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">X</kbd> Fresnel X-Ray Bone</span>
              <span><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">I</kbd> Isolate Selected</span>
              <span><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">H</kbd> Hide Selected</span>
              <span><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">R</kbd> Reset View</span>
              <span><kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> Clear / Close Modal</span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
            <div>
              <a
                href="https://github.com/Z-Anatomy/Models-of-human-anatomy"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:underline"
              >
                Z-Anatomy — Open-Source 3D Human Anatomy Atlas
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="text-[11px] text-slate-400">
                Licensed under Creative Commons Attribution-ShareAlike 4.0 International
                (CC BY-SA 4.0). Organized by Terminologia Anatomica (TA2).
              </p>
            </div>

            <div className="border-t border-slate-800 pt-2">
              <a
                href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:underline"
              >
                BodyParts3D / Anatomography (DBCLS, Japan)
                <ExternalLink className="h-3 w-3" />
              </a>
              <p className="text-[11px] text-slate-400">
                Database Center for Life Science (DBCLS), indexed by the Foundational Model
                of Anatomy (FMA) ontology.
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Clinical descriptions and local anesthesia correlations are verified against{" "}
            <em>Terminologia Anatomica (TA2)</em>, <em>Gray&apos;s Anatomy</em>,{" "}
            <em>Netter&apos;s Head and Neck Anatomy for Dentistry</em>, and{" "}
            <em>Wheeler&apos;s Dental Anatomy</em>. For educational study use only.
          </p>
        </div>
      </div>
    </div>
  );
}
