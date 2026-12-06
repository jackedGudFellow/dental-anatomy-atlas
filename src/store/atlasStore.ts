import { create } from "zustand";
import type {
  CameraPresetId,
  SystemLayerId,
  ToothNumberingSystem,
} from "@/types/anatomy";
import { QUIZ_QUESTIONS } from "@/data/anatomy";

export interface LayerState {
  visible: boolean;
  opacity: number; // 0..1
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

  // Layers & visual modes
  layers: Record<SystemLayerId, LayerState>;
  xrayBoneMode: boolean;
  showLandmarks: boolean;
  explodedFactor: number; // 0..1

  // 3-Axis Clipping Planes
  clippingEnabled: boolean;
  clipSagittal: number;
  clipCoronal: number;
  clipAxial: number;

  // TMJ Jaw Articulation
  jawOpen: number;
  jawProtrude: number;
  jawLateral: number;

  // Dental student tools
  numberingSystem: ToothNumberingSystem;
  activeAnesthesiaBlockId: string | null;
  toothCutawayId: string | null;
  showCreditsModal: boolean;
  activeLeftTab: "layers" | "dissect" | "anesthesia" | "quiz";

  // Camera
  cameraFlight: CameraFlightRequest | null;

  // Quiz state
  quizActive: boolean;
  quizCompleted: boolean;
  quizIndex: number;
  quizScore: number;
  quizAnswered: boolean;
  quizLastCorrect: boolean | null;
  quizClickedId: string | null;
  quizRevealTargetIds: string[];
  quizMissedIndices: number[];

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

  setLayerVisible: (layer: SystemLayerId, visible: boolean) => void;
  setLayerOpacity: (layer: SystemLayerId, opacity: number) => void;
  setXrayBoneMode: (enabled: boolean) => void;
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
  setToothCutawayId: (toothId: string | null) => void;
  setShowCreditsModal: (open: boolean) => void;
  setActiveLeftTab: (tab: "layers" | "dissect" | "anesthesia" | "quiz") => void;

  flyCameraTo: (position: [number, number, number], target: [number, number, number]) => void;
  applyPreset: (presetId: CameraPresetId) => void;

  // Quiz actions
  startQuiz: () => void;
  exitQuiz: () => void;
  submitQuizPick: (pickedId: string, kind: "mesh" | "landmark") => void;
  nextQuizQuestion: () => void;
}

