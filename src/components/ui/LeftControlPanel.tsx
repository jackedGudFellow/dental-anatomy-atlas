"use client";

import React, { useState } from "react";
import {
  Layers,
  Scissors,
  Syringe,
  GraduationCap,
  Eye,
  EyeOff,
  MapPin,
  CheckCircle2,
  XCircle,
  ChevronRight,
  HelpCircle,
} from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import {
  ANESTHESIA_BLOCKS,
  QUIZ_QUESTIONS,
  SYSTEM_LAYERS,
} from "@/data/anatomy";

export function LeftControlPanel() {
  const activeTab = useAtlasStore((s) => s.activeLeftTab);
  const setActiveTab = useAtlasStore((s) => s.setActiveLeftTab);
  const leftPanelOpen = useAtlasStore((s) => s.leftPanelOpen);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const setNumberingSystem = useAtlasStore((s) => s.setNumberingSystem);

  const layers = useAtlasStore((s) => s.layers);
  const setLayerVisible = useAtlasStore((s) => s.setLayerVisible);
  const setLayerOpacity = useAtlasStore((s) => s.setLayerOpacity);
  const xrayBoneMode = useAtlasStore((s) => s.xrayBoneMode);
  const setXrayBoneMode = useAtlasStore((s) => s.setXrayBoneMode);
  const showLandmarks = useAtlasStore((s) => s.showLandmarks);
  const setShowLandmarks = useAtlasStore((s) => s.setShowLandmarks);

  const explodedFactor = useAtlasStore((s) => s.explodedFactor);
  const setExplodedFactor = useAtlasStore((s) => s.setExplodedFactor);
  const clippingEnabled = useAtlasStore((s) => s.clippingEnabled);
  const setClippingEnabled = useAtlasStore((s) => s.setClippingEnabled);
  const clipSagittal = useAtlasStore((s) => s.clipSagittal);
  const setClipSagittal = useAtlasStore((s) => s.setClipSagittal);
  const clipCoronal = useAtlasStore((s) => s.clipCoronal);
  const setClipCoronal = useAtlasStore((s) => s.setClipCoronal);
  const clipAxial = useAtlasStore((s) => s.clipAxial);
  const setClipAxial = useAtlasStore((s) => s.setClipAxial);

  const jawOpen = useAtlasStore((s) => s.jawOpen);
  const setJawOpen = useAtlasStore((s) => s.setJawOpen);
  const jawProtrude = useAtlasStore((s) => s.jawProtrude);
  const setJawProtrude = useAtlasStore((s) => s.setJawProtrude);
  const jawLateral = useAtlasStore((s) => s.jawLateral);
  const setJawLateral = useAtlasStore((s) => s.setJawLateral);

  const activeAnesthesiaBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const setActiveAnesthesiaBlock = useAtlasStore((s) => s.setActiveAnesthesiaBlock);
  const flyCameraTo = useAtlasStore((s) => s.flyCameraTo);

  const quizActive = useAtlasStore((s) => s.quizActive);
  const quizCompleted = useAtlasStore((s) => s.quizCompleted);
  const quizIndex = useAtlasStore((s) => s.quizIndex);
  const quizScore = useAtlasStore((s) => s.quizScore);
  const quizAnswered = useAtlasStore((s) => s.quizAnswered);
  const quizLastCorrect = useAtlasStore((s) => s.quizLastCorrect);
  const quizMissedIndices = useAtlasStore((s) => s.quizMissedIndices);
  const startQuiz = useAtlasStore((s) => s.startQuiz);
  const exitQuiz = useAtlasStore((s) => s.exitQuiz);
  const nextQuizQuestion = useAtlasStore((s) => s.nextQuizQuestion);

  const [showHint, setShowHint] = useState(false);

  if (!leftPanelOpen) return null;

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const activeBlock = ANESTHESIA_BLOCKS.find((b) => b.id === activeAnesthesiaBlockId);

  const tabs = [
    { id: "layers" as const, label: "Layers", icon: Layers },
    { id: "dissect" as const, label: "Dissect", icon: Scissors },
    { id: "anesthesia" as const, label: "Blocks", icon: Syringe },
    { id: "quiz" as const, label: "Quiz", icon: GraduationCap },
  ];

  return (
    <aside className="absolute bottom-0 left-0 top-0 z-20 flex h-full w-72 shrink-0 flex-col border-r border-slate-800/80 bg-[#0b111c]/95 backdrop-blur-md md:relative lg:w-80">
      {/* Tab Bar */}
      <div className="grid grid-cols-4 border-b border-slate-800/80 p-1.5">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-medium transition ${
              activeTab === id
                ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/40"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {/* === LAYERS TAB === */}
        {activeTab === "layers" && (
          <>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Anatomical Systems
                </h2>
                <span className="text-[10px] text-slate-500">155 meshes</span>
              </div>

              {/* Compact Tooth Numbering Switch for Tablet/Mobile (<1024px) */}
              <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-900/60 px-2.5 py-1.5 lg:hidden">
                <span className="text-[10px] font-semibold uppercase text-slate-400">
                  Tooth #
                </span>
                <div className="flex items-center gap-1">
                  {(["FDI", "UNIVERSAL", "PALMER"] as const).map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => setNumberingSystem(sys)}
                      className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                        numberingSystem === sys
                          ? "bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40"
                          : "text-slate-400"
                      }`}
                    >
                      {sys === "UNIVERSAL" ? "Univ." : sys}
                    </button>
                  ))}
                </div>
              </div>

              {SYSTEM_LAYERS.map((layer) => {
                const st = layers[layer.id];
                return (
                  <div
                    key={layer.id}
                    className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-2.5 transition hover:border-slate-700"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/20"
                          style={{ backgroundColor: layer.color }}
                        />
                        <span className="text-xs font-semibold text-slate-100">
                          {layer.shortLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLayerVisible(layer.id, !st.visible)}
                        className={`rounded-md p-1 transition ${
                          st.visible
                            ? "bg-sky-500/15 text-sky-300"
                            : "bg-slate-800 text-slate-500"
                        }`}
                        title={st.visible ? "Hide layer" : "Show layer"}
                      >
                        {st.visible ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>

                    <p className="mt-1 text-[10px] leading-snug text-slate-400">
                      {layer.description}
                    </p>

                    {st.visible && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="w-11 text-[10px] text-slate-400">
                          {Math.round(st.opacity * 100)}%
                        </span>
                        <input
                          type="range"
                          min={0.08}
                          max={1}
                          step={0.02}
                          value={st.opacity}
                          onChange={(e) =>
                            setLayerOpacity(layer.id, parseFloat(e.target.value))
                          }
                          className="h-1 flex-1 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick Visual Toggles */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Clinical Overlays
              </h2>
              <button
                type="button"
                onClick={() => setXrayBoneMode(!xrayBoneMode)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  xrayBoneMode
                    ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                    : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                }`}
              >
                <span>X-Ray Ghost Bone Mode</span>
                <span className="text-[10px] uppercase">
                  {xrayBoneMode ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowLandmarks(!showLandmarks)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  showLandmarks
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
                    : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-400" />
                  Dental Foramina Pins (13)
                </span>
                <span className="text-[10px] uppercase">
                  {showLandmarks ? "ON" : "OFF"}
                </span>
              </button>
            </div>
          </>
        )}

        {/* === DISSECT & TMJ TAB === */}
        {activeTab === "dissect" && (
          <div className="space-y-4">
            {/* TMJ Articulation */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-sky-200">
                  TMJ Jaw Articulation
                </h3>
                {(jawOpen > 0 || jawProtrude > 0 || jawLateral !== 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setJawOpen(0);
                      setJawProtrude(0);
                      setJawLateral(0);
                    }}
                    className="text-[10px] text-sky-400 hover:underline"
                  >
                    Close
                  </button>
                )}
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Simulates hinge rotation (inferior TMJ) + anterior condylar translation
                (superior TMJ).
              </p>

              <div className="mt-3 space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Opening (Depression)</span>
                    <span className="font-mono text-sky-300">
                      {Math.round(jawOpen * 45)} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={jawOpen}
                    onChange={(e) => setJawOpen(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Protrusion</span>
                    <span className="font-mono text-sky-300">
                      {Math.round(jawProtrude * 10)} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={jawProtrude}
                    onChange={(e) => setJawProtrude(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Lateral Excursion</span>
                    <span className="font-mono text-sky-300">
                      {jawLateral === 0
                        ? "Center"
                        : jawLateral > 0
                        ? `Left +${Math.round(jawLateral * 10)}mm`
                        : `Right ${Math.round(jawLateral * 10)}mm`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.05}
                    value={jawLateral}
                    onChange={(e) => setJawLateral(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Exploded Skull */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-amber-200">
                  Exploded Skull View
                </h3>
                <span className="font-mono text-[11px] text-amber-300">
                  {Math.round(explodedFactor * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Separates all 22 neurocranium & viscerocranium bones outward along suture
                axes.
              </p>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explodedFactor}
                onChange={(e) => setExplodedFactor(parseFloat(e.target.value))}
                className="mt-2.5 h-1 w-full cursor-pointer"
              />
            </div>

            {/* 3-Axis Clipping Planes */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-rose-200">
                  3-Axis Cross-Section Slicer
                </h3>
                <button
                  type="button"
                  onClick={() => setClippingEnabled(!clippingEnabled)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition ${
                    clippingEnabled
                      ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {clippingEnabled ? "ACTIVE" : "OFF"}
                </button>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Slice Sagittal, Coronal, or Axial planes to inspect maxillary sinuses,
                nasal septum, and mandibular canal.
              </p>

              <div className={`mt-3 space-y-2.5 ${!clippingEnabled ? "opacity-45" : ""}`}>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Sagittal (X)</span>
                    <span className="font-mono text-slate-400">{clipSagittal.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1.1}
                    max={1.25}
                    step={0.03}
                    disabled={!clippingEnabled}
                    value={clipSagittal}
                    onChange={(e) => setClipSagittal(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Coronal (Z)</span>
                    <span className="font-mono text-slate-400">{clipCoronal.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1.1}
                    max={1.25}
                    step={0.03}
                    disabled={!clippingEnabled}
                    value={clipCoronal}
                    onChange={(e) => setClipCoronal(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-300">Axial (Y)</span>
                    <span className="font-mono text-slate-400">{clipAxial.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1.0}
                    max={1.4}
                    step={0.03}
                    disabled={!clippingEnabled}
                    value={clipAxial}
                    onChange={(e) => setClipAxial(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === LOCAL ANESTHESIA BLOCKS TAB === */}
        {activeTab === "anesthesia" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Local Anesthesia Overlays
              </h2>
              {activeAnesthesiaBlockId && (
                <button
                  type="button"
                  onClick={() => setActiveAnesthesiaBlock(null)}
                  className="text-[10px] text-rose-400 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {ANESTHESIA_BLOCKS.map((block) => {
                const isActive = activeAnesthesiaBlockId === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        setActiveAnesthesiaBlock(null);
                      } else {
                        setActiveAnesthesiaBlock(block.id);
                        const [x, y, z] = block.injectionPoint;
                        const sideSign = x >= 0 ? 1 : -1;
                        flyCameraTo([x + sideSign * 1.75, y + 0.15, z + 1.55], [x, y, z]);
                      }
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                      isActive
                        ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                        : "border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{block.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {block.arch === "mandibular" ? "Mandibular (CN V3)" : "Maxillary (CN V2)"}
                      </div>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                );
              })}
            </div>

            {activeBlock && (
              <div className="space-y-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 p-3 text-xs">
                <div className="font-semibold text-emerald-200">
                  {activeBlock.name}
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <p>
                    <strong className="text-emerald-300">Target Nerve:</strong>{" "}
                    {activeBlock.targetNerveLabel}
                  </p>
                  <p>
                    <strong className="text-emerald-300">Landmark:</strong>{" "}
                    {activeBlock.bonyLandmark}
                  </p>
                  <p>
                    <strong className="text-emerald-300">Needle / Depth:</strong>{" "}
                    {activeBlock.needleGauge} · {activeBlock.depthMm}
                  </p>
                  <p>
                    <strong className="text-emerald-300">Soft Tissue Numb:</strong>{" "}
                    {activeBlock.anesthetizedSoftTissue}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2 text-[11px] text-amber-200">
                  <strong>Clinical Pearl:</strong> {activeBlock.clinicalPearl}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === ACTIVE RECALL QUIZ TAB === */}
        {activeTab === "quiz" && (
          <div className="space-y-3">
            {quizCompleted ? (
              <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-slate-900/80 p-4">
                <div className="text-center">
                  <GraduationCap className="mx-auto h-8 w-8 text-emerald-400" />
                  <h3 className="mt-1.5 text-sm font-bold text-slate-100">
                    Quiz Complete!
                  </h3>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-300">
                    {quizScore} / {QUIZ_QUESTIONS.length}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}% Accuracy
                  </p>
                </div>

                {quizMissedIndices.length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-800 pt-2.5 text-[11px]">
                    <div className="font-semibold text-amber-300">
                      Review Missed Topics ({quizMissedIndices.length}):
                    </div>
                    {quizMissedIndices.map((idx) => (
                      <div
                        key={QUIZ_QUESTIONS[idx].id}
                        className="rounded-lg bg-slate-950/70 p-2 text-slate-300"
                      >
                        <div className="font-semibold text-slate-100">
                          {QUIZ_QUESTIONS[idx].category}
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          {QUIZ_QUESTIONS[idx].explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowHint(false);
                    startQuiz();
                  }}
                  className="w-full rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Retake 3D Anatomy Quiz
                </button>
              </div>
            ) : !quizActive ? (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-center">
                <GraduationCap className="mx-auto h-8 w-8 text-sky-400" />
                <h3 className="text-sm font-bold text-slate-100">
                  INBDE / OSCE 3D Pinpoint Quiz
                </h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  Test your clinical head & neck anatomy by clicking exact foramina,
                  teeth (FDI/Universal), cranial nerves, and muscles directly on the 3D
                  skull.
                </p>
                <div className="text-[11px] text-slate-400">
                  {QUIZ_QUESTIONS.length} High-Yield Clinical Questions
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowHint(false);
                    startQuiz();
                  }}
                  className="w-full rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-400"
                >
                  Start 3D Anatomy Quiz
                </button>
              </div>
            ) : currentQuestion ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-medium text-sky-300">
                    Question {quizIndex + 1} / {QUIZ_QUESTIONS.length}
                  </span>
                  <span className="font-mono text-emerald-300">
                    Score: {quizScore}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3.5">
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                    {currentQuestion.category}
                  </span>
                  <p className="mt-2 text-xs font-medium leading-relaxed text-slate-100">
                    {currentQuestion.prompt}
                  </p>
                  <p className="mt-2 text-[11px] text-sky-300">
                    → Click directly on the 3D{" "}
                    {currentQuestion.targetType === "landmark"
                      ? "amber foramen pin"
                      : "anatomical structure"}
                    .
                  </p>

                  {!quizAnswered && (
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="mt-2.5 flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      {showHint ? "Hide hint" : "Show clinical hint"}
                    </button>
                  )}

                  {showHint && !quizAnswered && (
                    <p className="mt-1.5 rounded-lg bg-amber-500/10 p-2 text-[11px] text-amber-200">
                      {currentQuestion.hint}
                    </p>
                  )}
                </div>

                {quizAnswered && (
                  <div
                    className={`space-y-2 rounded-xl border p-3 text-xs ${
                      quizLastCorrect
                        ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-100"
                        : "border-rose-500/50 bg-rose-950/40 text-rose-100"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {quizLastCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          Correct!
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-400" />
                          Not quite — Correct target highlighted in green
                        </>
                      )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-200">
                      {currentQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowHint(false);
                        nextQuizQuestion();
                      }}
                      className="mt-1 w-full rounded-lg bg-slate-100 py-1.5 text-xs font-semibold text-slate-950 hover:bg-white"
                    >
                      {quizIndex + 1 < QUIZ_QUESTIONS.length
                        ? "Next Question →"
                        : `Finish Quiz (${quizScore}/${QUIZ_QUESTIONS.length})`}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={exitQuiz}
                  className="w-full rounded-lg border border-slate-700 py-1.5 text-[11px] text-slate-400 hover:text-slate-200"
                >
                  Exit Quiz Mode
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </aside>
  );
}
