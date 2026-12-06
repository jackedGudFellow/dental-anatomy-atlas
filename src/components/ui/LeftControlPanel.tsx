"use client";

import React, { useEffect, useState } from "react";
import {
  Layers,
  Scissors,
  Syringe,
  Flame,
  Smile,
  GraduationCap,
  Eye,
  EyeOff,
  MapPin,
  CheckCircle2,
  XCircle,
  ChevronRight,
  HelpCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import {
  ANESTHESIA_BLOCKS,
  ANGLE_CLASSIFICATIONS,
  BRACKET_STYLES,
  INFECTION_SPACES,
  LIGATURE_COLORS,
  ORTHO_BIOMECHANICS,
  QUIZ_QUESTIONS,
  STUDY_LAYER_PRESETS,
  SYSTEM_LAYERS,
} from "@/data/anatomy";
import type { QuizCategory } from "@/types/anatomy";
import type { ElasticTypeId } from "@/data/anatomy/orthodontics";

const QUIZ_CATEGORIES: QuizCategory[] = [
  "All",
  "Osteology",
  "Dentition",
  "Innervation",
  "Musculature",
  "Anesthesia",
  "Vascular & Glands",
];

export function LeftControlPanel() {
  const activeTab = useAtlasStore((s) => s.activeLeftTab);
  const setActiveTab = useAtlasStore((s) => s.setActiveLeftTab);
  const leftPanelOpen = useAtlasStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useAtlasStore((s) => s.setLeftPanelOpen);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const setNumberingSystem = useAtlasStore((s) => s.setNumberingSystem);

  const layers = useAtlasStore((s) => s.layers);
  const setLayerVisible = useAtlasStore((s) => s.setLayerVisible);
  const setLayerOpacity = useAtlasStore((s) => s.setLayerOpacity);
  const applyStudyPreset = useAtlasStore((s) => s.applyStudyPreset);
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
  const showDangerZones = useAtlasStore((s) => s.showDangerZones);
  const setShowDangerZones = useAtlasStore((s) => s.setShowDangerZones);

  const activeInfectionSpaceId = useAtlasStore((s) => s.activeInfectionSpaceId);
  const setActiveInfectionSpace = useAtlasStore((s) => s.setActiveInfectionSpace);

  const bracesEnabled = useAtlasStore((s) => s.bracesEnabled);
  const setBracesEnabled = useAtlasStore((s) => s.setBracesEnabled);
  const bracketStyle = useAtlasStore((s) => s.bracketStyle);
  const setBracketStyle = useAtlasStore((s) => s.setBracketStyle);
  const ligatureColor = useAtlasStore((s) => s.ligatureColor);
  const setLigatureColor = useAtlasStore((s) => s.setLigatureColor);
  const angleClass = useAtlasStore((s) => s.angleClass);
  const setAngleClass = useAtlasStore((s) => s.setAngleClass);
  const elasticType = useAtlasStore((s) => s.elasticType);
  const setElasticType = useAtlasStore((s) => s.setElasticType);
  const orthoProgress = useAtlasStore((s) => s.orthoProgress);
  const setOrthoProgress = useAtlasStore((s) => s.setOrthoProgress);
  const orthoMovement = useAtlasStore((s) => s.orthoMovement);
  const setOrthoMovement = useAtlasStore((s) => s.setOrthoMovement);
  const showForceVectors = useAtlasStore((s) => s.showForceVectors);
  const setShowForceVectors = useAtlasStore((s) => s.setShowForceVectors);

  const quizActive = useAtlasStore((s) => s.quizActive);
  const quizCompleted = useAtlasStore((s) => s.quizCompleted);
  const quizCategory = useAtlasStore((s) => s.quizCategory);
  const setQuizCategory = useAtlasStore((s) => s.setQuizCategory);
  const quizTimedMode = useAtlasStore((s) => s.quizTimedMode);
  const setQuizTimedMode = useAtlasStore((s) => s.setQuizTimedMode);
  const quizQuestionIds = useAtlasStore((s) => s.quizQuestionIds);
  const quizIndex = useAtlasStore((s) => s.quizIndex);
  const quizScore = useAtlasStore((s) => s.quizScore);
  const quizAnswered = useAtlasStore((s) => s.quizAnswered);
  const quizLastCorrect = useAtlasStore((s) => s.quizLastCorrect);
  const quizMissedIds = useAtlasStore((s) => s.quizMissedIds);
  const weakQuestionIds = useAtlasStore((s) => s.weakQuestionIds);
  const startQuiz = useAtlasStore((s) => s.startQuiz);
  const exitQuiz = useAtlasStore((s) => s.exitQuiz);
  const timeoutQuizQuestion = useAtlasStore((s) => s.timeoutQuizQuestion);
  const nextQuizQuestion = useAtlasStore((s) => s.nextQuizQuestion);

  const [showHint, setShowHint] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);

  // OSCE 30-second countdown timer
  useEffect(() => {
    if (!quizActive || !quizTimedMode || quizAnswered) return;
    setSecondsLeft(30);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          timeoutQuizQuestion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [quizActive, quizTimedMode, quizAnswered, quizIndex, timeoutQuizQuestion]);

  if (!leftPanelOpen) return null;

  const currentQuestionId = quizQuestionIds[quizIndex];
  const currentQuestion = QUIZ_QUESTIONS.find((q) => q.id === currentQuestionId);
  const activeBlock = ANESTHESIA_BLOCKS.find((b) => b.id === activeAnesthesiaBlockId);
  const activeSpace = INFECTION_SPACES.find((s) => s.id === activeInfectionSpaceId);
  const activeAngle =
    ANGLE_CLASSIFICATIONS.find((c) => c.id === angleClass) ?? ANGLE_CLASSIFICATIONS[0];
  const activeBio =
    ORTHO_BIOMECHANICS.find((b) => b.id === orthoMovement) ?? ORTHO_BIOMECHANICS[0];

  const tabs = [
    { id: "layers" as const, label: "Layers", icon: Layers },
    { id: "dissect" as const, label: "Dissect", icon: Scissors },
    { id: "anesthesia" as const, label: "Blocks", icon: Syringe },
    { id: "infections" as const, label: "Spaces", icon: Flame },
    { id: "ortho" as const, label: "Ortho", icon: Smile },
    { id: "quiz" as const, label: "Quiz", icon: GraduationCap },
  ];

  return (
    <>
      {/* Mobile tap-to-dismiss backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/50 md:hidden"
        onClick={() => setLeftPanelOpen(false)}
      />

      <aside className="fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] w-full shrink-0 flex-col rounded-t-3xl border-t border-slate-700/80 bg-[#090e18]/98 pb-[env(safe-area-inset-bottom)] shadow-2xl md:relative md:inset-auto md:z-20 md:h-full md:max-h-none md:w-76 md:rounded-none md:border-r md:border-t-0 md:border-slate-800/80 md:bg-[#090e18]/94 md:pb-0 md:backdrop-blur-xl lg:w-80">
        {/* iOS Bottom Sheet Handle + Close Header on Phones */}
        <div className="flex items-center justify-between px-4 pb-1 pt-2.5 md:hidden">
          <div className="h-1.5 w-10 rounded-full bg-slate-700" />
          <span className="text-xs font-bold text-slate-200">Atlas Tools & Layers</span>
          <button
            type="button"
            onClick={() => setLeftPanelOpen(false)}
            className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-sky-300"
          >
            Done
          </button>
        </div>

        {/* Smooth 6-Tab Bar */}
        <div className="grid grid-cols-6 gap-0.5 border-b border-slate-800/80 p-1.5">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-all ${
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
            {/* 1-Click Quick Study Bundles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  1-Click Study Presets
                </h2>
                <Sparkles className="h-3 w-3 text-sky-400" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {STUDY_LAYER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyStudyPreset(preset.id)}
                    className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-2 text-left transition hover:border-sky-500/50 hover:bg-sky-500/10"
                  >
                    <div className="text-[11px] font-semibold text-slate-100">
                      {preset.label}
                    </div>
                    <div className="mt-0.5 line-clamp-1 text-[9px] text-slate-400">
                      {preset.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Compact Tooth Numbering Switch for Tablet/Mobile */}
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

            {/* All 8 Anatomical Systems */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Anatomical Systems (8)
                </h2>
                <span className="text-[10px] text-slate-500">243 meshes</span>
              </div>

              {SYSTEM_LAYERS.map((layer) => {
                const st = layers[layer.id];
                return (
                  <div
                    key={layer.id}
                    className={`rounded-xl border p-2.5 transition ${
                      st.visible
                        ? "border-slate-700/80 bg-slate-900/75"
                        : "border-slate-800/60 bg-slate-900/35 opacity-75"
                    }`}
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
                        className={`rounded-lg p-1 transition ${
                          st.visible
                            ? "bg-sky-500/15 text-sky-300"
                            : "bg-slate-800 text-slate-500 hover:text-slate-300"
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
                        <span className="w-9 text-[10px] font-mono text-slate-400">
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

            {/* Quick Overlays */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setXrayBoneMode(!xrayBoneMode)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  xrayBoneMode
                    ? "border-sky-400/50 bg-sky-500/15 text-sky-100"
                    : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                }`}
              >
                <span>Fresnel X-Ray Ghost Bone</span>
                <span className="text-[10px] font-bold uppercase">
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
                <span className="text-[10px] font-bold uppercase">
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
                <div className="flex gap-1">
                  {[
                    { label: "Shut", v: 0 },
                    { label: "Hinge", v: 0.35 },
                    { label: "Wide", v: 1 },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => setJawOpen(b.v)}
                      className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-sky-500/25 hover:text-sky-200"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Coordinates mandible, lower teeth, mandibular gingiva, IAN/artery, and
                anterior TMJ disc translation.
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
                Separates all 22 skull bones outward while keeping upper/lower teeth and
                gingiva locked to their jaws.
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
                Slice Sagittal, Coronal, or Axial planes with visual guides to inspect
                sinuses & mandibular canal.
              </p>

              <div className={`mt-3 space-y-2.5 ${!clippingEnabled ? "opacity-45" : ""}`}>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-sky-300">Sagittal (X)</span>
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
                    <span className="text-amber-300">Coronal (Z)</span>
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
                    <span className="text-rose-300">Axial (Y)</span>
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

        {/* === LOCAL ANESTHESIA NEEDLE & DANGER-ZONE SIMULATOR TAB === */}
        {activeTab === "anesthesia" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                3D Needle & Block Simulator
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

            <button
              type="button"
              onClick={() => setShowDangerZones(!showDangerZones)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                showDangerZones
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-100"
                  : "border-slate-800 bg-slate-900/60 text-slate-400"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                3D Complication Danger Zones
              </span>
              <span className="text-[10px] font-bold">
                {showDangerZones ? "ON" : "OFF"}
              </span>
            </button>

            <div className="space-y-1.5">
              {ANESTHESIA_BLOCKS.map((block) => {
                const isActive = activeAnesthesiaBlockId === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() =>
                      setActiveAnesthesiaBlock(isActive ? null : block.id)
                    }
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
                {activeBlock.dangerZone && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 p-2 text-[11px] text-rose-100">
                    <strong>⚠ Danger Zone ({activeBlock.dangerZone.label}):</strong>{" "}
                    {activeBlock.dangerZone.complication}
                  </div>
                )}
                <div className="rounded-lg bg-slate-950/70 p-2 text-[11px] text-amber-200">
                  <strong>Clinical Pearl:</strong> {activeBlock.clinicalPearl}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === ODONTOGENIC INFECTION SPREAD SPACES TAB === */}
        {activeTab === "infections" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Odontogenic Infection Spaces
              </h2>
              {activeInfectionSpaceId && (
                <button
                  type="button"
                  onClick={() => setActiveInfectionSpace(null)}
                  className="text-[10px] text-rose-400 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {INFECTION_SPACES.map((space) => {
                const isActive = activeInfectionSpaceId === space.id;
                const badgeColor =
                  space.severity === "Airway Emergency"
                    ? "bg-red-500/25 text-red-200 ring-1 ring-red-400/50"
                    : space.severity === "High"
                    ? "bg-orange-500/20 text-orange-200"
                    : "bg-amber-500/20 text-amber-200";
                return (
                  <button
                    key={space.id}
                    type="button"
                    onClick={() =>
                      setActiveInfectionSpace(isActive ? null : space.id)
                    }
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                      isActive
                        ? "border-rose-400/60 bg-rose-500/15 text-rose-100"
                        : "border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-xs font-semibold">
                        {space.shortName}
                      </div>
                      <span
                        className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${badgeColor}`}
                      >
                        {space.severity}
                      </span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                );
              })}
            </div>

            {activeSpace && (
              <div className="space-y-2 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-[11px] text-slate-200">
                <div className="text-xs font-bold text-rose-200">
                  {activeSpace.name}
                </div>
                <p>
                  <strong className="text-rose-300">Offending Teeth:</strong>{" "}
                  {activeSpace.offendingTeethLabel}
                </p>
                <p>
                  <strong className="text-rose-300">Muscle Barrier:</strong>{" "}
                  {activeSpace.muscleBarrier}
                </p>
                <p>
                  <strong className="text-rose-300">Presentation:</strong>{" "}
                  {activeSpace.clinicalPresentation}
                </p>
                <div className="rounded-lg border border-red-500/40 bg-red-950/50 p-2 text-red-100">
                  <strong>Spread Risk:</strong> {activeSpace.spreadRisk}
                </div>
                <div className="rounded-lg bg-slate-950/70 p-2 text-amber-200">
                  <strong>INBDE Pearl:</strong> {activeSpace.clinicalPearl}
                </div>
              </div>
            )}
          </div>
        )}

        {/* === ORTHODONTICS SCIENCE & 3D BRACES TAB === */}
        {activeTab === "ortho" && (
          <div className="space-y-3.5">
            {/* Master 3D Braces Toggle */}
            <button
              type="button"
              onClick={() => setBracesEnabled(!bracesEnabled)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                bracesEnabled
                  ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                  : "border-slate-800 bg-slate-900/70 text-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Smile className="h-4 w-4 text-violet-300" />
                3D Fixed Braces & Archwires
              </span>
              <span className="text-[10px] font-bold uppercase">
                {bracesEnabled ? "ON" : "OFF"}
              </span>
            </button>

            {/* Bracket System & Ligature Color */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/65 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Bracket Appliance System
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {BRACKET_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setBracketStyle(st.id);
                      setBracesEnabled(true);
                    }}
                    className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                      bracketStyle === st.id
                        ? "border-violet-400 bg-violet-500/20 text-violet-100"
                        : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {bracketStyle !== "self_ligating" && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400">Ligature Tie Color</span>
                  <div className="flex items-center gap-1.5">
                    {LIGATURE_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setLigatureColor(c.hex)}
                        title={c.label}
                        className={`h-5 w-5 rounded-full transition ${
                          ligatureColor === c.hex ? "ring-2 ring-white ring-offset-1 ring-offset-slate-950" : ""
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Angle's Classification & Treatment Progress Simulator */}
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/65 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Angle&apos;s Malocclusion & Alignment
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ANGLE_CLASSIFICATIONS.map((cls) => (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setAngleClass(cls.id)}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                      angleClass === cls.id
                        ? "border-sky-400 bg-sky-500/20 text-sky-100"
                        : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {cls.shortName}
                  </button>
                ))}
              </div>

              {angleClass !== "class_i" && (
                <div className="pt-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-emerald-300">Treatment Alignment Progress</span>
                    <span className="font-mono text-emerald-200">
                      {Math.round(orthoProgress * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={orthoProgress}
                    onChange={(e) => setOrthoProgress(parseFloat(e.target.value))}
                    className="mt-1 h-1 w-full cursor-pointer"
                  />
                </div>
              )}

              {/* Intermaxillary Elastics Selector */}
              <div>
                <div className="mb-1 text-[10px] text-slate-400">
                  Intermaxillary Elastics (Rubber Bands)
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      { id: "none", label: "None" },
                      { id: "class_ii", label: "Class II" },
                      { id: "class_iii", label: "Class III" },
                      { id: "box", label: "Box" },
                    ] as Array<{ id: ElasticTypeId; label: string }>
                  ).map((el) => (
                    <button
                      key={el.id}
                      type="button"
                      onClick={() => {
                        setElasticType(el.id);
                        setBracesEnabled(true);
                      }}
                      className={`rounded-lg py-1 text-[10px] font-semibold transition ${
                        elasticType === el.id
                          ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                          : "bg-slate-950/70 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {el.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 rounded-lg bg-slate-950/75 p-2.5 text-[11px] text-slate-300">
                <div className="font-bold text-slate-100">{activeAngle.name}</div>
                <p>
                  <strong className="text-sky-300">Molar Key:</strong> {activeAngle.molarRelation}
                </p>
                <p>
                  <strong className="text-sky-300">Overjet / Overbite:</strong>{" "}
                  {activeAngle.overjetMm} · {activeAngle.overbiteMm}
                </p>
                <p>
                  <strong className="text-sky-300">Cephalometric ANB:</strong> {activeAngle.anbAngle}
                </p>
                <p className="pt-1 text-[10px] text-amber-200">
                  <strong>INBDE Pearl:</strong> {activeAngle.inbdePearl}
                </p>
              </div>
            </div>

            {/* Orthodontic Biomechanics & Pressure/Tension Force Vectors */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/65 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                  Biomechanics & CRes Vectors
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowForceVectors(!showForceVectors);
                    setBracesEnabled(true);
                  }}
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    showForceVectors
                      ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {showForceVectors ? "3D ON" : "3D OFF"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1">
                {ORTHO_BIOMECHANICS.map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => setOrthoMovement(bm.id)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      orthoMovement === bm.id
                        ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/40"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {bm.name.split(" (")[0]}
                  </button>
                ))}
              </div>

              <div className="space-y-1 rounded-lg bg-slate-950/75 p-2.5 text-[10px] text-slate-300">
                <p>
                  <strong className="text-amber-300">Optimal Force:</strong>{" "}
                  {activeBio.optimalForceGrams} · <strong>M/F:</strong> {activeBio.mfRatio}
                </p>
                <p>
                  <strong className="text-rose-300">Pressure (Resorption):</strong>{" "}
                  {activeBio.pressureZone}
                </p>
                <p>
                  <strong className="text-emerald-300">Tension (Apposition):</strong>{" "}
                  {activeBio.tensionZone}
                </p>
                <p className="pt-0.5 text-amber-200">{activeBio.clinicalPearl}</p>
              </div>
            </div>
          </div>
        )}

        {/* === 50-QUESTION INBDE / OSCE QUIZ TAB === */}
        {activeTab === "quiz" && (
          <div className="space-y-3">
            {quizCompleted ? (
              <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-slate-900/80 p-4">
                <div className="text-center">
                  <GraduationCap className="mx-auto h-8 w-8 text-emerald-400" />
                  <h3 className="mt-1.5 text-sm font-bold text-slate-100">
                    Session Complete!
                  </h3>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-300">
                    {quizScore} / {quizQuestionIds.length}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {Math.round((quizScore / Math.max(1, quizQuestionIds.length)) * 100)}% Accuracy
                  </p>
                </div>

                {quizMissedIds.length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-800 pt-2.5 text-[11px]">
                    <div className="font-semibold text-amber-300">
                      Added to Spaced-Repetition Weak List ({quizMissedIds.length}):
                    </div>
                    {quizMissedIds.map((qid) => {
                      const q = QUIZ_QUESTIONS.find((x) => x.id === qid);
                      if (!q) return null;
                      return (
                        <div
                          key={q.id}
                          className="rounded-lg bg-slate-950/70 p-2 text-slate-300"
                        >
                          <div className="font-semibold text-slate-100">{q.category}</div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            {q.explanation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  {weakQuestionIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowHint(false);
                        startQuiz(true);
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Drill {weakQuestionIds.length} Weak Questions
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint(false);
                      startQuiz(false);
                    }}
                    className="w-full rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                  >
                    New Quiz Session
                  </button>
                </div>
              </div>
            ) : !quizActive ? (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                <div className="text-center">
                  <GraduationCap className="mx-auto h-7 w-7 text-sky-400" />
                  <h3 className="mt-1 text-sm font-bold text-slate-100">
                    INBDE / OSCE 3D Quiz Engine
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {QUIZ_QUESTIONS.length} pinpoint 3D questions across all dental
                    anatomy systems.
                  </p>
                </div>

                {/* Category Filter Pills */}
                <div>
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Filter Category
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {QUIZ_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setQuizCategory(cat)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-medium transition ${
                          quizCategory === cat
                            ? "bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40"
                            : "bg-slate-800/80 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timed OSCE Toggle */}
                <button
                  type="button"
                  onClick={() => setQuizTimedMode(!quizTimedMode)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    quizTimedMode
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
                      : "border-slate-800 bg-slate-950/60 text-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    Timed OSCE Mode (30s)
                  </span>
                  <span className="text-[10px] font-bold">
                    {quizTimedMode ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowHint(false);
                    startQuiz(false);
                  }}
                  className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
                >
                  Start {quizCategory === "All" ? "Mixed" : quizCategory} Quiz
                </button>

                {weakQuestionIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint(false);
                      startQuiz(true);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Spaced Repetition: Drill {weakQuestionIds.length} Weak
                  </button>
                )}
              </div>
            ) : currentQuestion ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-medium text-sky-300">
                    Q {quizIndex + 1} / {quizQuestionIds.length}
                  </span>
                  <div className="flex items-center gap-2">
                    {quizTimedMode && !quizAnswered && (
                      <span
                        className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                          secondsLeft <= 8
                            ? "bg-rose-500/25 text-rose-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {secondsLeft}s
                      </span>
                    )}
                    <span className="font-mono text-emerald-300">
                      Score: {quizScore}
                    </span>
                  </div>
                </div>

                {quizTimedMode && !quizAnswered && (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full transition-all duration-1000 ${
                        secondsLeft <= 8 ? "bg-rose-500" : "bg-amber-400"
                      }`}
                      style={{ width: `${(secondsLeft / 30) * 100}%` }}
                    />
                  </div>
                )}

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
                          Correct target highlighted in green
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
                      {quizIndex + 1 < quizQuestionIds.length
                        ? "Next Question →"
                        : `View Final Score (${quizScore}/${quizQuestionIds.length})`}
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
    </>
  );
}
