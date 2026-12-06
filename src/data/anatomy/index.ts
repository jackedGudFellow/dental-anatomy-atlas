import { CRANIUM_AND_JAW_BONES } from "./bones";
import {
  DENTITION_STRUCTURES,
  TOOTH_CUTAWAY_LAYERS,
  getToothStudioFeatures,
} from "./teeth";
import { CRANIAL_NERVES } from "./nerves";
import { HEAD_AND_JAW_MUSCLES } from "./muscles";
import { HEAD_AND_NECK_VASCULATURE } from "./vasculature";
import { SALIVARY_GLANDS } from "./glands";
import { ANESTHESIA_BLOCKS, DENTAL_LANDMARK_PINS } from "./anesthesiaBlocks";
import { INFECTION_SPACES } from "./infectionSpaces";
import {
  ANGLE_CLASSIFICATIONS,
  BRACKET_STYLES,
  LIGATURE_COLORS,
  ORTHO_BIOMECHANICS,
} from "./orthodontics";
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
  getToothStudioFeatures,
  CRANIAL_NERVES,
  HEAD_AND_JAW_MUSCLES,
  HEAD_AND_NECK_VASCULATURE,
  SALIVARY_GLANDS,
  ANESTHESIA_BLOCKS,
  DENTAL_LANDMARK_PINS,
  INFECTION_SPACES,
  ANGLE_CLASSIFICATIONS,
  BRACKET_STYLES,
  LIGATURE_COLORS,
  ORTHO_BIOMECHANICS,
  QUIZ_QUESTIONS,
};

export const ALL_STRUCTURES: AnatomicalStructure[] = [
  ...CRANIUM_AND_JAW_BONES,
  ...DENTITION_STRUCTURES,
  ...CRANIAL_NERVES,
  ...HEAD_AND_JAW_MUSCLES,
  ...HEAD_AND_NECK_VASCULATURE,
  ...SALIVARY_GLANDS,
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
    label: "Permanent Dentition (32 Teeth + Gingiva)",
    shortLabel: "Teeth & Gums",
    color: "#f8fafc",
    glbPath: `${BASE_PATH}/models/dentition.glb`,
    description: "All 32 adult teeth (Universal / FDI / Palmer) + upper & lower gingiva",
  },
  {
    id: "tmj",
    label: "TMJ Disc, Capsule & Ligaments",
    shortLabel: "TMJ",
    color: "#38bdf8",
    glbPath: `${BASE_PATH}/models/tmj.glb`,
    description: "Articular disc, capsule, lateral TMJ, sphenomandibular & stylomandibular ligaments",
  },
  {
    id: "nerves",
    label: "Cranial Nerves & V2 Dental Branches",
    shortLabel: "Nerves",
    color: "#facc15",
    glbPath: `${BASE_PATH}/models/nerves.glb`,
    description: "CN V1/V2/V3, PSA/MSA/ASA, Palatine, IAN, Lingual, Auriculotemporal, CN VII, IX, X, XII",
  },
  {
    id: "muscles",
    label: "Mastication, Facial, Tongue & Pharynx",
    shortLabel: "Muscles",
    color: "#e11d48",
    glbPath: `${BASE_PATH}/models/muscles.glb`,
    description: "Masseter, temporalis, pterygoids, buccinator, suprahyoids, tongue & pharynx",
  },
  {
    id: "vasculature",
    label: "Arteries, Veins & Cavernous Sinus",
    shortLabel: "Vasculature",
    color: "#ef4444",
    glbPath: `${BASE_PATH}/models/vasculature.glb`,
    description: "Maxillary, IAN, PSA, Facial, Carotid arteries; Jugular, Ophthalmic veins & Cavernous sinus",
  },
  {
    id: "glands",
    label: "Salivary Glands & Ducts",
    shortLabel: "Salivary Glands",
    color: "#f59e0b",
    glbPath: `${BASE_PATH}/models/glands.glb`,
    description: "Parotid + Stensen's duct, Submandibular + Wharton's duct, Sublingual gland",
  },
];

export interface StudyLayerPreset {
  id: string;
  label: string;
  description: string;
  xray: boolean;
  radiograph?: boolean;
  preset: CameraPresetId;
  layers: Partial<Record<SystemLayerId, { visible: boolean; opacity: number }>>;
}

export const STUDY_LAYER_PRESETS: StudyLayerPreset[] = [
  {
    id: "skull_teeth",
    label: "Skull & Teeth",
    description: "Classic osteology + 32 permanent teeth",
    xray: false,
    preset: "anterior",
    layers: {
      cranium: { visible: true, opacity: 1 },
      face_jaws: { visible: true, opacity: 1 },
      dentition: { visible: true, opacity: 1 },
      tmj: { visible: true, opacity: 1 },
      nerves: { visible: false, opacity: 1 },
      muscles: { visible: false, opacity: 0.85 },
      vasculature: { visible: false, opacity: 1 },
      glands: { visible: false, opacity: 0.9 },
    },
  },
  {
    id: "dental_nerves_xray",
    label: "Dental Nerves X-Ray",
    description: "Fresnel ghost bone + CN V2/V3 branches",
    xray: true,
    preset: "lateral_left",
    layers: {
      cranium: { visible: true, opacity: 0.75 },
      face_jaws: { visible: true, opacity: 0.75 },
      dentition: { visible: true, opacity: 1 },
      tmj: { visible: true, opacity: 0.6 },
      nerves: { visible: true, opacity: 1 },
      muscles: { visible: false, opacity: 0.85 },
      vasculature: { visible: false, opacity: 1 },
      glands: { visible: false, opacity: 0.9 },
    },
  },
  {
    id: "vascular_glands",
    label: "Vessels & Glands",
    description: "Maxillary/Facial vessels + Parotid & Submandibular",
    xray: true,
    preset: "lateral_right",
    layers: {
      cranium: { visible: true, opacity: 0.6 },
      face_jaws: { visible: true, opacity: 0.6 },
      dentition: { visible: true, opacity: 0.9 },
      tmj: { visible: false, opacity: 0.6 },
      nerves: { visible: true, opacity: 0.85 },
      muscles: { visible: false, opacity: 0.85 },
      vasculature: { visible: true, opacity: 1 },
      glands: { visible: true, opacity: 0.88 },
    },
  },
  {
    id: "mastication_tmj",
    label: "Mastication & TMJ",
    description: "Jaw musculature + TMJ disc & ligaments",
    xray: false,
    preset: "infratemporal",
    layers: {
      cranium: { visible: true, opacity: 0.85 },
      face_jaws: { visible: true, opacity: 0.9 },
      dentition: { visible: true, opacity: 1 },
      tmj: { visible: true, opacity: 1 },
      nerves: { visible: false, opacity: 1 },
      muscles: { visible: true, opacity: 0.92 },
      vasculature: { visible: false, opacity: 1 },
      glands: { visible: false, opacity: 0.85 },
    },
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
  { id: "tmj", label: "TMJ", position: [-1.85, 0.05, 0.55], target: [-0.45, -0.02, -0.17] },
  { id: "radiograph", label: "Lat Ceph", position: [-3.85, -0.08, 0.0], target: [0, -0.12, 0.12] },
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
    if (s.vesselMeta?.kind.toLowerCase().includes(q)) return true;
    if (s.glandMeta?.duct.toLowerCase().includes(q)) return true;
    return false;
  }).slice(0, 24);
}
