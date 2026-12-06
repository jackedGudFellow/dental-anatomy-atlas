"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RotateCcw,
  Info,
  X,
  Bone,
  PanelLeft,
  PanelRight,
  Grid3x3,
  Share2,
  Check,
} from "lucide-react";
import { useAtlasStore } from "@/store/atlasStore";
import { formatToothCode, searchAnatomy } from "@/data/anatomy";
import type { AnatomicalStructure, ToothNumberingSystem } from "@/types/anatomy";

export function TopBar() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [copied, setCopied] = useState(false);

  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const setNumberingSystem = useAtlasStore((s) => s.setNumberingSystem);
  const resetVisibility = useAtlasStore((s) => s.resetVisibility);
  const applyPreset = useAtlasStore((s) => s.applyPreset);
  const focusStructure = useAtlasStore((s) => s.focusStructure);
  const setShowCreditsModal = useAtlasStore((s) => s.setShowCreditsModal);
  const hydrateFromUrl = useAtlasStore((s) => s.hydrateFromUrl);
  const buildShareUrl = useAtlasStore((s) => s.buildShareUrl);
  const loadPersistedWeakIds = useAtlasStore((s) => s.loadPersistedWeakIds);

  const leftPanelOpen = useAtlasStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useAtlasStore((s) => s.setLeftPanelOpen);
  const rightPanelOpen = useAtlasStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAtlasStore((s) => s.setRightPanelOpen);
  const odontogramOpen = useAtlasStore((s) => s.odontogramOpen);
  const setOdontogramOpen = useAtlasStore((s) => s.setOdontogramOpen);

  // Hydrate shared URL state & localStorage spaced-repetition weak list on initial load
  useEffect(() => {
    loadPersistedWeakIds();
    hydrateFromUrl();
  }, [hydrateFromUrl, loadPersistedWeakIds]);

  // Global keyboard shortcuts (X = X-Ray, I = Isolate, H = Hide, R = Reset, Esc = Close/Clear)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      const st = useAtlasStore.getState();
      const key = e.key.toLowerCase();
      if (key === "x") {
        st.setXrayBoneMode(!st.xrayBoneMode);
      } else if (key === "i" && st.selectedId) {
        st.toggleIsolate(st.selectedId);
      } else if (key === "h" && st.selectedId) {
        st.toggleHideStructure(st.selectedId);
      } else if (key === "r") {
        st.resetVisibility();
        st.applyPreset("anterior");
      } else if (key === "escape") {
        if (st.toothCutawayId) st.setToothCutawayId(null);
        else if (st.showCreditsModal) st.setShowCreditsModal(false);
        else if (st.toothStudioId) st.exitToothStudio();
        else if (st.isolatedId) st.toggleIsolate(st.isolatedId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => searchAnatomy(query), [query]);

  const handlePickResult = (item: AnatomicalStructure) => {
    focusStructure(item.id);
    setQuery("");
    setFocused(false);
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl();
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.history.replaceState(null, "", shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-800/80 bg-[#090e18]/95 px-3 backdrop-blur-xl sm:gap-3 sm:px-4">
      {/* Left Toggle + Brand */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          className={`rounded-lg border p-1.5 transition-all ${
            leftPanelOpen
              ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
              : "border-slate-800 bg-slate-900/90 text-slate-400 hover:border-slate-700 hover:text-white"
          }`}
          title="Toggle Controls Sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-emerald-500/20 ring-1 ring-sky-400/40 sm:flex">
            <Bone className="h-4 w-4 text-sky-300" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-slate-50">
                DentAtlas 3D
              </h1>
              <span className="hidden rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300 ring-1 ring-emerald-400/30 xl:inline">
                243 Structures
              </span>
            </div>
            <p className="hidden text-[10px] text-slate-400 lg:block">
              Clinical Dental & Head-Neck Atlas
            </p>
          </div>
        </div>
      </div>

      {/* Instant Search */}
      <div className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          placeholder="Search 243 bones, teeth (26 / #14), nerves, vessels, glands..."
          className="w-full rounded-xl border border-slate-700/70 bg-slate-900/80 py-1.5 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 transition focus:border-sky-400/60 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {focused && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-700/80 bg-slate-950/98 p-1.5 shadow-2xl backdrop-blur-xl">
            {results.map((item) => {
              const toothCode = formatToothCode(item, numberingSystem);
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={() => handlePickResult(item)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-sky-500/15"
                >
                  <div>
                    <div className="font-medium text-slate-100">{item.name}</div>
                    <div className="text-[11px] italic text-slate-400">
                      {item.latinName}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {toothCode && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                        {toothCode}
                      </span>
                    )}
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-300">
                      {item.module.replace("_", " ")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Toolbar */}
      <div className="flex items-center gap-1.5">
        {/* Tooth Numbering System Switch */}
        <div
          className="hidden items-center rounded-xl border border-slate-800 bg-slate-900/90 p-0.5 lg:flex"
          title="Global Tooth Numbering System"
        >
          {(["FDI", "UNIVERSAL", "PALMER"] as ToothNumberingSystem[]).map((sys) => (
            <button
              key={sys}
              type="button"
              onClick={() => setNumberingSystem(sys)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                numberingSystem === sys
                  ? "bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {sys === "UNIVERSAL" ? "Univ." : sys}
            </button>
          ))}
        </div>

        {/* Interactive 32-Tooth Odontogram Toggle */}
        <button
          type="button"
          onClick={() => setOdontogramOpen(!odontogramOpen)}
          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            odontogramOpen
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
              : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
          }`}
          title="Toggle Interactive 32-Tooth Dental Chart (Odontogram)"
        >
          <Grid3x3 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Teeth Chart</span>
        </button>

        {/* Shareable Study Link */}
        <button
          type="button"
          onClick={handleCopyShareLink}
          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            copied
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
              : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
          }`}
          title="Copy Shareable Study Link (preserves current view, X-Ray, block & focus)"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          <span className="hidden xl:inline">{copied ? "Copied!" : "Share"}</span>
        </button>

        {/* Reset (Shortcut: R) */}
        <button
          type="button"
          onClick={() => {
            resetVisibility();
            applyPreset("anterior");
          }}
          className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 text-slate-300 transition hover:border-slate-700 hover:text-white"
          title="Reset All Layers & Camera (Shortcut: R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        {/* Attribution / Shortcuts */}
        <button
          type="button"
          onClick={() => setShowCreditsModal(true)}
          className="hidden items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-sky-300 sm:flex"
          title="CC BY-SA 4.0 Attribution & Shortcuts"
        >
          <Info className="h-4 w-4" />
        </button>

        {/* Right Inspector Toggle */}
        <button
          type="button"
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className={`rounded-xl border p-1.5 transition-all ${
            rightPanelOpen
              ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
              : "border-slate-800 bg-slate-900/90 text-slate-400 hover:border-slate-700 hover:text-white"
          }`}
          title="Toggle Clinical Anatomy Inspector"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