const DEFAULT_LAYERS: Record<SystemLayerId, LayerState> = {
  cranium: { visible: true, opacity: 1 },
  face_jaws: { visible: true, opacity: 1 },
  dentition: { visible: true, opacity: 1 },
  tmj: { visible: true, opacity: 1 },
  nerves: { visible: true, opacity: 1 },
  muscles: { visible: false, opacity: 0.85 },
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

  layers: { ...DEFAULT_LAYERS },
  xrayBoneMode: false,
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
  toothCutawayId: null,
  showCreditsModal: false,
  activeLeftTab: "layers",

  cameraFlight: null,

  quizActive: false,
  quizCompleted: false,
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: false,
  quizLastCorrect: null,
  quizClickedId: null,
  quizRevealTargetIds: [],
  quizMissedIndices: [],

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
    })),

  toggleHideStructure: (id) =>
    set((s) => ({
      hiddenIds: s.hiddenIds.includes(id)
        ? s.hiddenIds.filter((x) => x !== id)
        : [...s.hiddenIds, id],
    })),

  resetVisibility: () =>
    set({
      isolatedId: null,
      hiddenIds: [],
      explodedFactor: 0,
      xrayBoneMode: false,
      clippingEnabled: false,
      clipSagittal: 1.25,
      clipCoronal: 1.25,
      clipAxial: 1.4,
      jawOpen: 0,
      jawProtrude: 0,
      jawLateral: 0,
      activeAnesthesiaBlockId: null,
      layers: { ...DEFAULT_LAYERS },
    }),

  setLeftPanelOpen: (open) => set({ leftPanelOpen: open }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setOdontogramOpen: (open) => set({ odontogramOpen: open }),

  setLayerVisible: (layer, visible) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: { ...s.layers[layer], visible } },
    })),

  setLayerOpacity: (layer, opacity) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: { ...s.layers[layer], opacity } },
    })),

  setXrayBoneMode: (enabled) => set({ xrayBoneMode: enabled }),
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

  setActiveAnesthesiaBlock: (blockId) =>
    set((s) => ({
      activeAnesthesiaBlockId: blockId,
      xrayBoneMode: blockId ? true : s.xrayBoneMode,
      layers: blockId
        ? {
            ...s.layers,
            cranium: { visible: true, opacity: 0.35 },
            face_jaws: { visible: true, opacity: 0.35 },
            dentition: { visible: true, opacity: 1 },
            nerves: { visible: true, opacity: 1 },
          }
        : s.layers,
    })),

  setToothCutawayId: (toothId) => set({ toothCutawayId: toothId }),
  setShowCreditsModal: (open) => set({ showCreditsModal: open }),
  setActiveLeftTab: (tab) => set({ activeLeftTab: tab }),

  flyCameraTo: (position, target) =>
    set({ cameraFlight: { position, target, nonce: Date.now() + Math.random() } }),

  applyPreset: (presetId) => {
    const p = PRESET_COORDS[presetId];
    set({
      cameraFlight: { position: p.pos, target: p.target, nonce: Date.now() + Math.random() },
    });
  },

  startQuiz: () => {
    const first = QUIZ_QUESTIONS[0];
    const nextLayers = { ...DEFAULT_LAYERS };
    if (first.recommendedLayers) {
      for (const [k, v] of Object.entries(first.recommendedLayers)) {
        if (v) nextLayers[k as SystemLayerId] = v;
      }
    }
    set({
      quizActive: true,
      quizCompleted: false,
      quizIndex: 0,
      quizScore: 0,
      quizAnswered: false,
      quizLastCorrect: null,
      quizClickedId: null,
      quizRevealTargetIds: [],
      quizMissedIndices: [],
      activeLeftTab: "quiz",
      showLandmarks: true,
      activeAnesthesiaBlockId: null,
      isolatedId: null,
      layers: nextLayers,
    });
    if (first.recommendedPreset) {
      get().applyPreset(first.recommendedPreset);
    }
  },

  exitQuiz: () =>
    set({
      quizActive: false,
      quizCompleted: false,
      quizAnswered: false,
      quizLastCorrect: null,
      quizClickedId: null,
      quizRevealTargetIds: [],
    }),

  submitQuizPick: (pickedId, kind) => {
    const state = get();
    const q = QUIZ_QUESTIONS[state.quizIndex];
    if (!q || state.quizAnswered) return;
    const isCorrect = q.targetType === kind && q.acceptedIds.includes(pickedId);
    set({
      quizAnswered: true,
      quizLastCorrect: isCorrect,
      quizClickedId: pickedId,
      quizScore: isCorrect ? state.quizScore + 1 : state.quizScore,
      quizRevealTargetIds: q.acceptedIds,
      quizMissedIndices: isCorrect
        ? state.quizMissedIndices
        : [...state.quizMissedIndices, state.quizIndex],
      selectedId: kind === "mesh" ? pickedId : null,
      selectedLandmarkId: kind === "landmark" ? pickedId : null,
    });
  },

  nextQuizQuestion: () => {
    const state = get();
    const nextIdx = state.quizIndex + 1;
    if (nextIdx >= QUIZ_QUESTIONS.length) {
      set({
        quizActive: false,
        quizCompleted: true,
        quizAnswered: false,
        quizRevealTargetIds: [],
      });
      return;
    }
    const q = QUIZ_QUESTIONS[nextIdx];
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
      xrayBoneMode: q.id === "q_ian_nerve",
    });
    if (q.recommendedPreset) {
      get().applyPreset(q.recommendedPreset);
    }
  },
}));
