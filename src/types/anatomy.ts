export type SystemLayerId =
  | "cranium"
  | "face_jaws"
  | "dentition"
  | "tmj"
  | "nerves"
  | "muscles"
  | "vasculature"
  | "glands";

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
  | "muscle_tongue"
  | "muscle_pharynx"
  | "artery"
  | "vein"
  | "gland";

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
  foramina?: string[];
  articulations?: string[];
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
    dimensionsMm: {
      crownLength: number;
      rootLength: number;
      overallLength: number;
      mesiodistalCrown: number;
      mesiodistalCervix: number;
      faciolingualCrown: number;
      faciolingualCervix: number;
    };
  };
  nerveMeta?: {
    cranialNerve: string;
    modality: "Sensory" | "Motor" | "Mixed (Sensory + Motor)" | "Mixed + Parasympathetic";
    foramenExit: string;
    pathway: string;
    distribution: string;
    branches?: string[];
  };
  muscleMeta?: {
    group: "Mastication" | "Suprahyoid" | "Facial Expression" | "Extrinsic Tongue" | "Pharyngeal";
    origin: string;
    insertion: string;
    action: string;
    innervation: string;
    bloodSupply: string;
  };
  vesselMeta?: {
    kind: "Artery" | "Vein" | "Dural Venous Sinus";
    parentVessel: string;
    territory: string;
    branchesOrTributaries?: string[];
  };
  glandMeta?: {
    secretionType: string;
    duct: string;
    oralOpening: string;
    parasympatheticSupply: string;
  };
}

export interface DentalLandmarkPin {
  id: string;
  name: string;
  latinName: string;
  boneId: string;
  position: [number, number, number];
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
  injectionPoint: [number, number, number];
  needleEntry: [number, number, number]; // Intraoral syringe barrel entry direction for 3D needle trajectory
  anesthetizedToothIds: string[];
  anesthetizedSoftTissue: string;
  needleGauge: string;
  depthMm: string;
  clinicalPearl: string;
  dangerZone?: {
    label: string;
    position: [number, number, number];
    radius: number;
    complication: string;
  };
}

export interface InfectionSpace {
  id: string;
  name: string;
  shortName: string;
  severity: "Moderate" | "High" | "Airway Emergency";
  offendingToothIds: string[];
  offendingTeethLabel: string;
  muscleBarrier: string;
  center: [number, number, number];
  radii: [number, number, number];
  spreadPath: Array<[number, number, number]>;
  clinicalPresentation: string;
  spreadRisk: string;
  clinicalPearl: string;
}

export interface ToothStudioFeature {
  id: string;
  label: string;
  offset: [number, number, number]; // Relative to tooth center
  description: string;
}

export type QuizCategory =
  | "All"
  | "Osteology"
  | "Dentition"
  | "Innervation"
  | "Musculature"
  | "Anesthesia"
  | "Vascular & Glands";

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint: string;
  targetType: "mesh" | "landmark";
  acceptedIds: string[];
  explanation: string;
  category: Exclude<QuizCategory, "All">;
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
  | "tmj"
  | "radiograph";

export type StudyModeId =
  | "explore"
  | "xray"
  | "radiograph"
  | "anesthesia"
  | "infections"
  | "ortho"
  | "quiz";
