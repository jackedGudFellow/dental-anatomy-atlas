export type AngleClassId = "class_i" | "class_ii_1" | "class_ii_2" | "class_iii";
export type BracketMaterialId = "metal" | "ceramic" | "gold" | "self_ligating";
export type ElasticTypeId = "none" | "class_ii" | "class_iii" | "box";
export type OrthoMovementId = "translation" | "tipping" | "torque" | "intrusion";

export interface AngleClassificationSpec {
  id: AngleClassId;
  name: string;
  shortName: string;
  molarRelation: string;
  canineRelation: string;
  overjetMm: string;
  overbiteMm: string;
  anbAngle: string;
  defaultElastic: ElasticTypeId;
  mandibleOffsetZ: number; // Three.js units (+Z = forward/prognathic, -Z = retruded)
  upperIncisorPitchRad: number; // + = retroclined, - = flared/proclined
  clinicalSummary: string;
  treatmentStrategy: string;
  inbdePearl: string;
}

export interface OrthoBiomechanicsSpec {
  id: OrthoMovementId;
  name: string;
  optimalForceGrams: string;
  mfRatio: string;
  centerOfRotation: string;
  pressureZone: string;
  tensionZone: string;
  clinicalPearl: string;
}

export const ANGLE_CLASSIFICATIONS: AngleClassificationSpec[] = [
  {
    id: "class_i",
    name: "Angle Class I (Neutrocclusion)",
    shortName: "Class I",
    molarRelation: "MB cusp of Maxillary 1st Molar occludes in MB groove of Mandibular 1st Molar",
    canineRelation: "Maxillary canine sits in embrasure between mandibular canine & 1st premolar",
    overjetMm: "2.0 mm (Ideal)",
    overbiteMm: "2.0 mm (~20–30%)",
    anbAngle: "2° (0°–4° skeletal Class I)",
    defaultElastic: "none",
    mandibleOffsetZ: 0.0,
    upperIncisorPitchRad: 0.0,
    clinicalSummary:
      "Normal anteroposterior jaw and first-molar relationship; malocclusion if present is limited to local crowding, rotations, or spacing.",
    treatmentStrategy:
      "Leveling & aligning with light superelastic NiTi archwires (0.014\" -> 0.016×0.022\"), followed by stainless steel finishing wires.",
    inbdePearl:
      "The maxillary 1st molar is Edward Angle's 'Key to Occlusion' because its position in the maxilla was considered the most stable landmark.",
  },
  {
    id: "class_ii_1",
    name: "Angle Class II, Division 1 (Distocclusion)",
    shortName: "Class II Div 1",
    molarRelation: "Mandibular 1st Molar MB groove sits DISTAL to Maxillary 1st Molar MB cusp",
    canineRelation: "Mandibular canine positioned distally (> half cusp width)",
    overjetMm: "6.5–8.0 mm (Excessive)",
    overbiteMm: "3.5–5.0 mm (Deep or Open)",
    anbAngle: "> 4° (Convex profile / retrognathic mandible)",
    defaultElastic: "class_ii",
    mandibleOffsetZ: -0.055,
    upperIncisorPitchRad: -0.14,
    clinicalSummary:
      "Mandibular retrognathia or maxillary protrusion with labially flared (proclined) maxillary incisors, large overjet, and lip incompetence.",
    treatmentStrategy:
      "Class II intermaxillary elastics (Maxillary Canine -> Mandibular 1st Molar), functional appliances (Twin Block/Herbst in growing patients), or upper 1st premolar camouflage extraction.",
    inbdePearl:
      "Class II elastics produce an anterior/extrusion force on mandibular molars and a posterior/extrusion force on maxillary incisors (steepening the occlusal plane).",
  },
  {
    id: "class_ii_2",
    name: "Angle Class II, Division 2 (Deep Bite)",
    shortName: "Class II Div 2",
    molarRelation: "Mandibular 1st Molar MB groove sits DISTAL to Maxillary 1st Molar MB cusp",
    canineRelation: "Distal mandibular canine with severe anterior vertical overlap",
    overjetMm: "1.0–2.0 mm (Minimal)",
    overbiteMm: "6.0–8.0 mm (>80% impinging deep bite)",
    anbAngle: "4°–6° (Hypodivergent / low mandibular plane angle)",
    defaultElastic: "class_ii",
    mandibleOffsetZ: -0.05,
    upperIncisorPitchRad: 0.16,
    clinicalSummary:
      "Retroclined (lingually tipped) maxillary central incisors with labially flared lateral incisors and a severe deep bite that can traumatize palatal gingiva.",
    treatmentStrategy:
      "First procline & torque maxillary central incisors (converting Div 2 -> Div 1) using utility intrusion arches, then correct Class II molar relationship.",
    inbdePearl:
      "Classic board hallmark of Class II Div 2: retroclined upper centrals, flared upper laterals, deep overbite, strong masseter/square gonial angle, and prominent chin.",
  },
  {
    id: "class_iii",
    name: "Angle Class III (Mesiocclusion / Underbite)",
    shortName: "Class III",
    molarRelation: "Mandibular 1st Molar MB groove sits MESIAL to Maxillary 1st Molar MB cusp",
    canineRelation: "Mandibular canine positioned mesial to maxillary canine",
    overjetMm: "-2.5 mm (Anterior Crossbite)",
    overbiteMm: "Edge-to-edge or reverse overlap",
    anbAngle: "< 0° (Concave profile / prognathic mandible or maxillary deficiency)",
    defaultElastic: "class_iii",
    mandibleOffsetZ: 0.055,
    upperIncisorPitchRad: -0.04,
    clinicalSummary:
      "Anterior crossbite driven by mandibular prognathism, maxillary hypoplasia (~60% of skeletal Class III cases!), or both.",
    treatmentStrategy:
      "Early protraction facemask + RME (maxillary expansion) in children; Class III elastics (Maxillary 1st Molar -> Mandibular Canine) for mild camouflage; Le Fort I / BSSO orthognathic surgery in adults.",
    inbdePearl:
      "Remember: Most skeletal Class III patients actually have a DEFICIENT maxilla (maxillary retrognathism), which is why reverse-pull headgear (facemask) is first-line before age 9–10.",
  },
];

