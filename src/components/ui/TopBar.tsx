"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  RotateCcw,
  Info,
  X,
  Bone,
  SlidersHorizontal,
  BookOpen,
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const numberingSystem = useAtlasStore((s) => s.numberingSystem);
  const setNumberingSystem = useAtlasStore((s) => s.setNumberingSystem);
  const resetVisibility = useAtlasStore((s) => s.resetVisibility);
  const applyPreset = useAtlasStore((s) => s.applyPreset);
  const focusStructure = useAtlasStore((s) => s.focusStructure);
  const setShowCreditsModal = useAtlasStore((s) => s.setShowCreditsModal);
  const hydrateFromUrl = useAtlasStore((s) => s.hydrateFromUrl);
  const buildShareUrl = useAtlasStore((s) => s.buildShareUrl);
  const loadPersistedWeakIds = useAtlasStore((s) => s.loadPersistedWeakIds);
  const initResponsiveLayout = useAtlasStore((s) => s.initResponsiveLayout);

  const leftPanelOpen = useAtlasStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useAtlasStore((s) => s.setLeftPanelOpen);
  const rightPanelOpen = useAtlasStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAtlasStore((s) => s.setRightPanelOpen);
  const odontogramOpen = useAtlasStore((s) => s.odontogramOpen);
  const setOdontogramOpen = useAtlasStore((s) => s.setOdontogramOpen);

  useEffect(() => {
    if (typeof window !== "undefined") {
      initResponsiveLayout(window.innerWidth);
    }
    loadPersistedWeakIds();
    hydrateFromUrl();
  }, [hydrateFromUrl, initResponsiveLayout, loadPersistedWeakIds]);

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
    setMobileSearchOpen(false);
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
    <header className="relative z-30 shrink-0 border-b border-slate-800/80 bg-[#090e18]/95 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="flex h-13 items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-4">
        {/* Expanded Full-Width Mobile Search Bar (<640px) */}
        {mobileSearchOpen ? (
          <div className="relative flex w-full items-center gap-2 sm:hidden">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-400" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                placeholder="Search bone, tooth (26 / #14), nerve..."
                className="h-9 w-full rounded-xl border border-sky-400/50 bg-slate-900 pl-9 pr-8 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setQuery("");
                setFocused(false);
              }}
              className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            {/* Left Controls Button + Brand */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLeftPanelOpen(!leftPanelOpen)}
                className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-all ${
                  leftPanelOpen
                    ? "border-sky-500/50 bg-sky-500/20 text-sky-200"
                    : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
                title="Toggle Controls & Layers"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden md:inline">Tools</span>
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
                      Wheeler Calibrated
                    </span>
                  </div>
                  <p className="hidden text-[10px] text-slate-400 lg:block">
                    243 Structures · Head, Neck & Dental Atlas
                  </p>
                </div>
              </div>
            </div>

            {/* Desktop & Tablet Search (>=640px) */}
            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                placeholder="Search 243 bones, teeth (26 / #14), nerves, vessels, glands..."
                className="h-9 w-full rounded-xl border border-slate-700/70 bg-slate-900/80 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 transition focus:border-sky-400/60 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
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
            </div>

            {/* Right Toolbar (Generous >=36x36px touch targets on iPhone & iPad) */}
            <div className="flex items-center gap-1.5">
              {/* Mobile Search Trigger (<640px) */}
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(true);
                  setFocused(true);
                  setTimeout(() => mobileInputRef.current?.focus(), 50);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 sm:hidden"
                aria-label="Search anatomy"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Tooth Numbering System Switch (>=1024px) */}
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

              {/* 32-Tooth Chart Toggle */}
              <button
                type="button"
                onClick={() => setOdontogramOpen(!odontogramOpen)}
                className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition ${
                  odontogramOpen
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
                title="Toggle Interactive 32-Tooth Dental Chart"
              >
                <Grid3x3 className="h-4 w-4" />
                <span className="hidden md:inline">Teeth</span>
              </button>

              {/* Shareable Study Link */}
              <button
                type="button"
                onClick={handleCopyShareLink}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition ${
                  copied
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
                title="Copy Shareable Study Link"
              >
                {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span className="hidden xl:inline">{copied ? "Copied!" : "Share"}</span>
              </button>

              {/* Reset */}
              <button
                type="button"
                onClick={() => {
                  resetVisibility();
                  applyPreset("anterior");
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 transition hover:border-slate-700 hover:text-white"
                title="Reset All Layers & Camera"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              {/* Attribution */}
              <button
                type="button"
                onClick={() => setShowCreditsModal(true)}
                className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-400 transition hover:border-slate-700 hover:text-sky-300 sm:flex"
                title="CC BY-SA 4.0 Attribution & Shortcuts"
              >
                <Info className="h-4 w-4" />
              </button>

              {/* Clinical Inspector Button */}
              <button
                type="button"
                onClick={() => setRightPanelOpen(!rightPanelOpen)}
                className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-all ${
                  rightPanelOpen
                    ? "border-sky-500/50 bg-sky-500/20 text-sky-200"
                    : "border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
                title="Toggle Clinical Anatomy Inspector"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden md:inline">Info</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Shared Search Results Dropdown (works seamlessly on iPhone, iPad, and Desktop) */}
      {focused && results.length > 0 && (
        <div className="absolute inset-x-3 top-full z-50 mt-1.5 max-h-[65dvh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-950/98 p-1.5 shadow-2xl backdrop-blur-xl sm:left-1/2 sm:right-auto sm:w-full sm:max-w-lg sm:-translate-x-1/2">
          {results.map((item) => {
            const toothCode = formatToothCode(item, numberingSystem);
            return (
              <button
                key={item.id}
                type="button"
                onMouseDown={() => handlePickResult(item)}
                onClick={() => handlePickResult(item)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition active:bg-sky-500/25 hover:bg-sky-500/15"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-slate-100">
                    {item.name}
                  </div>
                  <div className="truncate text-[11px] italic text-slate-400">
                    {item.latinName}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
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
    </header>
  );
}
