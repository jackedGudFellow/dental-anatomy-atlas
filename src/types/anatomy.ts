export type SystemLayerId =
  | "cranium"
  | "face_jaws"
  | "dentition"
  | "tmj"
  | "nerves"
  | "muscles";

export type ToothNumberingSystem = "FDI" | "UNIVERSAL" | "PALMER";

export type StructureCategory =
  | "neurocranium"
  | "viscerocranium"
  | "sinus"
  | "tooth"
  | "gingiva"
  | "tmj"
  | "nerve"
  | "muscle_mastication"
  | "muscle_suprahyoid"
  | "muscle_facial"
  | "muscle_tongue";

export interface AnatomicalStructure {
  id: string; // Matches exact GLB mesh node ID
  name: string;
  latinName: string;
  ta2Id: string;
  fmaId: string;
  module: SystemLayerId;
  category: StructureCategory;
  side: "left" | "right" | "midline";
  summary: string;
  clinicalPearl: string;
  // Optional bone/foramina metadata
  foramina?: string[];
  articulations?: string[];
  // Optional tooth metadata
  toothMeta?: {
    fdi: number;
    universal: number;
    palmer: string;
    arch: "maxillary" | "mandibular";
    quadrant: "UR" | "UL" | "LL" | "LR";
    toothClass: "incisor" | "canine" | "premolar" | "molar";
    roots: number;
    rootDescription: string;
    canals: string;
    eruptionYears: string;
    innervation: string;
    bloodSupply: string;
    isMandibular: boolean;
  };
  // Optional nerve metadata
  nerveMeta?: {
    cranialNerve: string;
    modality: "Sensory" | "Motor" | "Mixed (Sensory + Motor)" | "Mixed + Parasympathetic";
    foramenExit: string;
    pathway: string;
    distribution: string;
    branches?: string[];
  };
  // Optional muscle metadata
  muscleMeta?: {
    group: "Mastication" | "Suprahyoid" | "Facial Expression" | "Extrinsic Tongue";
    origin: string;
    insertion: string;
    action: string;
    innervation: string;
    bloodSupply: string;
  };
}

export interface DentalLandmarkPin {
  id: string;
  name: string;
  latinName: string;
  boneId: string;
  position: [number, number, number]; // Three.js coordinates
  transmits: string;
  clinicalRelevance: string;
  category: "foramen" | "landmark" | "fossa" | "tmj";
}

export interface AnesthesiaBlock {
  id: string;
  name: string;
  shortName: string;
  arch: "maxillary" | "mandibular";
  targetNerveIds: string[];
  targetNerveLabel: string;
  bonyLandmark: string;
  injectionPoint: [number, number, number]; // Three.js coordinates (patient's right/left side)
  anesthetizedToothIds: string[];
  anesthetizedSoftTissue: string;
  needleGauge: string;
  depthMm: string;
  clinicalPearl: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint: string;
  targetType: "mesh" | "landmark";
  acceptedIds: string[]; // Accepts either left/right or specific tooth ID
  explanation: string;
  category: "Osteology" | "Dentition" | "Innervation" | "Musculature" | "Anesthesia";
  recommendedPreset?: CameraPresetId;
  recommendedLayers?: Partial<Record<SystemLayerId, { visible: boolean; opacity: number }>>;
}

export type CameraPresetId =
  | "anterior"
  | "lateral_right"
  | "lateral_left"
  | "posterior"
  | "superior"
  | "inferior"
  | "intraoral"
  | "infratemporal"
  | "tmj";
