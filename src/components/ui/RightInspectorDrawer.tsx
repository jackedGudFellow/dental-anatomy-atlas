"use client";

import React from "react";
import {
  Focus,
  EyeOff,
  Microscope,
  Sparkles,
  MapPin,
  RotateCcw,
  Box,
  Droplets,
  HeartPulse,
  Ruler,
} from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import {
  DENTAL_LANDMARK_PINS,
  STRUCTURE_BY_ID,
  formatToothCode,
  getToothStudioFeatures,
} from "@/data/anatomy";

export function RightInspectorDrawer() {
  const selectedId = useAtlasStore((s) => s.selectedId);
  const selectedLandmarkId = useAtlasStore((s) => s.selectedLandmarkId);
  const rightPanelOpen = useAtlasStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAtlasStore((s) => s.setRightPanelOpen);
  const isolatedId = useAtlasStore((s) => s.isolatedId);
  const hiddenIds = useAtlasStore((s) => s.hiddenIds);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const toggleIsolate = useAtlasStore((s) => s.toggleIsolate);
  const toggleHideStructure = useAtlasStore((s) => s.toggleHideStructure);
  const setToothCutawayId = useAtlasStore((s) => s.setToothCutawayId);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);
  const enterToothStudio = useAtlasStore((s) => s.enterToothStudio);
  const exitToothStudio = useAtlasStore((s) => s.exitToothStudio);
  const resetVisibility = useAtlasStore((s) => s.resetVisibility);

  const structure = selectedId ? STRUCTURE_BY_ID[selectedId] : null;
  const landmark = selectedLandmarkId
    ? DENTAL_LANDMARK_PINS.find((p) => p.id === selectedLandmarkId) ?? null
    : null;

  if (!rightPanelOpen) return null;

  const studioFeatures =
    structure && toothStudioId === structure.id
      ? getToothStudioFeatures(structure)
      : [];

  return (
    <>
      {/* Mobile tap-to-dismiss backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] md:hidden"
        onClick={() => setRightPanelOpen(false)}
      />

      <aside className="fixed inset-x-0 bottom-0 z-40 flex max-h-[82dvh] w-full shrink-0 flex-col rounded-t-3xl border-t border-slate-700/80 bg-[#090e18]/98 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-xl md:relative md:inset-auto md:z-20 md:h-full md:max-h-none md:w-80 md:rounded-none md:border-l md:border-t-0 md:border-slate-800/80 md:bg-[#090e18]/94 md:pb-0 xl:w-96">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Clinical Anatomy Inspector
          </h2>
          <button
            type="button"
            onClick={() => setRightPanelOpen(false)}
            className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-sky-300 xl:hidden"
          >
            Done
          </button>
        </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {landmark ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 rounded-lg bg-amber-500/15 p-2 text-amber-400 ring-1 ring-amber-400/30">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">{landmark.name}</h3>
                <p className="text-xs italic text-slate-400">{landmark.latinName}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                Structures Transmitted / Role
              </div>
              <p className="mt-1 leading-relaxed text-slate-200">{landmark.transmits}</p>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-3 text-xs">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Dental Clinical Relevance
              </div>
              <p className="mt-1 leading-relaxed text-amber-100/90">
                {landmark.clinicalRelevance}
              </p>
            </div>
          </div>
        ) : structure ? (
          <>
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-300 ring-1 ring-sky-400/30">
                  {structure.ta2Id}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                  {structure.fmaId}
                </span>
                {structure.toothMeta && (
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/40">
                    {formatToothCode(structure, numberingSystem)}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-bold leading-snug text-slate-100">
                {structure.name}
              </h3>
              <p className="text-xs italic text-slate-400">{structure.latinName}</p>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleIsolate(structure.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                  isolatedId === structure.id
                    ? "border-sky-400 bg-sky-500/25 text-sky-100"
                    : "border-slate-700/80 bg-slate-900/90 text-slate-200 hover:border-slate-600"
                }`}
              >
                <Focus className="h-3.5 w-3.5" />
                {isolatedId === structure.id ? "Un-Isolate" : "Isolate"}
              </button>

              <button
                type="button"
                onClick={() => toggleHideStructure(structure.id)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Hide
              </button>

              {structure.toothMeta && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      toothStudioId === structure.id
                        ? exitToothStudio()
                        : enterToothStudio(structure.id)
                    }
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      toothStudioId === structure.id
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40 hover:bg-sky-500/30"
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    {toothStudioId === structure.id ? "Exit Studio" : "3D Studio"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setToothCutawayId(structure.id)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500/20 px-2.5 py-2 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40 transition hover:bg-indigo-500/30"
                  >
                    <Microscope className="h-3.5 w-3.5" />
                    Cutaway
                  </button>
                </>
              )}
            </div>

            {/* 3D Tooth Studio Feature List */}
            {studioFeatures.length > 0 && (
              <div className="space-y-1.5 rounded-xl border border-sky-500/35 bg-sky-950/30 p-3 text-[11px]">
                <div className="font-semibold text-sky-200">
                  3D Morphology Landmarks Pinned:
                </div>
                {studioFeatures.map((f) => (
                  <div key={f.id} className="rounded-lg bg-slate-950/60 p-2">
                    <div className="font-semibold text-sky-300">{f.label}</div>
                    <p className="mt-0.5 text-[10px] text-slate-300">{f.description}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Summary */}
            <p className="text-xs leading-relaxed text-slate-300">
              {structure.summary}
            </p>

            {/* Tooth Specific Table + Wheeler's Exact Millimeter Morphometrics */}
            {structure.toothMeta && (
              <>
                <div className="space-y-2.5 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                      <Ruler className="h-3.5 w-3.5" />
                      Wheeler&apos;s Exact Dimensions (mm)
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-100">
                      {structure.toothMeta.dimensionsMm.overallLength.toFixed(1)} mm total
                    </span>
                  </div>

                  {/* Proportional Crown-to-Root Visual Ratio Bar */}
                  <div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="bg-sky-400"
                        style={{
                          width: `${
                            (structure.toothMeta.dimensionsMm.crownLength /
                              structure.toothMeta.dimensionsMm.overallLength) *
                            100
                          }%`,
                        }}
                      />
                      <div className="flex-1 bg-amber-400/80" />
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] font-mono">
                      <span className="text-sky-300">
                        Crown: {structure.toothMeta.dimensionsMm.crownLength.toFixed(1)} mm
                      </span>
                      <span className="text-amber-300">
                        Root: {structure.toothMeta.dimensionsMm.rootLength.toFixed(1)} mm
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="rounded-lg bg-slate-950/80 p-2">
                      <div className="text-[10px] text-slate-400">Mesiodistal (MD)</div>
                      <div className="mt-0.5 font-mono font-bold text-slate-100">
                        {structure.toothMeta.dimensionsMm.mesiodistalCrown.toFixed(1)} mm{" "}
                        <span className="text-[10px] font-normal text-slate-400">
                          (cervix {structure.toothMeta.dimensionsMm.mesiodistalCervix.toFixed(1)})
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 p-2">
                      <div className="text-[10px] text-slate-400">
                        {structure.toothMeta.toothClass === "incisor" ||
                        structure.toothMeta.toothClass === "canine"
                          ? "Labiolingual (LL)"
                          : "Buccolingual (BL)"}
                      </div>
                      <div className="mt-0.5 font-mono font-bold text-slate-100">
                        {structure.toothMeta.dimensionsMm.faciolingualCrown.toFixed(1)} mm{" "}
                        <span className="text-[10px] font-normal text-slate-400">
                          (cervix {structure.toothMeta.dimensionsMm.faciolingualCervix.toFixed(1)})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                  <div className="grid grid-cols-3 gap-1.5 text-center">
                    <div className="rounded-lg bg-slate-950/80 p-1.5">
                      <div className="text-[10px] text-slate-400">FDI</div>
                      <div className="font-mono font-bold text-sky-300">
                        {structure.toothMeta.fdi}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 p-1.5">
                      <div className="text-[10px] text-slate-400">Universal</div>
                      <div className="font-mono font-bold text-sky-300">
                        #{structure.toothMeta.universal}
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/80 p-1.5">
                      <div className="text-[10px] text-slate-400">Palmer</div>
                      <div className="font-mono font-bold text-sky-300">
                        {structure.toothMeta.palmer}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-1 text-[11px]">
                    <p>
                      <strong className="text-slate-400">Roots ({structure.toothMeta.roots}):</strong>{" "}
                      <span className="text-slate-200">{structure.toothMeta.rootDescription}</span>
                    </p>
                    <p>
                      <strong className="text-slate-400">Root Canals:</strong>{" "}
                      <span className="text-slate-200">{structure.toothMeta.canals}</span>
                    </p>
                    <p>
                      <strong className="text-slate-400">Eruption:</strong>{" "}
                      <span className="text-slate-200">{structure.toothMeta.eruptionYears}</span>
                    </p>
                    <p>
                      <strong className="text-slate-400">Innervation:</strong>{" "}
                      <span className="text-amber-200">{structure.toothMeta.innervation}</span>
                    </p>
                    <p>
                      <strong className="text-slate-400">Blood Supply:</strong>{" "}
                      <span className="text-rose-200">{structure.toothMeta.bloodSupply}</span>
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Nerve Table */}
            {structure.nerveMeta && (
              <div className="space-y-1.5 rounded-xl border border-amber-500/25 bg-slate-900/70 p-3 text-[11px]">
                <p>
                  <strong className="text-amber-300">Cranial Nerve:</strong>{" "}
                  <span className="text-slate-100">{structure.nerveMeta.cranialNerve}</span>
                </p>
                <p>
                  <strong className="text-amber-300">Modality:</strong>{" "}
                  <span className="text-slate-200">{structure.nerveMeta.modality}</span>
                </p>
                <p>
                  <strong className="text-amber-300">Foramen / Exit:</strong>{" "}
                  <span className="text-slate-200">{structure.nerveMeta.foramenExit}</span>
                </p>
                <p>
                  <strong className="text-amber-300">Pathway:</strong>{" "}
                  <span className="text-slate-200">{structure.nerveMeta.pathway}</span>
                </p>
                <p>
                  <strong className="text-amber-300">Distribution:</strong>{" "}
                  <span className="text-slate-200">{structure.nerveMeta.distribution}</span>
                </p>
                {structure.nerveMeta.branches && (
                  <div className="pt-1">
                    <strong className="text-amber-300">Major Branches:</strong>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                      {structure.nerveMeta.branches.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Muscle Table */}
            {structure.muscleMeta && (
              <div className="space-y-1.5 rounded-xl border border-rose-500/25 bg-slate-900/70 p-3 text-[11px]">
                <p>
                  <strong className="text-rose-300">Group:</strong>{" "}
                  <span className="text-slate-100">{structure.muscleMeta.group}</span>
                </p>
                <p>
                  <strong className="text-rose-300">Origin:</strong>{" "}
                  <span className="text-slate-200">{structure.muscleMeta.origin}</span>
                </p>
                <p>
                  <strong className="text-rose-300">Insertion:</strong>{" "}
                  <span className="text-slate-200">{structure.muscleMeta.insertion}</span>
                </p>
                <p>
                  <strong className="text-rose-300">Action:</strong>{" "}
                  <span className="text-slate-200">{structure.muscleMeta.action}</span>
                </p>
                <p>
                  <strong className="text-rose-300">Innervation:</strong>{" "}
                  <span className="text-amber-200">{structure.muscleMeta.innervation}</span>
                </p>
                <p>
                  <strong className="text-rose-300">Blood Supply:</strong>{" "}
                  <span className="text-slate-200">{structure.muscleMeta.bloodSupply}</span>
                </p>
              </div>
            )}

            {/* Vascular Table */}
            {structure.vesselMeta && (
              <div className="space-y-1.5 rounded-xl border border-red-500/25 bg-slate-900/70 p-3 text-[11px]">
                <div className="flex items-center gap-1.5 font-semibold text-red-300">
                  <HeartPulse className="h-3.5 w-3.5" />
                  <span>{structure.vesselMeta.kind}</span>
                </div>
                <p>
                  <strong className="text-slate-400">Origin / Drainage:</strong>{" "}
                  <span className="text-slate-200">{structure.vesselMeta.parentVessel}</span>
                </p>
                <p>
                  <strong className="text-slate-400">Territory:</strong>{" "}
                  <span className="text-slate-200">{structure.vesselMeta.territory}</span>
                </p>
                {structure.vesselMeta.branchesOrTributaries && (
                  <div className="pt-1">
                    <strong className="text-slate-400">Key Branches:</strong>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                      {structure.vesselMeta.branchesOrTributaries.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Salivary Gland Table */}
            {structure.glandMeta && (
              <div className="space-y-1.5 rounded-xl border border-amber-500/30 bg-slate-900/70 p-3 text-[11px]">
                <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <Droplets className="h-3.5 w-3.5" />
                  <span>Salivary Gland / Duct Anatomy</span>
                </div>
                <p>
                  <strong className="text-slate-400">Secretion:</strong>{" "}
                  <span className="text-slate-200">{structure.glandMeta.secretionType}</span>
                </p>
                <p>
                  <strong className="text-slate-400">Excretory Duct:</strong>{" "}
                  <span className="text-slate-200">{structure.glandMeta.duct}</span>
                </p>
                <p>
                  <strong className="text-slate-400">Oral Opening:</strong>{" "}
                  <span className="text-slate-200">{structure.glandMeta.oralOpening}</span>
                </p>
                <p>
                  <strong className="text-slate-400">Secretomotor Supply:</strong>{" "}
                  <span className="text-amber-200">{structure.glandMeta.parasympatheticSupply}</span>
                </p>
              </div>
            )}

            {/* Bone Foramina & Articulations */}
            {structure.foramina && structure.foramina.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[11px]">
                <div className="font-semibold text-sky-300">Key Foramina & Canals</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-300">
                  {structure.foramina.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {structure.articulations && structure.articulations.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[11px]">
                <div className="font-semibold text-slate-300">Articulations</div>
                <p className="mt-1 text-slate-400">{structure.articulations.join(" · ")}</p>
              </div>
            )}

            {/* Clinical Pearl */}
            <div className="rounded-xl border border-amber-500/35 bg-amber-950/25 p-3 text-xs">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                INBDE / OSCE Clinical Pearl
              </div>
              <p className="mt-1 leading-relaxed text-amber-100/90">
                {structure.clinicalPearl}
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
            Click any skull bone, tooth, cranial nerve, artery, vein, salivary gland,
            muscle, or amber foramen pin in the 3D viewport to inspect its clinical dental
            anatomy.
          </div>
        )}

        {hiddenIds.length > 0 && (
          <button
            type="button"
            onClick={resetVisibility}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-1.5 text-[11px] text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Restore {hiddenIds.length} Hidden Structure{hiddenIds.length > 1 ? "s" : ""}
          </button>
        )}
      </div>
      </aside>
    </>
  );
}
