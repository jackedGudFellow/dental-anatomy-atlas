import type { InfectionSpace } from "@/types/anatomy";

export const INFECTION_SPACES: InfectionSpace[] = [
  {
    id: "canine_space",
    name: "Canine (Infraorbital) Fascial Space",
    shortName: "Canine Space",
    severity: "High",
    offendingToothIds: ["tooth_13", "tooth_12", "tooth_14"],
    offendingTeethLabel: "Maxillary Canine (most common), Lateral Incisor, 1st Premolar",
    muscleBarrier: "Root apex perforates ABOVE levator anguli oris and BELOW levator labii superioris",
    center: [-0.24, -0.13, 0.62],
    radii: [0.14, 0.14, 0.11],
    spreadPath: [
      [-0.18, -0.29, 0.56],
      [-0.24, -0.14, 0.63],
      [-0.20, 0.05, 0.52],
      [-0.12, 0.14, 0.18],
    ],
    clinicalPresentation:
      "Obliteration of the nasolabial fold, tense upper lip swelling, and periorbital edema closing the eye.",
    spreadRisk:
      "DANGER TRIANGLE: Can spread retrograde via the valveless angular & superior ophthalmic veins straight into the Cavernous Sinus (cavernous sinus thrombosis!).",
    clinicalPearl:
      "Because the maxillary canine has the longest root in the dentition, its apex routinely sits superior to the attachment of levator anguli oris.",
  },
  {
    id: "buccal_space",
    name: "Buccal Fascial Space",
    shortName: "Buccal Space",
    severity: "Moderate",
    offendingToothIds: ["tooth_16", "tooth_17", "tooth_46", "tooth_47"],
    offendingTeethLabel: "Maxillary & Mandibular Molars / Premolars (buccal cortical perforation)",
    muscleBarrier: "Perforates SUPERIOR to buccinator origin (maxilla) or INFERIOR to buccinator insertion (mandible)",
    center: [-0.42, -0.37, 0.34],
    radii: [0.13, 0.21, 0.2],
    spreadPath: [
      [-0.25, -0.32, 0.33],
      [-0.41, -0.36, 0.34],
      [-0.46, -0.28, 0.14],
    ],
    clinicalPresentation:
      "Pronounced dome-shaped unilateral cheek swelling extending from the zygomatic arch down to the inferior border of the mandible without severe trismus.",
    spreadRisk:
      "Communicates posteriorly with the pterygomandibular and masseteric spaces (via buccal fat pad).",
    clinicalPearl:
      "Classic board distinction: If a molar abscess breaks through bone INSIDE the buccinator attachment, it forms a harmless intraoral vestibular abscess; OUTSIDE the buccinator attachment, it enters the Buccal Space!",
  },
  {
    id: "sublingual_space",
    name: "Sublingual Fascial Space",
    shortName: "Sublingual Space",
    severity: "High",
    offendingToothIds: ["tooth_31", "tooth_32", "tooth_33", "tooth_34", "tooth_35", "tooth_36"],
    offendingTeethLabel: "Mandibular Incisors, Canines, Premolars & 1st Molar (lingual perforation ABOVE mylohyoid)",
    muscleBarrier: "Bounded INFERIORLY by the Mylohyoid muscle and SUPERIORLY by oral floor mucosa",
    center: [0.12, -0.58, 0.38],
    radii: [0.17, 0.1, 0.19],
    spreadPath: [
      [0.2, -0.53, 0.38],
      [0.11, -0.58, 0.36],
      [0.0, -0.58, 0.36],
    ],
    clinicalPresentation:
      "Firm, painful elevation of the floor of the mouth and tongue displacement superiorly/posteriorly with minimal external neck swelling.",
    spreadRisk:
      "No midline septum separates left & right sublingual spaces, and it communicates freely around the posterior border of mylohyoid with the Submandibular Space.",
    clinicalPearl:
      "Mandibular anterior and premolar root apices sit SUPERIOR to the mylohyoid line, draining directly into the sublingual space.",
  },
  {
    id: "submandibular_space",
    name: "Submandibular Fascial Space",
    shortName: "Submandibular Space",
    severity: "High",
    offendingToothIds: ["tooth_37", "tooth_38", "tooth_47", "tooth_48"],
    offendingTeethLabel: "Mandibular 2nd & 3rd Molars (lingual perforation BELOW mylohyoid line)",
    muscleBarrier: "Located INFERIOR to the Mylohyoid muscle and medial to the mandibular body",
    center: [0.27, -0.74, 0.14],
    radii: [0.18, 0.13, 0.21],
    spreadPath: [
      [0.27, -0.49, 0.18],
      [0.27, -0.73, 0.15],
      [0.24, -0.66, -0.06],
    ],
    clinicalPresentation:
      "Tender brawny swelling directly beneath the inferior border and angle of the mandible with dysphagia.",
    spreadRisk:
      "Communicates posteriorly with the lateral pharyngeal space and anteriorly/medially across midline into Ludwig's Angina.",
    clinicalPearl:
      "High-yield INBDE rule: Apices of mandibular 2nd & 3rd molars lie INFERIOR to the mylohyoid line -> lingual cortical perforation goes straight into the Submandibular Space!",
  },
  {
    id: "pterygomandibular_space",
    name: "Pterygomandibular & Masticator Space",
    shortName: "Pterygomandibular",
    severity: "High",
    offendingToothIds: ["tooth_38", "tooth_37"],
    offendingTeethLabel: "Mandibular 3rd Molar (pericoronitis) or contaminated IANB injection",
    muscleBarrier: "Bounded laterally by mandibular ramus and medially by Medial Pterygoid muscle",
    center: [0.36, -0.34, -0.02],
    radii: [0.11, 0.18, 0.15],
    spreadPath: [
      [0.29, -0.43, 0.1],
      [0.36, -0.33, -0.02],
      [0.24, -0.38, -0.14],
    ],
    clinicalPresentation:
      "SEVERE TRISMUS (inability to open mouth due to medial pterygoid spasm) with minimal external facial swelling and anterior tonsillar pillar bulging.",
    spreadRisk:
      "Direct medial spread into the Lateral Pharyngeal (Parapharyngeal) Space -> carotid sheath & airway compromise.",
    clinicalPearl:
      "Severe trismus + pain on swallowing with almost NO visible cheek swelling is the classic triad of a pterygomandibular space infection.",
  },
  {
    id: "ludwigs_angina",
    name: "Ludwig's Angina (Bilateral Submandibular + Sublingual + Submental)",
    shortName: "Ludwig's Angina",
    severity: "Airway Emergency",
    offendingToothIds: ["tooth_37", "tooth_38", "tooth_47", "tooth_48"],
    offendingTeethLabel: "Bilateral spread from Mandibular 2nd or 3rd Molar abscess (>70% of cases)",
    muscleBarrier: "Spans BOTH above and below the Mylohyoid diaphragm across all 5 floor-of-mouth spaces",
    center: [0.0, -0.69, 0.28],
    radii: [0.38, 0.16, 0.27],
    spreadPath: [
      [0.27, -0.49, 0.18],
      [0.22, -0.72, 0.22],
      [0.0, -0.71, 0.34],
      [-0.22, -0.72, 0.22],
    ],
    clinicalPresentation:
      "Woody, brawny bilateral 'bull-neck' induration, elevated & protruding tongue ('double tongue'), drooling, stridor, and rapid airway obstruction.",
    spreadRisk:
      "LIFE-THREATENING AIRWAY EMERGENCY — descends via parapharyngeal & retropharyngeal ('danger') spaces into the mediastinum!",
    clinicalPearl:
      "Immediate management priority is ALWAYS securing the airway (awake fiberoptic intubation / tracheostomy), NOT incision & drainage first!",
  },
];
