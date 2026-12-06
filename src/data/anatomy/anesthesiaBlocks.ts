import type { AnesthesiaBlock, DentalLandmarkPin } from "@/types/anatomy";

/**
 * Exact Three.js world-space coordinates derived from Z-Anatomy (origin=[0, -0.025, 1.575], scale=10x).
 * Axis convention: +X = Patient Left, -X = Patient Right, +Y = Superior, +Z = Anterior.
 */
export const DENTAL_LANDMARK_PINS: DentalLandmarkPin[] = [
  {
    id: "pin_mandibular_foramen",
    name: "Mandibular Foramen & Lingula",
    latinName: "Foramen mandibulae et lingula mandibulae",
    boneId: "mandible",
    position: [0.3587, -0.2902, -0.0528],
    transmits: "Inferior alveolar nerve (CN V3), inferior alveolar artery & vein",
    clinicalRelevance:
      "Primary bony landmark for the Inferior Alveolar Nerve Block (IANB). The lingula overhangs the anteromedial border and anchors the sphenomandibular ligament.",
    category: "foramen",
  },
  {
    id: "pin_mental_foramen",
    name: "Mental Foramen",
    latinName: "Foramen mentale",
    boneId: "mandible",
    position: [-0.1973, -0.6545, 0.4494],
    transmits: "Mental nerve (terminal branch of IAN) and mental vessels",
    clinicalRelevance:
      "Typically located apical to the mandibular 2nd premolar. Critical target for Mental/Incisive Nerve Blocks and surgical flap protection.",
    category: "foramen",
  },
  {
    id: "pin_mylohyoid_line",
    name: "Mylohyoid Line (Internal Oblique Ridge)",
    latinName: "Linea mylohyoidea",
    boneId: "mandible",
    position: [0.1776, -0.4691, 0.0656],
    transmits: "Attachment of mylohyoid muscle separating sublingual and submandibular spaces",
    clinicalRelevance:
      "Mandibular 2nd & 3rd molar roots extend inferior to this line, allowing odontogenic infections to spread directly into the submandibular space.",
    category: "landmark",
  },
  {
    id: "pin_infraorbital_foramen",
    name: "Infraorbital Foramen",
    latinName: "Foramen infraorbitale",
    boneId: "maxilla_r",
    position: [-0.28, -0.05, 0.62],
    transmits: "Infraorbital nerve (CN V2), infraorbital artery & vein",
    clinicalRelevance:
      "Located 8–10 mm inferior to the infraorbital rim in line with the pupil. Target for the Infraorbital / ASA Nerve Block.",
    category: "foramen",
  },
  {
    id: "pin_incisive_foramen",
    name: "Incisive (Nasopalatine) Foramen",
    latinName: "Foramen incisivum",
    boneId: "maxilla_l",
    position: [0.0, -0.34, 0.62],
    transmits: "Nasopalatine nerves (CN V2) and terminal sphenopalatine vessels",
    clinicalRelevance:
      "Located in the midline hard palate directly beneath the incisive papilla behind the maxillary central incisors. Target for the Nasopalatine Block.",
    category: "foramen",
  },
  {
    id: "pin_greater_palatine_foramen",
    name: "Greater Palatine Foramen",
    latinName: "Foramen palatinum majus",
    boneId: "palatine_bone_r",
    position: [-0.15, -0.29, 0.22],
    transmits: "Greater palatine nerve (CN V2) and greater palatine vessels",
    clinicalRelevance:
      "Located ~1 cm palatal to the maxillary 2nd/3rd molar junction. Target for Greater Palatine Nerve Block anesthetizing posterior palatal mucosa.",
    category: "foramen",
  },
  {
    id: "pin_psa_foramina",
    name: "Posterior Superior Alveolar (PSA) Foramina",
    latinName: "Foramina alveolaria maxillae",
    boneId: "maxilla_r",
    position: [-0.34, -0.22, 0.22],
    transmits: "Posterior superior alveolar nerves (CN V2) and PSA vessels",
    clinicalRelevance:
      "Located on the infratemporal surface of the maxilla superior to the maxillary tuberosity. Target for the PSA Nerve Block.",
    category: "foramen",
  },
  {
    id: "pin_foramen_rotundum",
    name: "Foramen Rotundum",
    latinName: "Foramen rotundum",
    boneId: "sphenoid_bone",
    position: [-0.1535, 0.164, 0.189],
    transmits: "Maxillary Nerve (CN V2)",
    clinicalRelevance:
      "Connects the middle cranial fossa to the pterygopalatine fossa—the exclusive exit portal for sensory innervation of all maxillary teeth.",
    category: "foramen",
  },
  {
    id: "pin_foramen_ovale",
    name: "Foramen Ovale",
    latinName: "Foramen ovale",
    boneId: "sphenoid_bone",
    position: [0.2402, 0.0942, -0.1275],
    transmits: "Mandibular Nerve (CN V3), accessory meningeal artery, lesser petrosal nerve",
    clinicalRelevance:
      "Connects the middle cranial fossa to the infratemporal fossa—transmits ALL motor fibers to the muscles of mastication and sensory fibers to mandibular teeth.",
    category: "foramen",
  },
  {
    id: "pin_foramen_spinosum",
    name: "Foramen Spinosum",
    latinName: "Foramen spinosum",
    boneId: "sphenoid_bone",
    position: [0.3019, 0.0663, -0.1816],
    transmits: "Middle meningeal artery & vein, meningeal branch of CN V3",
    clinicalRelevance:
      "Lies immediately posterolateral to foramen ovale; the auriculotemporal nerve splits around the middle meningeal artery just inferior to this foramen.",
    category: "foramen",
  },
  {
    id: "pin_hypoglossal_canal",
    name: "Hypoglossal Canal",
    latinName: "Canalis nervi hypoglossi",
    boneId: "occipital_bone",
    position: [-0.2189, -0.1142, -0.3439],
    transmits: "Hypoglossal Nerve (CN XII)",
    clinicalRelevance:
      "Transmits pure somatic motor innervation to all intrinsic and extrinsic tongue muscles except palatoglossus.",
    category: "foramen",
  },
  {
    id: "pin_supraorbital_notch",
    name: "Supraorbital Notch / Foramen",
    latinName: "Incisura supraorbitalis",
    boneId: "frontal_bone",
    position: [0.2819, 0.4052, 0.6265],
    transmits: "Supraorbital nerve (CN V1) and vessels",
    clinicalRelevance:
      "Lies in the same vertical sagittal plane (mid-pupillary line) as the infraorbital foramen (V2) and mental foramen (V3).",
    category: "foramen",
  },
  {
    id: "pin_tmj_condyle",
    name: "Temporomandibular Joint (TMJ)",
    latinName: "Articulatio temporomandibularis",
    boneId: "temporal_bone_r",
    position: [-0.4476, -0.0015, -0.1704],
    transmits: "Ginglymoarthrodial articulation (hinge + translation) with fibrocartilaginous disc",
    clinicalRelevance:
      "Innervated by auriculotemporal and masseteric branches of CN V3; primary site of TMD clicking, crepitus, and myofascial pain.",
    category: "tmj",
  },
];

