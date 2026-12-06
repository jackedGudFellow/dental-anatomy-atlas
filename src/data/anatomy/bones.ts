import type { AnatomicalStructure } from "@/types/anatomy";

const paired = (
  baseId: string,
  baseName: string,
  latinName: string,
  ta2Id: string,
  fmaId: string,
  module: "cranium" | "face_jaws" | "tmj",
  category: "neurocranium" | "viscerocranium" | "tmj",
  summary: string,
  clinicalPearl: string,
  foramina?: string[],
  articulations?: string[]
): AnatomicalStructure[] => [
  {
    id: `${baseId}_l`,
    name: `Left ${baseName}`,
    latinName: `${latinName} (sinister)`,
    ta2Id,
    fmaId,
    module,
    category,
    side: "left",
    summary,
    clinicalPearl,
    foramina,
    articulations,
  },
  {
    id: `${baseId}_r`,
    name: `Right ${baseName}`,
    latinName: `${latinName} (dexter)`,
    ta2Id,
    fmaId,
    module,
    category,
    side: "right",
    summary,
    clinicalPearl,
    foramina,
    articulations,
  },
];

export const CRANIUM_AND_JAW_BONES: AnatomicalStructure[] = [
  // === NEUROCRANIUM (8 BONES) ===
  {
    id: "frontal_bone",
    name: "Frontal Bone",
    latinName: "Os frontale",
    ta2Id: "TA2:525",
    fmaId: "FMA:52734",
    module: "cranium",
    category: "neurocranium",
    side: "midline",
    summary:
      "Unpaired cranial bone forming the forehead, superior orbital rims, roof of the orbits, and anterior cranial fossa floor. Houses the frontal paranasal sinuses.",
    clinicalPearl:
      "The supraorbital notch/foramen transmits the supraorbital nerve (CN V1) and vessels—palpable ~2.5 cm from midline for regional forehead anesthesia.",
    foramina: ["Supraorbital notch/foramen (CN V1)", "Foramen caecum"],
    articulations: ["Parietal (×2)", "Sphenoid", "Ethmoid", "Maxilla (×2)", "Zygomatic (×2)", "Nasal (×2)", "Lacrimal (×2)"],
  },
  {
    id: "sphenoid_bone",
    name: "Sphenoid Bone",
    latinName: "Os sphenoidale",
    ta2Id: "TA2:585",
    fmaId: "FMA:52736",
    module: "cranium",
    category: "neurocranium",
    side: "midline",
    summary:
      "Butterfly-shaped keystone bone of the cranial base. Its greater wings contain foramen rotundum (CN V2) and foramen ovale (CN V3), while its pterygoid plates anchor the medial and lateral pterygoid muscles.",
    clinicalPearl:
      "The pterygoid hamulus of the medial pterygoid plate is a critical surgical landmark for tensor veli palatini and the pterygomandibular raphe used during an Inferior Alveolar Nerve Block.",
    foramina: [
      "Superior orbital fissure (CN III, IV, V1, VI)",
      "Foramen rotundum (CN V2 — Maxillary nerve)",
      "Foramen ovale (CN V3 — Mandibular nerve)",
      "Foramen spinosum (Middle meningeal artery)",
      "Optic canal (CN II)",
    ],
    articulations: ["Frontal", "Parietal (×2)", "Temporal (×2)", "Occipital", "Ethmoid", "Vomer", "Palatine (×2)", "Zygomatic (×2)"],
  },
  {
    id: "ethmoid_bone",
    name: "Ethmoid Bone",
    latinName: "Os ethmoidale",
    ta2Id: "TA2:710",
    fmaId: "FMA:52740",
    module: "cranium",
    category: "neurocranium",
    side: "midline",
    summary:
      "Delicate pneumatic bone situated between the orbits, forming the cribriform plate, superior/middle nasal conchae, medial orbital walls, and superior nasal septum.",
    clinicalPearl:
      "Infections from maxillary molars can spread via the maxillary sinus into the ethmoid air cells and across the paper-thin lamina papyracea into the orbit (orbital cellulitis).",
    foramina: ["Cribriform plate foramina (CN I olfactory filaments)", "Anterior & posterior ethmoidal foramina"],
    articulations: ["Frontal", "Sphenoid", "Maxilla (×2)", "Lacrimal (×2)", "Nasal (×2)", "Palatine (×2)", "Vomer", "Inferior nasal concha (×2)"],
  },
  {
    id: "occipital_bone",
    name: "Occipital Bone",
    latinName: "Os occipitale",
    ta2Id: "TA2:551",
    fmaId: "FMA:52735",
    module: "cranium",
    category: "neurocranium",
    side: "midline",
    summary:
      "Forms the posterior cranial vault and posterior cranial fossa, containing the foramen magnum, occipital condyles (articulating with C1 Atlas), and hypoglossal canals.",
    clinicalPearl:
      "The hypoglossal canal transmits CN XII (motor to intrinsic and extrinsic tongue muscles except palatoglossus). Unilateral injury causes tongue deviation toward the injured side.",
    foramina: ["Foramen magnum", "Hypoglossal canal (CN XII)", "Jugular foramen (CN IX, X, XI — with temporal bone)"],
    articulations: ["Parietal (×2)", "Temporal (×2)", "Sphenoid", "Atlas (C1)"],
  },
  ...paired(
    "parietal_bone",
    "Parietal Bone",
    "Os parietale",
    "TA2:503",
    "FMA:9613",
    "cranium",
    "neurocranium",
    "Paired quadrilateral cranial vault bone forming the roof and lateral walls of the neurocranium. Its inferior temporal line marks the superior attachment of the temporalis muscle.",
    "The pterion (junction of frontal, parietal, sphenoid greater wing, and squamous temporal) overlies the anterior division of the middle meningeal artery.",
    ["Parietal foramen (emissary vein)"],
    ["Contralateral parietal", "Frontal", "Occipital", "Temporal", "Sphenoid"]
  ),
  ...paired(
    "temporal_bone",
    "Temporal Bone",
    "Os temporale",
    "TA2:642",
    "FMA:52737",
    "cranium",
    "neurocranium",
    "Complex paired bone forming the lateral cranial base and housing the ear apparatus. Features the mandibular (glenoid) fossa and articular eminence for the TMJ, zygomatic process, and styloid/mastoid processes.",
    "CN VII (Facial nerve) courses through the petrous temporal bone and exits at the stylomastoid foramen. The chorda tympani exits via the petrotympanic fissure to join the lingual nerve.",
    ["Stylomastoid foramen (CN VII)", "Petrotympanic fissure (Chorda tympani)", "Carotid canal", "Internal acoustic meatus (CN VII, VIII)"],
    ["Mandible (via TMJ)", "Zygomatic", "Parietal", "Occipital", "Sphenoid"]
  ),
  {
    id: "frontal_sinus",
    name: "Frontal Sinus",
    latinName: "Sinus frontalis",
    ta2Id: "TA2:548",
    fmaId: "FMA:57417",
    module: "cranium",
    category: "sinus",
    side: "midline",
    summary:
      "Paired asymmetric pneumatic cavities within the squamous frontal bone draining into the middle nasal meatus via the frontonasal duct.",
    clinicalPearl:
      "Innervated by the supraorbital nerve (CN V1). Frontal sinusitis may refer pain to the supraorbital ridge and upper face.",
  },
  {
    id: "sphenoid_sinus",
    name: "Sphenoid Sinus",
    latinName: "Sinus sphenoidalis",
    ta2Id: "TA2:600",
    fmaId: "FMA:57418",
    module: "cranium",
    category: "sinus",
    side: "midline",
    summary:
      "Pneumatic cavity within the body of the sphenoid bone, directly inferior to the sella turcica and medial to the cavernous sinus.",
    clinicalPearl:
      "Drains into the sphenoethmoidal recess and lies immediately adjacent to the internal carotid artery and CN II–VI.",
  },

  // === VISCEROCRANIUM (14 BONES) ===
  {
    id: "mandible",
    name: "Mandible",
    latinName: "Mandibula",
    ta2Id: "TA2:838",
    fmaId: "FMA:52748",
    module: "face_jaws",
    category: "viscerocranium",
    side: "midline",
    summary:
      "The largest, strongest, and only mobile bone of the human skull. Consists of a U-shaped body bearing the 16 mandibular teeth in its alveolar process, and bilateral rami terminating in the coronoid and condylar processes.",
    clinicalPearl:
      "The lingula on the medial ramus guards the mandibular foramen—the primary anatomical landmark for the Inferior Alveolar Nerve Block (IANB). The mental foramen usually lies inferior to the apex of the 2nd premolar.",
    foramina: [
      "Mandibular foramen (IAN + vessels)",
      "Mandibular canal",
      "Mental foramen (Mental nerve + vessels)",
    ],
    articulations: ["Left & Right Temporal bones (via TMJ)"],
  },
  {
    id: "vomer",
    name: "Vomer",
    latinName: "Vomer",
    ta2Id: "TA2:833",
    fmaId: "FMA:9710",
    module: "face_jaws",
    category: "viscerocranium",
    side: "midline",
    summary:
      "Unpaired plow-shaped bone forming the posteroinferior portion of the bony nasal septum.",
    clinicalPearl:
      "The nasopalatine nerve (CN V2) runs obliquely downward and forward along the vomer before passing through the incisive canal to innervate the anterior hard palate.",
    articulations: ["Sphenoid", "Ethmoid", "Maxilla (×2)", "Palatine (×2)"],
  },
  ...paired(
    "maxilla",
    "Maxilla",
    "Maxilla",
    "TA2:758",
    "FMA:9711",
    "face_jaws",
    "viscerocranium",
    "Paired bone forming the upper jaw, anterior three-quarters of the hard palate, lateral nasal wall, orbital floor, and housing the maxillary sinus and 8 upper teeth per side.",
    "The floor of the maxillary sinus lies millimeters from maxillary molar and premolar root apices—extraction can create an oroantral communication. The infraorbital foramen sits 8–10 mm below the infraorbital rim.",
    [
      "Infraorbital foramen (Infraorbital nerve, CN V2)",
      "Incisive foramen (Nasopalatine nerve)",
      "Posterior superior alveolar foramina (PSA nerves)",
    ],
    ["Contralateral maxilla", "Frontal", "Zygomatic", "Nasal", "Lacrimal", "Palatine", "Ethmoid", "Vomer", "Inferior nasal concha"]
  ),
  ...paired(
    "zygomatic_bone",
    "Zygomatic Bone",
    "Os zygomaticum",
    "TA2:819",
    "FMA:52747",
    "face_jaws",
    "viscerocranium",
    "Paired cheek bone forming the malar prominence, inferolateral orbital rim, and anterior portion of the zygomatic arch. Anchors the masseter and zygomaticus muscles.",
    "Zygomaticomaxillary complex (tripod) fractures frequently compress the infraorbital nerve, causing paresthesia of the upper lip, cheek, and maxillary anterior teeth.",
    ["Zygomaticofacial foramen", "Zygomaticotemporal foramen"],
    ["Maxilla", "Frontal", "Temporal", "Sphenoid"]
  ),
  ...paired(
    "nasal_bone",
    "Nasal Bone",
    "Os nasale",
    "TA2:743",
    "FMA:52745",
    "face_jaws",
    "viscerocranium",
    "Small paired oblong bone forming the bony bridge of the nose superior to the piriform aperture.",
    "The most frequently fractured bone of the facial skeleton in craniofacial trauma.",
    ["Nasal foramen (external nasal branch of CN V1)"],
    ["Contralateral nasal", "Frontal", "Maxilla", "Ethmoid"]
  ),
  ...paired(
    "lacrimal_bone",
    "Lacrimal Bone",
    "Os lacrimale",
    "TA2:740",
    "FMA:52742",
    "face_jaws",
    "viscerocranium",
    "Smallest and most fragile bone of the viscerocranium, located in the anterior medial orbital wall where it forms the fossa for the lacrimal sac.",
    "Contributes to the nasolacrimal canal, which drains tears into the inferior nasal meatus.",
    ["Nasolacrimal canal (with maxilla)"],
    ["Maxilla", "Frontal", "Ethmoid", "Inferior nasal concha"]
  ),
  ...paired(
    "palatine_bone",
    "Palatine Bone",
    "Os palatinum",
    "TA2:796",
    "FMA:52744",
    "face_jaws",
    "viscerocranium",
    "L-shaped paired bone forming the posterior one-quarter of the hard palate (horizontal plate), posterior lateral nasal wall (perpendicular plate), and floor of the pterygopalatine fossa.",
    "Contains the greater and lesser palatine foramina—critical landmarks for Greater Palatine Nerve Blocks anesthetizing palatal mucosa from the 3rd molar to the 1st premolar.",
    ["Greater palatine foramen (Greater palatine nerve)", "Lesser palatine foramina (Lesser palatine nerves)"],
    ["Contralateral palatine", "Maxilla", "Sphenoid", "Ethmoid", "Vomer", "Inferior nasal concha"]
  ),
  ...paired(
    "inferior_nasal_concha",
    "Inferior Nasal Concha",
    "Concha nasalis inferior",
    "TA2:733",
    "FMA:54736",
    "face_jaws",
    "viscerocranium",
    "Independent paired scroll-like bone projecting into the nasal cavity along the lateral nasal wall, creating the inferior nasal meatus.",
    "Unlike the superior and middle conchae (parts of the ethmoid), the inferior nasal concha is its own separate facial bone.",
    [],
    ["Maxilla", "Ethmoid", "Lacrimal", "Palatine"]
  ),

  // === TEMPOROMANDIBULAR JOINT (TMJ) ===
  ...paired(
    "tmj_capsule",
    "TMJ Articular Capsule",
    "Capsula articularis articulationis temporomandibularis",
    "TA2:1577",
    "FMA:54865",
    "tmj",
    "tmj",
    "Fibrous synovial capsule enclosing the mandibular fossa, articular eminence, articular disc, and mandibular condyle.",
    "Richly innervated by the auriculotemporal nerve (CN V3), explaining why TMJ inflammation frequently presents as referred earache (otalgia)."
  ),
  ...paired(
    "tmj_disc",
    "TMJ Articular Disc",
    "Discus articularis articulationis temporomandibularis",
    "TA2:1578",
    "FMA:54866",
    "tmj",
    "tmj",
    "Biconcave fibrocartilaginous disc dividing the TMJ into a superior compartment (translation/gliding) and an inferior compartment (hinge/rotation).",
    "Anterior disc displacement with reduction produces classic reciprocal clicking on opening and closing; the superior head of the lateral pterygoid inserts into its anterior margin."
  ),
  ...paired(
    "tmj_lateral_ligament",
    "Lateral Temporomandibular Ligament",
    "Ligamentum laterale articulationis temporomandibularis",
    "TA2:1581",
    "FMA:57072",
    "tmj",
    "tmj",
    "Primary reinforcing ligament on the lateral aspect of the TMJ capsule, running obliquely from the articular tubercle to the lateral neck of the condyle.",
    "Limits posterior displacement of the condyle and prevents excessive inferior distraction during wide opening."
  ),
  ...paired(
    "sphenomandibular_ligament",
    "Sphenomandibular Ligament",
    "Ligamentum sphenomandibulare",
    "TA2:1583",
    "FMA:57074",
    "tmj",
    "tmj",
    "Flat fibrous band extending from the spine of the sphenoid bone to the lingula of the mandible (remnant of Meckel's cartilage).",
    "Serves as the medial boundary of the pterygomandibular space; the inferior alveolar nerve passes directly between this ligament and the mandibular ramus."
  ),
  ...paired(
    "stylomandibular_ligament",
    "Stylomandibular Ligament",
    "Ligamentum stylomandibulare",
    "TA2:1584",
    "FMA:57075",
    "tmj",
    "tmj",
    "Thickened band of deep cervical fascia running from the styloid process of the temporal bone to the posterior border and angle of the mandible.",
    "Separates the parotid gland from the submandibular gland and becomes taut during extreme mandibular protrusion."
  ),
];