export const ORTHO_BIOMECHANICS: OrthoBiomechanicsSpec[] = [
  {
    id: "translation",
    name: "Bodily Translation (Crown + Root Equal)",
    optimalForceGrams: "70–120 g (light continuous)",
    mfRatio: "M/F ≈ 8:1 to 10:1",
    centerOfRotation: "At infinity (pure linear shift)",
    pressureZone: "Uniform compression along ENTIRE leading PDL wall -> Direct frontal osteoclastic resorption",
    tensionZone: "Uniform stretch along ENTIRE trailing PDL wall -> Osteoblastic bone apposition",
    clinicalPearl:
      "Requires a counter-moment (couple) inside a rectangular archwire slot to counteract the tipping moment created by applying force at the bracket (coronal to CRes).",
  },
  {
    id: "tipping",
    name: "Uncontrolled Tipping",
    optimalForceGrams: "35–60 g",
    mfRatio: "M/F = 0 (single force at bracket)",
    centerOfRotation: "Slightly apical to Center of Resistance (CRes ~40% down root)",
    pressureZone: "Concentrated at cervical leading edge AND opposite apical edge (high hyalinization risk!)",
    tensionZone: "Cervical trailing edge AND leading apical edge",
    clinicalPearl:
      "Crown moves in the direction of force while the root apex moves in the OPPOSITE direction—fastest movement, requires the lowest force.",
  },
  {
    id: "torque",
    name: "Root Torque (Third-Order Bend)",
    optimalForceGrams: "50–100 g",
    mfRatio: "M/F ≥ 12:1 (high moment-to-force)",
    centerOfRotation: "At the incisal edge / bracket slot",
    pressureZone: "Apical third of PDL in direction of root movement",
    tensionZone: "Opposite apical PDL wall",
    clinicalPearl:
      "Requires a tightly fitting rectangular stainless-steel or TMA archwire (e.g., 0.019×0.025\" in a 0.022\" slot) to twist and move the root apex labiolingually.",
  },
  {
    id: "intrusion",
    name: "True Intrusion (Deep Bite Correction)",
    optimalForceGrams: "10–20 g (LIGHTEST orthodontic force!)",
    mfRatio: "Axial force directed through CRes",
    centerOfRotation: "Pure vertical apical displacement",
    pressureZone: "Concentrated strictly at the tiny apical apex area (HIGHEST root resorption risk!)",
    tensionZone: "Oblique PDL fibers stretched apically",
    clinicalPearl:
      "INBDE favorite: Intrusion demands the LIGHTEST force in orthodontics (10–20 g) because all force concentrates onto the small root apex; heavy force causes hyalinization & external apical root resorption.",
  },
];

export const BRACKET_STYLES: Array<{
  id: BracketMaterialId;
  label: string;
  color: string;
  metalness: number;
  roughness: number;
  note: string;
}> = [
  {
    id: "metal",
    label: "Stainless Steel",
    color: "#cbd5e1",
    metalness: 0.88,
    roughness: 0.2,
    note: "Twin edgewise 0.022\" slot — gold standard for low friction & torque control.",
  },
  {
    id: "ceramic",
    label: "Esthetic Ceramic",
    color: "#f1f5f9",
    metalness: 0.08,
    roughness: 0.15,
    note: "Polycrystalline/monocrystalline alumina — tooth-colored, higher slot friction.",
  },
  {
    id: "self_ligating",
    label: "Self-Ligating",
    color: "#94a3b8",
    metalness: 0.92,
    roughness: 0.16,
    note: "Built-in passive/active sliding clip eliminates elastomeric ties.",
  },
  {
    id: "gold",
    label: "Gold-Plated",
    color: "#f59e0b",
    metalness: 0.9,
    roughness: 0.22,
    note: "Nickel-free biocompatible titanium-nitride / 24k gold-plated edgewise brackets.",
  },
];

export const LIGATURE_COLORS = [
  { id: "silver", label: "Silver", hex: "#94a3b8" },
  { id: "sky", label: "Cyan", hex: "#38bdf8" },
  { id: "emerald", label: "Mint", hex: "#34d399" },
  { id: "rose", label: "Coral", hex: "#fb7185" },
  { id: "violet", label: "Violet", hex: "#a78bfa" },
];
