"use client";

import React, { Component, Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { ArrowLeft, ScanLine } from "lucide-react";
import { AtlasScene } from "./AtlasScene";
import { useAtlasStore } from "@/store/atlasStore";
import {
  DENTAL_LANDMARK_PINS,
  STRUCTURE_BY_ID,
  formatToothCode,
} from "@/data/anatomy";

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || "WebGL failed to initialize." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#070b12] p-6">
          <div className="max-w-md rounded-2xl border border-rose-500/40 bg-slate-900/90 p-5 text-center shadow-2xl">
            <h3 className="text-sm font-bold text-rose-200">
              3D WebGL Renderer Unavailable
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {this.state.message} Try enabling hardware acceleration in your browser or
              reloading the page.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
            >
              Reload Atlas
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function LiveProgressOverlay() {
  const { active, progress } = useProgress();
  if (!active && progress >= 100) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm transition-opacity">
      <div className="flex w-72 flex-col items-center gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/95 px-6 py-5 shadow-2xl">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
        <p className="text-xs font-semibold text-slate-100">
          Loading Z-Anatomy 3D Atlas ({Math.round(progress)}%)
        </p>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-sky-400 transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-400">
          243 Draco-compressed structures across 8 systems
        </p>
      </div>
    </div>
  );
}

export function AtlasCanvas() {
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const mobile =
        window.innerWidth < 900 ||
        window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobile);
    }
  }, []);

  const hoveredId = useAtlasStore((s) => s.hoveredId);
  const hoveredLandmarkId = useAtlasStore((s) => s.hoveredLandmarkId);
  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const quizActive = useAtlasStore((s) => s.quizActive);
  const radiographMode = useAtlasStore((s) => s.radiographMode);
  const setRadiographMode = useAtlasStore((s) => s.setRadiographMode);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);
  const exitToothStudio = useAtlasStore((s) => s.exitToothStudio);

  const hoveredStruct = hoveredId ? STRUCTURE_BY_ID[hoveredId] : null;
  const hoveredLandmark = hoveredLandmarkId
    ? DENTAL_LANDMARK_PINS.find((p) => p.id === hoveredLandmarkId) ?? null
    : null;
  const hoveredToothCode = hoveredStruct
    ? formatToothCode(hoveredStruct, numberingSystem)
    : null;
  const studioTooth = toothStudioId ? STRUCTURE_BY_ID[toothStudioId] : null;

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full touch-none select-none overflow-hidden bg-[#070b12]">
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.35] : [1, 2]}
          performance={{ min: 0.5 }}
          camera={{ position: [0, 0.05, 3.6], fov: 38, near: 0.05, far: 40 }}
          gl={{
            antialias: !isMobile,
            localClippingEnabled: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            canvas.addEventListener("webglcontextrestored", () => {
              setContextLost(false);
            });
          }}
        >
          <Suspense fallback={null}>
            <AtlasScene isMobile={isMobile} />
          </Suspense>
        </Canvas>

        <LiveProgressOverlay />

        {/* Radiograph Lightbox HUD Frame */}
        {radiographMode && (
          <div className="pointer-events-none absolute inset-3 z-10 rounded-2xl border border-slate-500/30 shadow-[inset_0_0_80px_rgba(0,0,0,0.85)]">
            <div className="pointer-events-auto absolute left-3 top-3 flex items-center gap-2 rounded-full border border-slate-600/60 bg-slate-950/90 px-3 py-1 text-[11px] font-mono text-slate-200 backdrop-blur-md">
              <ScanLine className="h-3.5 w-3.5 text-sky-400" />
              <span>RADIOGRAPH / LAT CEPH SIMULATION</span>
              <button
                type="button"
                onClick={() => setRadiographMode(false)}
                className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-sky-300 hover:bg-slate-700"
              >
                Exit
              </button>
            </div>
          </div>
        )}

        {/* 3D Single-Tooth Morphology Studio Banner */}
        {studioTooth && (
          <div className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full border border-sky-400/50 bg-slate-950/92 px-4 py-1.5 shadow-2xl backdrop-blur-md">
            <span className="text-xs font-semibold text-sky-100">
              3D Tooth Studio: {studioTooth.name}
            </span>
            <button
              type="button"
              onClick={exitToothStudio}
              className="flex items-center gap-1 rounded-full bg-sky-500 px-2.5 py-0.5 text-[11px] font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              <ArrowLeft className="h-3 w-3" />
              Full Skull
            </button>
          </div>
        )}

        {contextLost && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm">
            <div className="rounded-xl border border-amber-500/50 bg-slate-900 p-4 text-center text-xs text-amber-100">
              WebGL context was interrupted. Click Reload to restore the 3D atlas.
            </div>
          </div>
        )}

        {/* Hover HUD Badge for meshes OR landmark pins */}
        {!quizActive && (hoveredLandmark || hoveredStruct) && (
          <div className="pointer-events-none absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-full border border-sky-400/40 bg-slate-950/92 px-4 py-1.5 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs">
              {hoveredLandmark ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="font-semibold text-amber-100">
                    {hoveredLandmark.name}
                  </span>
                  <span className="hidden italic text-slate-400 sm:inline">
                    {hoveredLandmark.latinName}
                  </span>
                </>
              ) : hoveredStruct ? (
                <>
                  <span className="font-semibold text-slate-100">
                    {hoveredStruct.name}
                  </span>
                  {hoveredToothCode && (
                    <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
                      {hoveredToothCode}
                    </span>
                  )}
                  <span className="hidden italic text-slate-400 sm:inline">
                    {hoveredStruct.latinName}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </WebGLErrorBoundary>
  );
}
