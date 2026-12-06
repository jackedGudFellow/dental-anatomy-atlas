"use client";

import React, { useState } from "react";
import { X, Compass } from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import { STRUCTURE_BY_ID, TOOTH_CUTAWAY_LAYERS } from "@/data/anatomy";

export function ToothCutawayModal() {
  const toothCutawayId = useAtlasStore((s) => s.toothCutawayId);
  const setToothCutawayId = useAtlasStore((s) => s.setToothCutawayId);
  const [activeLayerId, setActiveLayerId] = useState<string>("pulp");

  if (!toothCutawayId) return null;
  const tooth = STRUCTURE_BY_ID[toothCutawayId];
  if (!tooth || !tooth.toothMeta) return null;

  const activeLayer =
    TOOTH_CUTAWAY_LAYERS.find((l) => l.id === activeLayerId) ?? TOOTH_CUTAWAY_LAYERS[0];

  const { roots, toothClass } = tooth.toothMeta;
  const isAnterior = toothClass === "incisor" || toothClass === "canine";
  const isTrifurcated = roots >= 3;
  const isBifurcated = roots === 2;

  // Dynamic crown & root SVG paths matching 1-root anterior, 2-root bifurcated, or 3-root trifurcated molars
  const enamelPath = isAnterior
    ? "M 104 166 C 96 116 112 52 160 36 C 208 52 224 116 216 166 C 194 174 126 174 104 166 Z"
    : "M 84 164 C 72 110 86 46 120 40 C 142 36 150 56 160 56 C 170 56 178 36 200 40 C 234 46 248 110 236 164 C 216 172 104 172 84 164 Z";

  const dentinPath = isTrifurcated
    ? "M 100 162 C 92 114 104 64 128 58 C 144 55 152 70 160 70 C 168 70 176 55 192 58 C 216 64 228 114 220 162 L 222 312 Q 214 324 206 310 L 180 228 L 166 324 Q 160 334 154 324 L 140 228 L 114 310 Q 106 324 98 312 Z"
    : isBifurcated
    ? "M 102 162 C 94 114 106 64 130 58 C 144 55 152 70 160 70 C 168 70 176 55 190 58 C 214 64 226 114 218 162 L 208 310 Q 198 322 190 308 L 160 218 L 130 308 Q 122 322 112 310 Z"
    : "M 116 162 C 110 116 122 68 160 54 C 198 68 210 116 204 162 Q 190 314 160 324 Q 130 314 116 162 Z";

  const cementumPath = isTrifurcated
    ? "M 94 166 L 92 318 Q 106 336 120 316 L 140 238 L 150 330 Q 160 344 170 330 L 180 238 L 200 316 Q 214 336 228 318 L 226 166 Z"
    : isBifurcated
    ? "M 97 166 L 106 320 Q 118 336 132 318 L 160 228 L 188 318 Q 202 336 214 320 L 223 166 Z"
    : "M 110 166 Q 124 328 160 334 Q 196 328 210 166 Z";

  const pdlPath = isTrifurcated
    ? "M 90 168 L 88 324 Q 106 344 124 322 L 140 248 L 146 334 Q 160 350 174 334 L 180 248 L 196 322 Q 214 344 232 324 L 230 168"
    : isBifurcated
    ? "M 92 168 L 100 328 Q 118 346 136 326 L 160 238 L 184 326 Q 202 346 220 328 L 228 168"
    : "M 105 168 Q 120 336 160 342 Q 200 336 215 168";

  const pulpPath = isTrifurcated
    ? "M 132 104 Q 146 116 160 116 Q 174 116 188 104 C 196 130 192 158 186 184 L 214 324 L 208 324 L 178 192 L 164 192 L 163 334 L 157 334 L 156 192 L 142 192 L 112 324 L 106 324 L 134 184 C 128 158 124 130 132 104 Z"
    : isBifurcated
    ? "M 134 102 Q 144 116 160 116 Q 176 116 186 102 C 194 128 190 158 184 186 L 200 326 L 194 326 L 172 190 L 148 190 L 126 326 L 120 326 L 136 186 C 130 158 126 128 134 102 Z"
    : "M 146 96 Q 160 80 174 96 C 178 136 172 178 163 330 L 157 330 C 148 178 142 136 146 96 Z";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-md sm:items-center sm:p-4">
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-slate-700/80 bg-[#0b111c] pb-[env(safe-area-inset-bottom)] shadow-2xl sm:rounded-2xl sm:pb-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-100">
                Internal Tooth Cross-Section — {tooth.name}
              </h2>
              <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                FDI {tooth.toothMeta.fdi} · #{tooth.toothMeta.universal} ·{" "}
                {tooth.toothMeta.palmer}
              </span>
              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {roots === 3
                  ? "Trifurcated (3 Roots)"
                  : roots === 2
                  ? "Bifurcated (2 Roots)"
                  : "Single-Rooted"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Click any histological layer (including Gingiva, PDL, and Apical Bundle) to
              inspect mineralization & endodontic landmarks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToothCutawayId(null)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-12">
          {/* Interactive Medical SVG Cutaway */}
          <div className="relative flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/90 p-4 md:col-span-6">
            <div className="mb-2 flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1 text-sky-400">
                <Compass className="h-3.5 w-3.5" />
                {tooth.toothMeta.arch === "maxillary" ? "Palatal ←" : "Lingual ←"}
              </span>
              <span className="text-emerald-300">Occlusal / Incisal ↑</span>
              <span className="text-sky-400">→ Buccal / Labial</span>
            </div>

            <svg
              viewBox="0 0 320 380"
              className="h-72 w-full max-w-[300px] select-none"
              role="img"
              aria-label="Sagittal cutaway diagram of internal tooth anatomy"
            >
              {/* Alveolar Bone Proper (Lamina Dura) */}
              <path
                d="M 24 175 L 86 175 L 88 352 L 232 352 L 234 175 L 296 175 L 296 368 L 24 368 Z"
                fill="#475569"
                stroke={activeLayerId === "alveolar_bone" ? "#38bdf8" : "#94a3b8"}
                strokeWidth={activeLayerId === "alveolar_bone" ? 3 : 1.5}
                className="cursor-pointer transition hover:opacity-90"
                onClick={() => setActiveLayerId("alveolar_bone")}
              />

              {/* Clickable Gingiva */}
              <path
                d="M 24 175 Q 58 140 94 162 L 94 178 L 24 178 Z M 296 175 Q 262 140 226 162 L 226 178 L 296 178 Z"
                fill="#e07a85"
                stroke={activeLayerId === "gingiva" ? "#38bdf8" : "#fda4af"}
                strokeWidth={activeLayerId === "gingiva" ? 3 : 1}
                className="cursor-pointer transition hover:opacity-90"
                onClick={() => setActiveLayerId("gingiva")}
              />

              {/* Periodontal Ligament (PDL) Space */}
              <path
                d={pdlPath}
                fill="none"
                stroke={activeLayerId === "pdl" ? "#38bdf8" : "#fb923c"}
                strokeWidth={activeLayerId === "pdl" ? 9 : 6}
                strokeDasharray="4 3"
                className="cursor-pointer"
                onClick={() => setActiveLayerId("pdl")}
              />

              {/* Cementum */}
              <path
                d={cementumPath}
                fill="#e7d3a7"
                stroke={activeLayerId === "cementum" ? "#38bdf8" : "#d4b483"}
                strokeWidth={activeLayerId === "cementum" ? 3 : 1.5}
                className="cursor-pointer"
                onClick={() => setActiveLayerId("cementum")}
              />

              {/* Enamel Crown */}
              <path
                d={enamelPath}
                fill="#f8fafc"
                stroke={activeLayerId === "enamel" ? "#38bdf8" : "#cbd5e1"}
                strokeWidth={activeLayerId === "enamel" ? 3.5 : 1.5}
                className="cursor-pointer"
                onClick={() => setActiveLayerId("enamel")}
              />

              {/* Dentin Bulk */}
              <path
                d={dentinPath}
                fill="#fde68a"
                stroke={activeLayerId === "dentin" ? "#38bdf8" : "#eab308"}
                strokeWidth={activeLayerId === "dentin" ? 3 : 1}
                className="cursor-pointer"
                onClick={() => setActiveLayerId("dentin")}
              />

              {/* Pulp Chamber & Root Canals */}
              <path
                d={pulpPath}
                fill="#f43f5e"
                stroke={activeLayerId === "pulp" ? "#38bdf8" : "#be123c"}
                strokeWidth={activeLayerId === "pulp" ? 3 : 1}
                className="cursor-pointer"
                onClick={() => setActiveLayerId("pulp")}
              />

              {/* Apical Neurovascular Bundle */}
              <g
                className="cursor-pointer"
                onClick={() => setActiveLayerId("apical_bundle")}
              >
                {isTrifurcated ? (
                  <>
                    <path
                      d="M 109 324 Q 109 358 160 360 Q 211 358 211 324 M 160 334 L 160 362"
                      fill="none"
                      stroke={activeLayerId === "apical_bundle" ? "#38bdf8" : "#facc15"}
                      strokeWidth="4.5"
                    />
                    <circle cx="109" cy="324" r="4.8" fill="#facc15" />
                    <circle cx="160" cy="334" r="4.8" fill="#facc15" />
                    <circle cx="211" cy="324" r="4.8" fill="#facc15" />
                  </>
                ) : isBifurcated ? (
                  <>
                    <path
                      d="M 123 326 Q 123 356 160 360 Q 197 356 197 326"
                      fill="none"
                      stroke={activeLayerId === "apical_bundle" ? "#38bdf8" : "#facc15"}
                      strokeWidth="4.5"
                    />
                    <circle cx="123" cy="326" r="5" fill="#facc15" />
                    <circle cx="197" cy="326" r="5" fill="#facc15" />
                  </>
                ) : (
                  <>
                    <path
                      d="M 160 330 L 160 364 M 110 360 L 210 360"
                      fill="none"
                      stroke={activeLayerId === "apical_bundle" ? "#38bdf8" : "#facc15"}
                      strokeWidth="4.5"
                    />
                    <circle cx="160" cy="330" r="5.5" fill="#facc15" />
                  </>
                )}
              </g>
            </svg>

            <div className="mt-2 flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Cervical Line (CEJ)</span>
              <span className="text-amber-300">↓ Apical Foramen</span>
              <span>Mesial / Distal Axis</span>
            </div>
          </div>

          {/* Layer Selector & Clinical Details */}
          <div className="flex flex-col gap-3 md:col-span-6">
            <div className="grid grid-cols-2 gap-1.5">
              {TOOTH_CUTAWAY_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition ${
                    activeLayerId === layer.id
                      ? "border-sky-400 bg-sky-500/15 text-sky-100"
                      : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="truncate">{layer.name}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: activeLayer.color }}
                />
                <h3 className="text-sm font-bold text-slate-100">{activeLayer.name}</h3>
              </div>
              <p className="text-[11px] font-medium text-sky-300">
                Composition: {activeLayer.mineralization}
              </p>
              <p className="leading-relaxed text-slate-300">{activeLayer.description}</p>
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/25 p-2.5 text-[11px] text-amber-100">
                <strong>Clinical Note:</strong> {activeLayer.clinicalNote}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-[11px] text-slate-300">
              <div>
                <strong className="text-emerald-300">Wheeler&apos;s Specs:</strong>{" "}
                Crown {tooth.toothMeta.dimensionsMm.crownLength} mm · Root{" "}
                {tooth.toothMeta.dimensionsMm.rootLength} mm · Overall{" "}
                {tooth.toothMeta.dimensionsMm.overallLength} mm · MD{" "}
                {tooth.toothMeta.dimensionsMm.mesiodistalCrown} mm · FL{" "}
                {tooth.toothMeta.dimensionsMm.faciolingualCrown} mm
              </div>
              <div className="mt-1">
                <strong className="text-slate-100">Root & Canal Summary:</strong>{" "}
                {tooth.toothMeta.rootDescription} · {tooth.toothMeta.canals}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