export const ANESTHESIA_BLOCKS: AnesthesiaBlock[] = [
  {
    id: "ianb",
    name: "Inferior Alveolar Nerve Block (IANB)",
    shortName: "IANB",
    arch: "mandibular",
    targetNerveIds: ["inferior_alveolar_nerve_l", "lingual_nerve_l"],
    targetNerveLabel: "Inferior Alveolar Nerve (IAN) & Lingual Nerve (CN V3)",
    bonyLandmark: "Coronoid notch, pterygomandibular raphe, and lingula on medial mandibular ramus",
    injectionPoint: [0.3587, -0.2902, -0.0528],
    anesthetizedToothIds: [
      "tooth_31",
      "tooth_32",
      "tooth_33",
      "tooth_34",
      "tooth_35",
      "tooth_36",
      "tooth_37",
      "tooth_38",
    ],
    anesthetizedSoftTissue:
      "Ipsilateral lower lip & chin (mental nerve), anterior 2/3 of tongue, floor of mouth, ALL lingual gingiva, and buccal gingiva anterior to the 1st molar (NOT molar buccal gingiva).",
    needleGauge: "25 or 27 gauge long",
    depthMm: "20–25 mm (until bony contact on medial ramus)",
    clinicalPearl:
      "Highest positive aspiration rate (~10–15%). If bone is NOT contacted, do NOT inject—you may be inside the parotid gland risking transient CN VII facial paralysis.",
  },
  {
    id: "gow_gates",
    name: "Gow-Gates Mandibular Nerve Block",
    shortName: "Gow-Gates",
    arch: "mandibular",
    targetNerveIds: [
      "mandibular_post_div_l",
      "inferior_alveolar_nerve_l",
      "lingual_nerve_l",
      "mylohyoid_nerve_l",
      "buccal_nerve_l",
    ],
    targetNerveLabel: "Main V3 Trunk (IAN, Lingual, Mylohyoid, Auriculotemporal, ± Buccal)",
    bonyLandmark: "Lateral aspect of the neck of the mandibular condyle (below lateral pterygoid insertion)",
    injectionPoint: [0.44, -0.08, -0.16],
    anesthetizedToothIds: [
      "tooth_31",
      "tooth_32",
      "tooth_33",
      "tooth_34",
      "tooth_35",
      "tooth_36",
      "tooth_37",
      "tooth_38",
    ],
    anesthetizedSoftTissue:
      "Entire ipsilateral mandibular quadrant including lingual & buccal gingiva (~75%), anterior 2/3 tongue, floor of mouth, lower lip, and temporal skin.",
    needleGauge: "25 gauge long",
    depthMm: "25 mm (mouth MUST remain wide open to bring condyle forward)",
    clinicalPearl:
      "Ideal rescue technique when a conventional IANB fails due to bifid mandibular canal or accessory mylohyoid nerve innervation. Much lower aspiration rate (~2%) than IANB.",
  },
  {
    id: "vazirani_akinosi",
    name: "Vazirani-Akinosi Closed-Mouth Block",
    shortName: "Akinosi",
    arch: "mandibular",
    targetNerveIds: ["inferior_alveolar_nerve_l", "lingual_nerve_l", "mylohyoid_nerve_l"],
    targetNerveLabel: "Inferior Alveolar, Lingual & Mylohyoid Nerves (CN V3)",
    bonyLandmark: "Medial ramus parallel to maxillary occlusal plane at mucogingival junction of maxillary 2nd/3rd molar",
    injectionPoint: [0.4, -0.26, 0.02],
    anesthetizedToothIds: [
      "tooth_31",
      "tooth_32",
      "tooth_33",
      "tooth_34",
      "tooth_35",
      "tooth_36",
      "tooth_37",
      "tooth_38",
    ],
    anesthetizedSoftTissue:
      "Same distribution as IANB (ipsilateral mandibular teeth, lingual mucosa, anterior 2/3 tongue, lower lip/chin).",
    needleGauge: "25 gauge long",
    depthMm: "25 mm (no bony contact — hub aligns with mesial of maxillary 2nd molar)",
    clinicalPearl:
      "Primary indication: severe trismus (limited mouth opening) or infection preventing conventional IANB or Gow-Gates access.",
  },
  {
    id: "mental_incisive",
    name: "Mental / Incisive Nerve Block",
    shortName: "Mental / Incisive",
    arch: "mandibular",
    targetNerveIds: ["mental_nerve_r", "inferior_alveolar_nerve_r"],
    targetNerveLabel: "Mental & Incisive Terminal Branches of IAN (CN V3)",
    bonyLandmark: "Mental foramen (typically apical to mandibular 2nd premolar)",
    injectionPoint: [-0.1973, -0.6545, 0.4494],
    anesthetizedToothIds: ["tooth_41", "tooth_42", "tooth_43", "tooth_44", "tooth_45"],
    anesthetizedSoftTissue:
      "Lower lip, chin skin, and facial/buccal gingiva anterior to the mental foramen (2nd premolar to midline). Lingual gingiva is NOT anesthetized.",
    needleGauge: "25 or 27 gauge short",
    depthMm: "5–6 mm (plus 2 min gentle finger pressure over foramen for incisive pulpal anesthesia)",
    clinicalPearl:
      "Remember the distinction: Mental Block = soft tissue only; Incisive Block (same site + digital pressure) = pulpal anesthesia of premolars, canine, and incisors.",
  },
  {
    id: "psa",
    name: "Posterior Superior Alveolar (PSA) Block",
    shortName: "PSA",
    arch: "maxillary",
    targetNerveIds: ["maxillary_nerve_r"],
    targetNerveLabel: "Posterior Superior Alveolar (PSA) Nerve (CN V2)",
    bonyLandmark: "Posterior maxillary tuberosity & PSA foramina (45° up, 45° back, 45° inward)",
    injectionPoint: [-0.34, -0.22, 0.22],
    anesthetizedToothIds: ["tooth_16", "tooth_17", "tooth_18"],
    anesthetizedSoftTissue:
      "Buccal periodontium and gingiva overlying maxillary molars (palatal mucosa is NOT numbed).",
    needleGauge: "27 gauge short",
    depthMm: "16 mm (never over-insert to avoid pterygoid venous plexus hematoma!)",
    clinicalPearl:
      "High-yield exam pearl: Anesthetizes 3rd, 2nd, and 1st maxillary molars EXCEPT the mesiobuccal root of the 1st molar in ~28% of patients (supplied by MSA).",
  },
  {
    id: "msa",
    name: "Middle Superior Alveolar (MSA) Block",
    shortName: "MSA",
    arch: "maxillary",
    targetNerveIds: ["maxillary_nerve_r"],
    targetNerveLabel: "Middle Superior Alveolar (MSA) Nerve (CN V2)",
    bonyLandmark: "Height of mucobuccal fold directly above the maxillary 2nd premolar apex",
    injectionPoint: [-0.32, -0.26, 0.44],
    anesthetizedToothIds: ["tooth_14", "tooth_15", "tooth_16"],
    anesthetizedSoftTissue:
      "Buccal periodontium and gingiva overlying maxillary 1st & 2nd premolars (and MB root of 1st molar).",
    needleGauge: "27 gauge short",
    depthMm: "5 mm (supraperiosteal infiltration at premolar apex)",
    clinicalPearl:
      "The MSA nerve is anatomically absent in ~30–50% of patients; when absent, maxillary premolars are innervated by the ASA and PSA nerves.",
  },
  {
    id: "asa",
    name: "Anterior Superior Alveolar (Infraorbital) Block",
    shortName: "ASA / Infraorbital",
    arch: "maxillary",
    targetNerveIds: ["maxillary_nerve_r"],
    targetNerveLabel: "Anterior Superior Alveolar (ASA) & Infraorbital Nerves (CN V2)",
    bonyLandmark: "Infraorbital foramen (8–10 mm below infraorbital rim, aligned with 1st premolar & pupil)",
    injectionPoint: [-0.28, -0.05, 0.62],
    anesthetizedToothIds: ["tooth_11", "tooth_12", "tooth_13", "tooth_14", "tooth_15"],
    anesthetizedSoftTissue:
      "Lower eyelid, lateral nose, upper lip, and labial/buccal gingiva from central incisor through premolars.",
    needleGauge: "25 or 27 gauge long",
    depthMm: "16 mm (palpate infraorbital rim externally with free hand)",
    clinicalPearl:
      "Anesthetizes both ASA and MSA nerves simultaneously when solution enters the infraorbital canal.",
  },
  {
    id: "greater_palatine",
    name: "Greater Palatine Nerve Block",
    shortName: "Greater Palatine",
    arch: "maxillary",
    targetNerveIds: ["maxillary_nerve_r"],
    targetNerveLabel: "Greater Palatine Nerve (CN V2)",
    bonyLandmark: "Greater palatine foramen (~1 cm medial to junction of maxillary 2nd & 3rd molars)",
    injectionPoint: [-0.15, -0.29, 0.22],
    anesthetizedToothIds: ["tooth_14", "tooth_15", "tooth_16", "tooth_17", "tooth_18"],
    anesthetizedSoftTissue:
      "Posterior hard palate mucosa and palatal gingiva from the 3rd molar anteriorly to the 1st premolar (soft tissue ONLY — no pulpal anesthesia).",
    needleGauge: "27 gauge short",
    depthMm: "4–6 mm (until palatal bone contacted; apply pressure anesthesia first)",
    clinicalPearl:
      "Essential complement to PSA/MSA blocks for posterior maxillary extractions or palatal periodontal surgery.",
  },
  {
    id: "nasopalatine",
    name: "Nasopalatine Nerve Block",
    shortName: "Nasopalatine",
    arch: "maxillary",
    targetNerveIds: ["maxillary_nerve_l", "maxillary_nerve_r"],
    targetNerveLabel: "Bilateral Nasopalatine Nerves (CN V2)",
    bonyLandmark: "Incisive foramen directly beneath the incisive papilla (midline behind central incisors)",
    injectionPoint: [0.0, -0.34, 0.62],
    anesthetizedToothIds: ["tooth_11", "tooth_12", "tooth_13", "tooth_21", "tooth_22", "tooth_23"],
    anesthetizedSoftTissue:
      "Anterior hard palate mucosa and palatal gingiva bilaterally from canine to canine (soft tissue ONLY).",
    needleGauge: "27 gauge short",
    depthMm: "4–5 mm (insert at lateral edge of incisive papilla, never straight into its center)",
    clinicalPearl:
      "Notoriously tender due to tightly bound mucoperiosteum—pre-anesthetize via labial infiltration through the interdental papilla before palatal deposition.",
  },
];
