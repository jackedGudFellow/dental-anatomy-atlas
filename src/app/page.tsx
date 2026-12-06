"use client";

import React from "react";
import dynamic from "next/dynamic";
import { TopBar } from "@/components/ui/TopBar";
import { LeftControlPanel } from "@/components/ui/LeftControlPanel";
import { RightInspectorDrawer } from "@/components/ui/RightInspectorDrawer";
import { StudyModeRail } from "@/components/ui/StudyModeRail";
import { CameraPresetBar } from "@/components/ui/CameraPresetBar";
import { OdontogramBar } from "@/components/ui/OdontogramBar";
import { MobileSelectionBar } from "@/components/ui/MobileSelectionBar";
import { ToothCutawayModal } from "@/components/ui/ToothCutawayModal";
import { CreditsModal } from "@/components/ui/CreditsModal";

const AtlasCanvas = dynamic(
  () => import("@/components/viewer/AtlasCanvas").then((m) => m.AtlasCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#070b12]">
        <div className="flex flex-col items-center gap-2 text-xs text-slate-400">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
          Initializing WebGL Dental Anatomy Studio...
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070b12] text-slate-100">
      <TopBar />

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <LeftControlPanel />

        <main className="relative min-w-0 flex-1">
          <AtlasCanvas />
          <StudyModeRail />
          <OdontogramBar />
          <MobileSelectionBar />
          <CameraPresetBar />
        </main>

        <RightInspectorDrawer />
      </div>

      <ToothCutawayModal />
      <CreditsModal />
    </div>
  );
}
