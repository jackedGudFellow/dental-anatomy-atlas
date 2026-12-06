import { CRANIUM_AND_JAW_BONES } from "./bones";
import { DENTITION_STRUCTURES, TOOTH_CUTAWAY_LAYERS } from "./teeth";
import { CRANIAL_NERVES } from "./nerves";
import { HEAD_AND_JAW_MUSCLES } from "./muscles";
import { ANESTHESIA_BLOCKS, DENTAL_LANDMARK_PINS } from "./anesthesiaBlocks";
import { QUIZ_QUESTIONS } from "./quiz";
import type {
  AnatomicalStructure,
  CameraPresetId,
  SystemLayerId,
  ToothNumberingSystem,
} from "@/types/anatomy";

export {
  CRANIUM_AND_JAW_BONES,
  DENTITION_STRUCTURES,
  TOOTH_CUTAWAY_LAYERS,
  CRANIAL_NERVES,
  HEAD_AND_JAW_MUSCLES,
  ANESTHESIA_BLOCKS,
  DENTAL_LANDMARK_PINS,
  QUIZ_QUESTIONS,
};

export const ALL_STRUCTURES: AnatomicalStructure[] = [
  ...CRANIUM_AND_JAW_BONES,
  ...DENTITION_STRUCTURES,
  ...CRANIAL_NERVES,
  ...HEAD_AND_JAW_MUSCLES,
];

export const STRUCTURE_BY_ID: Record<string, AnatomicalStructure> = Object.fromEntries(
  ALL_STRUCTURES.map((s) => [s.id, s])
);

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const SYSTEM_LAYERS: Array<{
  id: SystemLayerId;
  label: string;
  shortLabel: string;
  color: string;
  glbPath: string;
  description: string;
}> = [
  {
    id: "cranium",
    label: "Neurocranium (8 Bones + Sinuses)",
    shortLabel: "Cranium",
    color: "#e6dcc8",
    glbPath: `${BASE_PATH}/models/cranium.glb`,
    description: "Frontal, sphenoid, ethmoid, occipital, parietal (×2), temporal (×2), sinuses",
  },
  {
    id: "face_jaws",
    label: "Viscerocranium & Jaws (14 Bones)",
    shortLabel: "Face & Jaws",
    color: "#dfd2b7",
    glbPath: `${BASE_PATH}/models/face_jaws.glb`,
    description: "Mandible, maxillae, zygomatics, palatines, nasals, lacrimals, vomer, conchae",
  },
  {
    id: "dentition",
    label: "Permanent Dentition (32 Teeth)",
    shortLabel: "Teeth",
    color: "#f8fafc",
    glbPath: `${BASE_PATH}/models/dentition.glb`,
    description: "All 32 adult teeth (Universal / FDI / Palmer) + periodontal gingiva",
  },
  {
    id: "tmj",
    label: "TMJ Disc, Capsule & Ligaments",
    shortLabel: "TMJ",
    color: "#38bdf8",
    glbPath: `${BASE_PATH}/models/tmj.glb`,
    description: "Articular disc, joint capsule, lateral TMJ, sphenomandibular & stylomandibular ligaments",
  },
  {
    id: "nerves",
    label: "Cranial Nerves (CN V, VII, IX, X, XII)",
    shortLabel: "Nerves",
    color: "#facc15",
    glbPath: `${BASE_PATH}/models/nerves.glb`,
    description: "Trigeminal V1/V2/V3, IAN, Lingual, Mental, Buccal, Chorda Tympani, Facial VII & more",
  },
  {
    id: "muscles",
    label: "Mastication, Facial & Tongue Muscles",
    shortLabel: "Muscles",
    color: "#e11d48",
    glbPath: `${BASE_PATH}/models/muscles.glb`,
    description: "Masseter, temporalis, pterygoids, suprahyoids, facial expression & tongue muscles",
  },
];

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  { id: "anterior", label: "Anterior", position: [0, 0.05, 3.6], target: [0, -0.05, 0] },
  { id: "lateral_right", label: "Lateral R", position: [-3.6, 0.05, 0.3], target: [0, -0.05, 0] },
  { id: "lateral_left", label: "Lateral L", position: [3.6, 0.05, 0.3], target: [0, -0.05, 0] },
  { id: "posterior", label: "Posterior", position: [0, 0.15, -3.6], target: [0, 0, 0] },
  { id: "superior", label: "Superior", position: [0, 3.8, 0.2], target: [0, 0, 0] },
  { id: "inferior", label: "Cranial Base", position: [0, -3.5, 0.4], target: [0, -0.05, -0.05] },
  { id: "intraoral", label: "Intraoral", position: [0, -0.45, 2.0], target: [0, -0.42, 0.35] },
  { id: "infratemporal", label: "Infratemporal", position: [2.1, -0.35, 1.3], target: [0.3, -0.25, 0.05] },
  { id: "tmj", label: "TMJ Close-Up", position: [-1.85, 0.05, 0.55], target: [-0.55, -0.02, -0.15] },
];

export function formatToothCode(
  structure: AnatomicalStructure,
  system: ToothNumberingSystem
): string | null {
  if (!structure.toothMeta) return null;
  if (system === "FDI") return `FDI ${structure.toothMeta.fdi}`;
  if (system === "UNIVERSAL") return `#${structure.toothMeta.universal}`;
  return `Palmer ${structure.toothMeta.palmer}`;
}

export function searchAnatomy(query: string): AnatomicalStructure[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ALL_STRUCTURES.filter((s) => {
    if (s.name.toLowerCase().includes(q)) return true;
    if (s.latinName.toLowerCase().includes(q)) return true;
    if (s.id.toLowerCase().includes(q)) return true;
    if (s.toothMeta) {
      if (String(s.toothMeta.fdi) === q || `fdi ${s.toothMeta.fdi}` === q) return true;
      if (String(s.toothMeta.universal) === q || `#${s.toothMeta.universal}` === q) return true;
    }
    if (s.nerveMeta?.cranialNerve.toLowerCase().includes(q)) return true;
    if (s.muscleMeta?.group.toLowerCase().includes(q)) return true;
    return false;
  }).slice(0, 20);
}
