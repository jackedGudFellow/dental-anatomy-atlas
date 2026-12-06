import { create } from "zustand";
import type {
  CameraPresetId,
  QuizCategory,
  StudyModeId,
  SystemLayerId,
  ToothNumberingSystem,
} from "@/types/anatomy";
import type {
  AngleClassId,
  BracketMaterialId,
  ElasticTypeId,
  OrthoMovementId,
} from "@/data/anatomy/orthodontics";
import {
  ANESTHESIA_BLOCKS,
  ANGLE_CLASSIFICATIONS,
  INFECTION_SPACES,
  QUIZ_QUESTIONS,
  STRUCTURE_BY_ID,
  STUDY_LAYER_PRESETS,
} from "@/data/anatomy";
import manifestJson from "../../public/models/export_manifest.json";

const NODE_CENTERS = manifestJson.nodes as unknown as Record<
  string,
  { center: [number, number, number] }
>;

const WEAK_STORAGE_KEY = "dentatlas_weak_questions_v1";

function loadWeakIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WEAK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWeakIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WEAK_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore quota/private mode errors
  }
}

export interface LayerState {
  visible: boolean;
  opacity: number;
}

export interface CameraFlightRequest {
  position: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface AtlasStore {
  // Selection & hover
  selectedId: string | null;
  selectedLandmarkId: string | null;
  hoveredId: string | null;
  hoveredLandmarkId: string | null;
  isolatedId: string | null;
  hiddenIds: string[];

  // Responsive drawer & chart state
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  odontogramOpen: boolean;

  // High-level study mode & visual modes
  studyMode: StudyModeId;
  layers: Record<SystemLayerId, LayerState>;
  xrayBoneMode: boolean;
  radiographMode: boolean;
  showLandmarks: boolean;
  explodedFactor: number;

  // 3-Axis Clipping Planes
  clippingEnabled: boolean;
  clipSagittal: number;
  clipCoronal: number;
  clipAxial: number;

  // TMJ Jaw Articulation
  jawOpen: number;
  jawProtrude: number;
  jawLateral: number;

  // Clinical & dental study tools
  numberingSystem: ToothNumberingSystem;
  activeAnesthesiaBlockId: string | null;
  showDangerZones: boolean;
  activeInfectionSpaceId: string | null;
  toothCutawayId: string | null;
  toothStudioId: string | null;
  showCreditsModal: boolean;
  activeLeftTab: "layers" | "dissect" | "anesthesia" | "infections" | "ortho" | "quiz";

  // Orthodontics & Braces System
  bracesEnabled: boolean;
  bracketStyle: BracketMaterialId;
  ligatureColor: string;
  angleClass: AngleClassId;
  elasticType: ElasticTypeId;
  orthoProgress: number; // 0 = full malocclusion, 1 = 100% aligned ideal Class I
  orthoMovement: OrthoMovementId;
  showForceVectors: boolean;

  // Camera
  cameraFlight: CameraFlightRequest | null;

  // Quiz state (50-question categorized + timed + spaced repetition)
  quizActive: boolean;
  quizCompleted: boolean;
  quizCategory: QuizCategory;
  quizTimedMode: boolean;
  quizQuestionIds: string[];
  quizIndex: number;
  quizScore: number;
  quizAnswered: boolean;
  quizLastCorrect: boolean | null;
  quizClickedId: string | null;
  quizRevealTargetIds: string[];
  quizMissedIds: string[];
  weakQuestionIds: string[];

  // Actions
  selectStructure: (id: string | null) => void;
  selectLandmark: (id: string | null) => void;
  setHovered: (id: string | null) => void;
  setHoveredLandmark: (id: string | null) => void;
  toggleIsolate: (id: string) => void;
  toggleHideStructure: (id: string) => void;
  resetVisibility: () => void;

  setLeftPanelOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  setOdontogramOpen: (open: boolean) => void;
  initResponsiveLayout: (width: number) => void;

  setStudyMode: (mode: StudyModeId) => void;
  applyStudyPreset: (presetId: string) => void;
  setLayerVisible: (layer: SystemLayerId, visible: boolean) => void;
  setLayerOpacity: (layer: SystemLayerId, opacity: number) => void;
  setXrayBoneMode: (enabled: boolean) => void;
  setRadiographMode: (enabled: boolean) => void;
  setShowLandmarks: (show: boolean) => void;
  setExplodedFactor: (v: number) => void;

  setClippingEnabled: (enabled: boolean) => void;
  setClipSagittal: (v: number) => void;
  setClipCoronal: (v: number) => void;
  setClipAxial: (v: number) => void;

  setJawOpen: (v: number) => void;
  setJawProtrude: (v: number) => void;
  setJawLateral: (v: number) => void;

  setNumberingSystem: (sys: ToothNumberingSystem) => void;
  setActiveAnesthesiaBlock: (blockId: string | null) => void;
  setShowDangerZones: (show: boolean) => void;
  setActiveInfectionSpace: (spaceId: string | null) => void;
  setToothCutawayId: (toothId: string | null) => void;
  enterToothStudio: (toothId: string) => void;
  exitToothStudio: () => void;
  setShowCreditsModal: (open: boolean) => void;
  setActiveLeftTab: (tab: "layers" | "dissect" | "anesthesia" | "infections" | "ortho" | "quiz") => void;

  // Orthodontics actions
  setBracesEnabled: (enabled: boolean) => void;
  setBracketStyle: (style: BracketMaterialId) => void;
  setLigatureColor: (hex: string) => void;
  setAngleClass: (cls: AngleClassId) => void;
  setElasticType: (el: ElasticTypeId) => void;
  setOrthoProgress: (v: number) => void;
  setOrthoMovement: (m: OrthoMovementId) => void;
  setShowForceVectors: (show: boolean) => void;

  flyCameraTo: (position: [number, number, number], target: [number, number, number]) => void;
  focusStructure: (id: string) => void;
  applyPreset: (presetId: CameraPresetId) => void;

  // Quiz actions
  setQuizCategory: (cat: QuizCategory) => void;
  setQuizTimedMode: (timed: boolean) => void;
  loadPersistedWeakIds: () => void;
  startQuiz: (onlyWeak?: boolean) => void;
  exitQuiz: () => void;
  submitQuizPick: (pickedId: string, kind: "mesh" | "landmark") => void;
  timeoutQuizQuestion: () => void;
  nextQuizQuestion: () => void;

  // URL share state
  hydrateFromUrl: () => void;
  buildShareUrl: () => string;
}

const DEFAULT_LAYERS: Record<SystemLayerId, LayerState> = {
  cranium: { visible: true, opacity: 1 },
  face_jaws: { visible: true, opacity: 1 },
  dentition: { visible: true, opacity: 1 },
  tmj: { visible: true, opacity: 1 },
  nerves: { visible: true, opacity: 1 },
  muscles: { visible: false, opacity: 0.85 },
  vasculature: { visible: false, opacity: 1 },
  glands: { visible: false, opacity: 0.88 },
};

const PRESET_COORDS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  anterior: { pos: [0, 0.05, 3.6], target: [0, -0.05, 0] },
  lateral_right: { pos: [-3.6, 0.05, 0.3], target: [0, -0.05, 0] },
  lateral_left: { pos: [3.6, 0.05, 0.3], target: [0, -0.05, 0] },
  posterior: { pos: [0, 0.15, -3.6], target: [0, 0, 0] },
  superior: { pos: [0, 3.8, 0.2], target: [0, 0, 0] },
  inferior: { pos: [0, -3.5, 0.4], target: [0, -0.05, -0.05] },
  intraoral: { pos: [0, -0.45, 2.0], target: [0, -0.42, 0.35] },
  infratemporal: { pos: [2.1, -0.35, 1.3], target: [0.3, -0.25, 0.05] },
  tmj: { pos: [-1.85, 0.05, 0.55], target: [-0.45, -0.02, -0.17] },
  radiograph: { pos: [-3.85, -0.08, 0.0], target: [0, -0.12, 0.12] },
};

export const useAtlasStore = create<AtlasStore>((set, get) => ({
  selectedId: "mandible",
  selectedLandmarkId: null,
  hoveredId: null,
  hoveredLandmarkId: null,
  isolatedId: null,
  hiddenIds: [],

  leftPanelOpen: true,
  rightPanelOpen: true,
  odontogramOpen: false,

  studyMode: "explore",
  layers: { ...DEFAULT_LAYERS },
  xrayBoneMode: false,
  radiographMode: false,
  showLandmarks: true,
  explodedFactor: 0,

  clippingEnabled: false,
  clipSagittal: 1.25,
  clipCoronal: 1.25,
  clipAxial: 1.4,

  jawOpen: 0,
  jawProtrude: 0,
  jawLateral: 0,

  numberingSystem: "FDI",
  activeAnesthesiaBlockId: null,
  showDangerZones: true,
  activeInfectionSpaceId: null,
  toothCutawayId: null,
  toothStudioId: null,
  showCreditsModal: false,
  activeLeftTab: "layers",

  bracesEnabled: false,
  bracketStyle: "metal",
  ligatureColor: "#38bdf8",
  angleClass: "class_i",
  elasticType: "none",
  orthoProgress: 0,
  orthoMovement: "translation",
  showForceVectors: false,

  cameraFlight: null,

  quizActive: false,
  quizCompleted: false,
  quizCategory: "All",
  quizTimedMode: false,
  quizQuestionIds: QUIZ_QUESTIONS.map((q) => q.id),
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: false,
  quizLastCorrect: null,
  quizClickedId: null,
  quizRevealTargetIds: [],
  quizMissedIds: [],
  weakQuestionIds: [],

  selectStructure: (id) => {
    const state = get();
    if (state.quizActive && !state.quizAnswered && id) {
      state.submitQuizPick(id, "mesh");
      return;
    }
    set({ selectedId: id, selectedLandmarkId: null });
  },

  selectLandmark: (id) => {
    const state = get();
    if (state.quizActive && !state.quizAnswered && id) {
      state.submitQuizPick(id, "landmark");
      return;
    }
    set({ selectedLandmarkId: id, selectedId: null });
  },

  setHovered: (id) => set({ hoveredId: id }),
  setHoveredLandmark: (id) => set({ hoveredLandmarkId: id }),

  toggleIsolate: (id) =>
    set((s) => ({
      isolatedId: s.isolatedId === id ? null : id,
      toothStudioId: s.isolatedId === id ? null : s.toothStudioId,
    })),

  toggleHideStructure: (id) =>
    set((s) => ({
      hiddenIds: s.hiddenIds.includes(id)
        ? s.hiddenIds.filter((x) => x !== id)
        : [...s.hiddenIds, id],
    })),

  resetVisibility: () =>
    set({
      studyMode: "explore",
      isolatedId: null,
      toothStudioId: null,
      hiddenIds: [],
      explodedFactor: 0,
      xrayBoneMode: false,
      radiographMode: false,
      clippingEnabled: false,
      clipSagittal: 1.25,
      clipCoronal: 1.25,
      clipAxial: 1.4,
      jawOpen: 0,
      jawProtrude: 0,
      jawLateral: 0,
      activeAnesthesiaBlockId: null,
      activeInfectionSpaceId: null,
      bracesEnabled: false,
      angleClass: "class_i",
      elasticType: "none",
      orthoProgress: 0,
      showForceVectors: false,
      layers: { ...DEFAULT_LAYERS },
    }),

  setLeftPanelOpen: (open) => {
    const isCompact = typeof window !== "undefined" && window.innerWidth < 1180;
    set((s) => ({
      leftPanelOpen: open,
      rightPanelOpen: open && isCompact ? false : s.rightPanelOpen,
    }));
  },
  setRightPanelOpen: (open) => {
    const isCompact = typeof window !== "undefined" && window.innerWidth < 1180;
    set((s) => ({
      rightPanelOpen: open,
      leftPanelOpen: open && isCompact ? false : s.leftPanelOpen,
    }));
  },
  setOdontogramOpen: (open) => set({ odontogramOpen: open }),
  initResponsiveLayout: (width) => {
    if (width < 768) {
      set({ leftPanelOpen: false, rightPanelOpen: false });
    } else if (width < 1180) {
      set({ leftPanelOpen: true, rightPanelOpen: false });
    } else {
      set({ leftPanelOpen: true, rightPanelOpen: true });
    }
  },

  setStudyMode: (mode) => {
    const state = get();
    if (mode === "explore") {
      set({
        studyMode: "explore",
        xrayBoneMode: false,
        radiographMode: false,
        activeAnesthesiaBlockId: null,
        activeInfectionSpaceId: null,
        quizActive: false,
        activeLeftTab: "layers",
      });
    } else if (mode === "xray") {
      set({
        studyMode: "xray",
        xrayBoneMode: true,
        radiographMode: false,
        activeInfectionSpaceId: null,
        quizActive: false,
        layers: {
          ...state.layers,
          cranium: { visible: true, opacity: 0.78 },
          face_jaws: { visible: true, opacity: 0.78 },
          dentition: { visible: true, opacity: 1 },
          nerves: { visible: true, opacity: 1 },
        },
      });
    } else if (mode === "radiograph") {
      set({
        studyMode: "radiograph",
        radiographMode: true,
        xrayBoneMode: false,
        showLandmarks: false,
        activeAnesthesiaBlockId: null,
        activeInfectionSpaceId: null,
        quizActive: false,
        layers: {
          ...DEFAULT_LAYERS,
          cranium: { visible: true, opacity: 0.92 },
          face_jaws: { visible: true, opacity: 0.92 },
          dentition: { visible: true, opacity: 1 },
          tmj: { visible: false, opacity: 0.5 },
          nerves: { visible: true, opacity: 0.45 },
          muscles: { visible: false, opacity: 0.5 },
          vasculature: { visible: false, opacity: 0.5 },
          glands: { visible: false, opacity: 0.5 },
        },
      });
      get().applyPreset("radiograph");
    } else if (mode === "anesthesia") {
      set({
        studyMode: "anesthesia",
        radiographMode: false,
        activeInfectionSpaceId: null,
        quizActive: false,
        leftPanelOpen: true,
        activeLeftTab: "anesthesia",
      });
      if (!state.activeAnesthesiaBlockId) {
        get().setActiveAnesthesiaBlock("ianb");
      }
    } else if (mode === "infections") {
      set({
        studyMode: "infections",
        radiographMode: false,
        activeAnesthesiaBlockId: null,
        quizActive: false,
        leftPanelOpen: true,
        activeLeftTab: "infections",
      });
      if (!state.activeInfectionSpaceId) {
        get().setActiveInfectionSpace("submandibular_space");
      }
    } else if (mode === "ortho") {
      const isPhone = typeof window !== "undefined" && window.innerWidth < 768;
      set({
        studyMode: "ortho",
        radiographMode: false,
        xrayBoneMode: false,
        activeAnesthesiaBlockId: null,
        activeInfectionSpaceId: null,
        quizActive: false,
        bracesEnabled: true,
        showLandmarks: false,
        leftPanelOpen: !isPhone,
        rightPanelOpen: false,
        activeLeftTab: "ortho",
        layers: {
          ...DEFAULT_LAYERS,
          cranium: { visible: true, opacity: 0.72 },
          face_jaws: { visible: true, opacity: 0.85 },
          dentition: { visible: true, opacity: 1 },
          tmj: { visible: true, opacity: 0.75 },
          nerves: { visible: false, opacity: 1 },
          muscles: { visible: false, opacity: 0.85 },
          vasculature: { visible: false, opacity: 1 },
          glands: { visible: false, opacity: 0.88 },
        },
      });
      get().applyPreset("intraoral");
    } else if (mode === "quiz") {
      set({
        studyMode: "quiz",
        radiographMode: false,
        activeAnesthesiaBlockId: null,
        activeInfectionSpaceId: null,
        leftPanelOpen: true,
        activeLeftTab: "quiz",
      });
    }
  },

  applyStudyPreset: (presetId) => {
    const p = STUDY_LAYER_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    set((s) => ({
      studyMode: p.xray ? "xray" : "explore",
      xrayBoneMode: p.xray,
      radiographMode: Boolean(p.radiograph),
      activeAnesthesiaBlockId: null,
      activeInfectionSpaceId: null,
      toothStudioId: null,
      isolatedId: null,
      layers: { ...s.layers, ...p.layers },
    }));
    get().applyPreset(p.preset);
  },

  setLayerVisible: (layer, visible) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: { ...s.layers[layer], visible } },
    })),

  setLayerOpacity: (layer, opacity) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: { ...s.layers[layer], opacity } },
    })),

  setXrayBoneMode: (enabled) =>
    set((s) => ({
      xrayBoneMode: enabled,
      radiographMode: enabled ? false : s.radiographMode,
      studyMode: enabled ? "xray" : s.studyMode === "xray" ? "explore" : s.studyMode,
    })),

  setRadiographMode: (enabled) => {
    if (enabled) {
      get().setStudyMode("radiograph");
    } else {
      set({ radiographMode: false, studyMode: "explore", showLandmarks: true });
    }
  },

  setShowLandmarks: (show) => set({ showLandmarks: show }),
  setExplodedFactor: (v) => set({ explodedFactor: v }),

  setClippingEnabled: (enabled) => set({ clippingEnabled: enabled }),
  setClipSagittal: (v) => set({ clipSagittal: v }),
  setClipCoronal: (v) => set({ clipCoronal: v }),
  setClipAxial: (v) => set({ clipAxial: v }),

  setJawOpen: (v) => set({ jawOpen: v }),
  setJawProtrude: (v) => set({ jawProtrude: v }),
  setJawLateral: (v) => set({ jawLateral: v }),

  setNumberingSystem: (sys) => set({ numberingSystem: sys }),

  setActiveAnesthesiaBlock: (blockId) => {
    const block = ANESTHESIA_BLOCKS.find((b) => b.id === blockId);
    set((s) => ({
      activeAnesthesiaBlockId: blockId,
      activeInfectionSpaceId: blockId ? null : s.activeInfectionSpaceId,
      studyMode: blockId ? "anesthesia" : s.studyMode === "anesthesia" ? "explore" : s.studyMode,
      xrayBoneMode: blockId ? true : s.xrayBoneMode,
      radiographMode: false,
      layers: blockId
        ? {
            ...s.layers,
            cranium: { visible: true, opacity: 0.68 },
            face_jaws: { visible: true, opacity: 0.72 },
            dentition: { visible: true, opacity: 1 },
            nerves: { visible: true, opacity: 1 },
            glands: { visible: blockId === "ianb", opacity: 0.5 },
            vasculature: { visible: blockId === "psa" || blockId === "gow_gates", opacity: 0.75 },
          }
        : s.layers,
    }));
    if (block) {
      const [x, y, z] = block.injectionPoint;
      const sideSign = x >= 0 ? 1 : -1;
      get().flyCameraTo([x + sideSign * 1.75, y + 0.12, z + 1.5], [x, y, z]);
    }
  },

  setShowDangerZones: (show) => set({ showDangerZones: show }),

  setActiveInfectionSpace: (spaceId) => {
    const space = INFECTION_SPACES.find((x) => x.id === spaceId);
    set((s) => ({
      activeInfectionSpaceId: spaceId,
      activeAnesthesiaBlockId: spaceId ? null : s.activeAnesthesiaBlockId,
      studyMode: spaceId ? "infections" : s.studyMode === "infections" ? "explore" : s.studyMode,
      xrayBoneMode: spaceId ? true : s.xrayBoneMode,
      radiographMode: false,
      layers: spaceId
        ? {
            ...s.layers,
            cranium: { visible: true, opacity: 0.6 },
            face_jaws: { visible: true, opacity: 0.7 },
            dentition: { visible: true, opacity: 1 },
            muscles: { visible: true, opacity: 0.45 },
            vasculature: { visible: spaceId === "canine_space", opacity: 0.9 },
          }
        : s.layers,
    }));
    if (space) {
      const [x, y, z] = space.center;
      const sideSign = x === 0 ? 0.3 : Math.sign(x);
      get().flyCameraTo([x + sideSign * 1.85, y + 0.18, z + 1.85], [x, y, z]);
    }
  },

  setToothCutawayId: (toothId) => set({ toothCutawayId: toothId }),

  enterToothStudio: (toothId) => {
    const meta = NODE_CENTERS[toothId];
    set((s) => ({
      toothStudioId: toothId,
      selectedId: toothId,
      isolatedId: toothId,
      showLandmarks: false,
      activeAnesthesiaBlockId: null,
      activeInfectionSpaceId: null,
      radiographMode: false,
      layers: { ...s.layers, dentition: { visible: true, opacity: 1 } },
    }));
    if (meta) {
      const [x, y, z] = meta.center;
      const sideSign = x === 0 ? 0.35 : Math.sign(x) * 0.65;
      get().flyCameraTo([x + sideSign * 0.72, y + 0.14, z + 0.72], [x, y, z]);
    }
  },

  exitToothStudio: () => {
    set({ toothStudioId: null, isolatedId: null, showLandmarks: true });
    get().applyPreset("anterior");
  },

  setShowCreditsModal: (open) => set({ showCreditsModal: open }),
  setActiveLeftTab: (tab) => set({ activeLeftTab: tab }),

  setBracesEnabled: (enabled) => set({ bracesEnabled: enabled }),
  setBracketStyle: (style) => set({ bracketStyle: style }),
  setLigatureColor: (hex) => set({ ligatureColor: hex }),
  setAngleClass: (cls) => {
    const spec = ANGLE_CLASSIFICATIONS.find((c) => c.id === cls);
    set({
      angleClass: cls,
      elasticType: spec ? spec.defaultElastic : "none",
      orthoProgress: 0,
      bracesEnabled: true,
    });
  },
  setElasticType: (el) => set({ elasticType: el }),
  setOrthoProgress: (v) => set({ orthoProgress: v }),
  setOrthoMovement: (m) => set({ orthoMovement: m }),
  setShowForceVectors: (show) => set({ showForceVectors: show }),

  flyCameraTo: (position, target) =>
    set({ cameraFlight: { position, target, nonce: Date.now() + Math.random() } }),

  focusStructure: (id) => {
    const item = STRUCTURE_BY_ID[id];
    if (!item) return;
    get().setLayerVisible(item.module, true);
    get().selectStructure(id);
    const isPhone = typeof window !== "undefined" && window.innerWidth < 768;
    const isCompact = typeof window !== "undefined" && window.innerWidth < 1180;
    set((s) => ({
      odontogramOpen: isPhone ? false : s.odontogramOpen,
      rightPanelOpen: isPhone ? false : true,
      leftPanelOpen: !isPhone && isCompact ? false : s.leftPanelOpen,
    }));
    const meta = NODE_CENTERS[id];
    if (meta) {
      const [x, y, z] = meta.center;
      const dist = item.category === "tooth" ? 1.4 : 2.25;
      const dirX = x === 0 ? 0.35 : Math.sign(x) * 0.65;
      const dirZ = z < -0.25 ? -0.9 : 0.95;
      get().flyCameraTo([x + dirX * dist, y + 0.18, z + dirZ * dist], [x, y, z]);
    }
  },

  applyPreset: (presetId) => {
    const p = PRESET_COORDS[presetId];
    set({
      cameraFlight: { position: p.pos, target: p.target, nonce: Date.now() + Math.random() },
    });
  },

  setQuizCategory: (cat) => set({ quizCategory: cat }),
  setQuizTimedMode: (timed) => set({ quizTimedMode: timed }),
  loadPersistedWeakIds: () => set({ weakQuestionIds: loadWeakIds() }),

  startQuiz: (onlyWeak = false) => {
    const state = get();
    const pool = onlyWeak && state.weakQuestionIds.length > 0
      ? QUIZ_QUESTIONS.filter((q) => state.weakQuestionIds.includes(q.id))
      : state.quizCategory === "All"
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.category === state.quizCategory);

    // Shuffle copy (up to 12 questions per session for crisp pacing)
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 12);
    const first = shuffled[0];
    if (!first) return;

    const nextLayers = { ...DEFAULT_LAYERS };
    if (first.recommendedLayers) {
      for (const [k, v] of Object.entries(first.recommendedLayers)) {
        if (v) nextLayers[k as SystemLayerId] = v;
      }
    }
    set({
      studyMode: "quiz",
      quizActive: true,
      quizCompleted: false,
      quizQuestionIds: shuffled.map((q) => q.id),
      quizIndex: 0,
      quizScore: 0,
      quizAnswered: false,
      quizLastCorrect: null,
      quizClickedId: null,
      quizRevealTargetIds: [],
      quizMissedIds: [],
      activeLeftTab: "quiz",
      showLandmarks: true,
      activeAnesthesiaBlockId: null,
      activeInfectionSpaceId: null,
      radiographMode: false,
      isolatedId: null,
      toothStudioId: null,
      xrayBoneMode: first.category === "Innervation" || first.category === "Vascular & Glands",
      layers: nextLayers,
    });
    if (first.recommendedPreset) {
      get().applyPreset(first.recommendedPreset);
    }
  },

  exitQuiz: () =>
    set({
      studyMode: "explore",
      quizActive: false,
      quizCompleted: false,
      quizAnswered: false,
      quizLastCorrect: null,
      quizClickedId: null,
      quizRevealTargetIds: [],
    }),

  submitQuizPick: (pickedId, kind) => {
    const state = get();
    const qId = state.quizQuestionIds[state.quizIndex];
    const q = QUIZ_QUESTIONS.find((x) => x.id === qId);
    if (!q || state.quizAnswered) return;
    const isCorrect = q.targetType === kind && q.acceptedIds.includes(pickedId);

    const nextWeak = isCorrect
      ? state.weakQuestionIds.filter((id) => id !== q.id)
      : Array.from(new Set([...state.weakQuestionIds, q.id]));
    saveWeakIds(nextWeak);

    set({
      quizAnswered: true,
      quizLastCorrect: isCorrect,
      quizClickedId: pickedId,
      quizScore: isCorrect ? state.quizScore + 1 : state.quizScore,
      quizRevealTargetIds: q.acceptedIds,
      quizMissedIds: isCorrect ? state.quizMissedIds : [...state.quizMissedIds, q.id],
      weakQuestionIds: nextWeak,
      selectedId: kind === "mesh" ? pickedId : null,
      selectedLandmarkId: kind === "landmark" ? pickedId : null,
    });
  },

  timeoutQuizQuestion: () => {
    const state = get();
    const qId = state.quizQuestionIds[state.quizIndex];
    const q = QUIZ_QUESTIONS.find((x) => x.id === qId);
    if (!q || state.quizAnswered) return;
    const nextWeak = Array.from(new Set([...state.weakQuestionIds, q.id]));
    saveWeakIds(nextWeak);
    set({
      quizAnswered: true,
      quizLastCorrect: false,
      quizClickedId: null,
      quizRevealTargetIds: q.acceptedIds,
      quizMissedIds: [...state.quizMissedIds, q.id],
      weakQuestionIds: nextWeak,
    });
  },

  nextQuizQuestion: () => {
    const state = get();
    const nextIdx = state.quizIndex + 1;
    if (nextIdx >= state.quizQuestionIds.length) {
      set({
        quizActive: false,
        quizCompleted: true,
        quizAnswered: false,
        quizRevealTargetIds: [],
      });
      return;
    }
    const qId = state.quizQuestionIds[nextIdx];
    const q = QUIZ_QUESTIONS.find((x) => x.id === qId);
    if (!q) return;

    const nextLayers = { ...DEFAULT_LAYERS };
    if (q.recommendedLayers) {
      for (const [k, v] of Object.entries(q.recommendedLayers)) {
        if (v) nextLayers[k as SystemLayerId] = v;
      }
    }
    set({
      quizIndex: nextIdx,
      quizAnswered: false,
      quizLastCorrect: null,
      quizClickedId: null,
      quizRevealTargetIds: [],
      layers: nextLayers,
      xrayBoneMode: q.category === "Innervation" || q.category === "Vascular & Glands",
    });
    if (q.recommendedPreset) {
      get().applyPreset(q.recommendedPreset);
    }
  },

  hydrateFromUrl: () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const focus = params.get("focus");
    const xray = params.get("xray");
    const rad = params.get("rad");
    const block = params.get("block");
    const infection = params.get("infection");
    const num = params.get("num") as ToothNumberingSystem | null;

    if (num && ["FDI", "UNIVERSAL", "PALMER"].includes(num)) {
      get().setNumberingSystem(num);
    }
    if (rad === "1") {
      get().setStudyMode("radiograph");
      return;
    }
    if (block && ANESTHESIA_BLOCKS.some((b) => b.id === block)) {
      set({ activeLeftTab: "anesthesia" });
      get().setActiveAnesthesiaBlock(block);
    } else if (infection && INFECTION_SPACES.some((i) => i.id === infection)) {
      set({ activeLeftTab: "infections" });
      get().setActiveInfectionSpace(infection);
    }
    if (xray === "1") {
      get().setXrayBoneMode(true);
    }
    if (focus && STRUCTURE_BY_ID[focus]) {
      get().focusStructure(focus);
    }
  },

  buildShareUrl: () => {
    if (typeof window === "undefined") return "";
    const st = get();
    const url = new URL(window.location.href);
    url.search = "";
    if (st.selectedId) url.searchParams.set("focus", st.selectedId);
    if (st.xrayBoneMode) url.searchParams.set("xray", "1");
    if (st.radiographMode) url.searchParams.set("rad", "1");
    if (st.activeAnesthesiaBlockId) url.searchParams.set("block", st.activeAnesthesiaBlockId);
    if (st.activeInfectionSpaceId) url.searchParams.set("infection", st.activeInfectionSpaceId);
    if (st.numberingSystem !== "FDI") url.searchParams.set("num", st.numberingSystem);
    return url.toString();
  },
}));
