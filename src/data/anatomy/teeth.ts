import type { AnatomicalStructure } from "@/types/anatomy";

interface ToothDimensionsSpec {
  crownLength: number;
  rootLength: number;
  overallLength: number;
  mesiodistalCrown: number;
  mesiodistalCervix: number;
  faciolingualCrown: number;
  faciolingualCervix: number;
}

interface ToothSpec {
  pos: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  name: string;
  latinBase: string;
  toothClass: "incisor" | "canine" | "premolar" | "molar";
  maxRoots: number;
  maxRootDesc: string;
  maxCanals: string;
  maxEruption: string;
  maxInnervation: string;
  maxBlood: string;
  maxSummary: string;
  maxPearl: string;
  maxDims: ToothDimensionsSpec;
  mandRoots: number;
  mandRootDesc: string;
  mandCanals: string;
  mandEruption: string;
  mandInnervation: string;
  mandBlood: string;
  mandSummary: string;
  mandPearl: string;
  mandDims: ToothDimensionsSpec;
}

const TOOTH_SPECS: ToothSpec[] = [
  {
    pos: 1,
    name: "Central Incisor",
    latinBase: "Dens incisivus centralis",
    toothClass: "incisor",
    maxRoots: 1,
    maxRootDesc: "1 conical root with triangular cross-section at cervical level",
    maxCanals: "1 canal (100%)",
    maxEruption: "7–8 years",
    maxInnervation: "Anterior Superior Alveolar (ASA) nerve (CN V2); palatal gingiva by Nasopalatine nerve",
    maxBlood: "Anterior superior alveolar artery (branch of infraorbital artery)",
    maxSummary: "Widest anterior tooth mesiodistally with a sharp incisal edge, prominent cingulum, and lingual fossa bordered by marginal ridges.",
    maxPearl: "Most frequently traumatized tooth in the permanent dentition; pulp horns extend close to the mesial and distal incisal angles.",
    maxDims: { crownLength: 10.5, rootLength: 13.0, overallLength: 23.5, mesiodistalCrown: 8.5, mesiodistalCervix: 7.0, faciolingualCrown: 7.0, faciolingualCervix: 6.0 },
    mandRoots: 1,
    mandRootDesc: "1 narrow, mesiodistally flattened root with proximal root concavities",
    mandCanals: "1 canal (~60–70%) or 2 canals (labial/lingual ~30–40%)",
    mandEruption: "6–7 years",
    mandInnervation: "Incisive branch of Inferior Alveolar Nerve (CN V3); lingual gingiva by Lingual nerve",
    mandBlood: "Incisive branch of inferior alveolar artery",
    mandSummary: "Smallest and most bilaterally symmetrical tooth in the human dentition.",
    mandPearl: "Frequently missed second (lingual) canal during endodontic access; lingual access must be extended slightly toward the cingulum.",
    mandDims: { crownLength: 9.0, rootLength: 12.5, overallLength: 21.5, mesiodistalCrown: 5.0, mesiodistalCervix: 3.5, faciolingualCrown: 6.0, faciolingualCervix: 5.3 },
  },
  {
    pos: 2,
    name: "Lateral Incisor",
    latinBase: "Dens incisivus lateralis",
    toothClass: "incisor",
    maxRoots: 1,
    maxRootDesc: "1 slender conical root often curving distally at the apical third",
    maxCanals: "1 canal (99%)",
    maxEruption: "8–9 years",
    maxInnervation: "Anterior Superior Alveolar (ASA) nerve (CN V2); palatal gingiva by Nasopalatine nerve",
    maxBlood: "Anterior superior alveolar artery",
    maxSummary: "Smaller and more rounded than the maxillary central incisor with a deeper lingual fossa and frequent palatogingival developmental groove.",
    maxPearl: "Most common permanent tooth (after 3rd molars) to show developmental variation—peg lateral, dens invaginatus (dens in dente), or congenital absence.",
    maxDims: { crownLength: 9.0, rootLength: 13.0, overallLength: 22.0, mesiodistalCrown: 6.5, mesiodistalCervix: 5.0, faciolingualCrown: 6.0, faciolingualCervix: 5.0 },
    mandRoots: 1,
    mandRootDesc: "1 slender, mesiodistally flattened root slightly longer than the central incisor",
    mandCanals: "1 canal (~60%) or 2 canals (~40%)",
    mandEruption: "7–8 years",
    mandInnervation: "Incisive branch of Inferior Alveolar Nerve (CN V3)",
    mandBlood: "Incisive branch of inferior alveolar artery",
    mandSummary: "Slightly larger than the mandibular central incisor with its incisal edge twisted distolingually to follow the mandibular arch curve.",
    mandPearl: "Distal rotation of the crown on the root base distinguishes it from the symmetrical mandibular central incisor.",
    mandDims: { crownLength: 9.5, rootLength: 14.0, overallLength: 23.5, mesiodistalCrown: 5.5, mesiodistalCervix: 4.0, faciolingualCrown: 6.5, faciolingualCervix: 5.8 },
  },
  {
    pos: 3,
    name: "Canine",
    latinBase: "Dens caninus",
    toothClass: "canine",
    maxRoots: 1,
    maxRootDesc: "1 massive, longest root in the human dentition; creates the canine eminence",
    maxCanals: "1 wide oval canal (100%)",
    maxEruption: "11–12 years",
    maxInnervation: "Anterior Superior Alveolar (ASA) nerve (CN V2); palatal gingiva by Nasopalatine / Greater Palatine",
    maxBlood: "Anterior superior alveolar artery",
    maxSummary: "Cornerstone of the maxillary arch featuring a single pointed cusp, pronounced labial ridge, and the longest root in the mouth.",
    maxPearl: "Second most commonly impacted tooth (after 3rd molars) due to its long, late eruption path from high near the orbital floor.",
    maxDims: { crownLength: 10.0, rootLength: 17.0, overallLength: 27.0, mesiodistalCrown: 7.5, mesiodistalCervix: 5.5, faciolingualCrown: 8.0, faciolingualCervix: 7.0 },
    mandRoots: 1,
    mandRootDesc: "1 long, oval root (occasionally bifurcated into labial and lingual roots in ~5–10%)",
    mandCanals: "1 canal (~85%) or 2 canals (~15%)",
    mandEruption: "9–10 years",
    mandInnervation: "Incisive branch of Inferior Alveolar Nerve (CN V3)",
    mandBlood: "Incisive branch of inferior alveolar artery",
    mandSummary: "Narrower mesiodistally than the maxillary canine with a straight mesial outline and less prominent lingual anatomy.",
    mandPearl: "Most likely anterior tooth to present with a bifurcated (labial + lingual) root on radiographs.",
    mandDims: { crownLength: 11.0, rootLength: 15.5, overallLength: 26.5, mesiodistalCrown: 7.0, mesiodistalCervix: 5.5, faciolingualCrown: 7.5, faciolingualCervix: 6.5 },
  },
  {
    pos: 4,
    name: "First Premolar",
    latinBase: "Dens premolaris primus",
    toothClass: "premolar",
    maxRoots: 2,
    maxRootDesc: "2 roots (1 buccal, 1 palatal — ~60–80% bifurcated) with a pronounced mesial developmental depression",
    maxCanals: "2 canals (buccal & palatal ~85%)",
    maxEruption: "10–11 years",
    maxInnervation: "Middle Superior Alveolar (MSA) nerve (CN V2); palatal mucosa by Greater Palatine nerve",
    maxBlood: "Middle / posterior superior alveolar arteries",
    maxSummary: "Bicuspid tooth with a sharp buccal cusp, shorter palatal cusp offset mesially, and a distinct mesial marginal developmental groove.",
    maxPearl: "The mesial root concavity (canine fossa) makes subgingival plaque control and matrix-band adaptation clinically challenging.",
    maxDims: { crownLength: 8.5, rootLength: 14.0, overallLength: 22.5, mesiodistalCrown: 7.0, mesiodistalCervix: 5.0, faciolingualCrown: 9.0, faciolingualCervix: 8.0 },
    mandRoots: 1,
    mandRootDesc: "1 conical root with mesiolingual developmental groove",
    mandCanals: "1 canal (~75%) or 2 canals (~25%)",
    mandEruption: "10–12 years",
    mandInnervation: "Inferior Alveolar Nerve (CN V3); buccal gingiva by Mental nerve",
    mandBlood: "Inferior alveolar artery",
    mandSummary: "Features a dominant functional buccal cusp and a small, non-functional lingual cusp, with a prominent transverse ridge and mesiolingual developmental groove.",
    mandPearl: "Its crown tilts lingually over the root base (~30°), so endodontic bur alignment must be tilted lingually to avoid buccal perforation.",
    mandDims: { crownLength: 8.0, rootLength: 14.0, overallLength: 22.0, mesiodistalCrown: 7.0, mesiodistalCervix: 5.0, faciolingualCrown: 7.5, faciolingualCervix: 6.5 },
  },
  {
    pos: 5,
    name: "Second Premolar",
    latinBase: "Dens premolaris secundus",
    toothClass: "premolar",
    maxRoots: 1,
    maxRootDesc: "1 oval root (sometimes 2 fused roots)",
    maxCanals: "1 canal (~50%) or 2 canals (~50%)",
    maxEruption: "10–12 years",
    maxInnervation: "Middle Superior Alveolar (MSA) nerve (CN V2)",
    maxBlood: "Middle / posterior superior alveolar arteries",
    maxSummary: "More symmetrical and rounded than the 1st premolar, with buccal and palatal cusps of nearly equal height and a short central groove.",
    maxPearl: "Root apex frequently lies immediately adjacent to or projecting into the floor of the maxillary sinus.",
    maxDims: { crownLength: 8.5, rootLength: 14.0, overallLength: 22.5, mesiodistalCrown: 7.0, mesiodistalCervix: 5.0, faciolingualCrown: 9.0, faciolingualCervix: 8.0 },
    mandRoots: 1,
    mandRootDesc: "1 stout conical root positioned directly superior to the mental foramen",
    mandCanals: "1 canal (~90%)",
    mandEruption: "11–12 years",
    mandInnervation: "Inferior Alveolar Nerve (CN V3); mental nerve exits nearby",
    mandBlood: "Inferior alveolar artery",
    mandSummary: "Typically presents with 3 cusps (1 buccal, 2 lingual — Y-shaped groove pattern) or 2 cusps (H/U pattern).",
    mandPearl: "The mental foramen most commonly lies directly apical to the mandibular second premolar—critical during surgical flaps, implants, and mental nerve blocks.",
    mandDims: { crownLength: 8.0, rootLength: 14.5, overallLength: 22.5, mesiodistalCrown: 7.0, mesiodistalCervix: 5.0, faciolingualCrown: 8.0, faciolingualCervix: 7.0 },
  },
  {
    pos: 6,
    name: "First Molar",
    latinBase: "Dens molaris primus",
    toothClass: "molar",
    maxRoots: 3,
    maxRootDesc: "3 trifurcated roots: Mesiobuccal (MB), Distobuccal (DB), and broad Palatal root",
    maxCanals: "4 canals (MB1, MB2, DB, Palatal — MB2 present in >80%)",
    maxEruption: "6–7 years",
    maxInnervation: "Posterior Superior Alveolar (PSA) nerve (DB & Palatal roots) + MSA nerve (MB root in ~28% of patients)",
    maxBlood: "Posterior superior alveolar artery",
    maxSummary: "Largest maxillary tooth; rhomboidal occlusal table with 4 major cusps, an oblique ridge (ML to DB), and the fifth cusp of Carabelli on the mesiopalatal surface.",
    maxPearl: "Classic INBDE fact: A PSA block alone may fail to fully numb the mesiobuccal root (~28% of cases) because the MSA nerve innervates the MB root!",
    maxDims: { crownLength: 7.5, rootLength: 13.0, overallLength: 20.5, mesiodistalCrown: 10.0, mesiodistalCervix: 8.0, faciolingualCrown: 11.0, faciolingualCervix: 10.0 },
    mandRoots: 2,
    mandRootDesc: "2 bifurcated roots: broad Mesial root and conical Distal root",
    mandCanals: "3 canals (MB, ML, Distal) or 4 canals (~35% have 2 distal canals)",
    mandEruption: "6–7 years",
    mandInnervation: "Inferior Alveolar Nerve (CN V3); buccal gingiva by Long Buccal nerve",
    mandBlood: "Inferior alveolar artery",
    mandSummary: "Largest mandibular tooth; pentagonal occlusal outline with 5 cusps (3 buccal: MB, DB, Distal; 2 lingual: ML, DL).",
    mandPearl: "Keystone of Angle's classification of occlusion—the mesiobuccal cusp of the maxillary 1st molar occludes in the mesiobuccal groove of the mandibular 1st molar (Class I).",
    mandDims: { crownLength: 7.5, rootLength: 14.0, overallLength: 21.5, mesiodistalCrown: 11.0, mesiodistalCervix: 9.0, faciolingualCrown: 10.5, faciolingualCervix: 9.5 },
  },
  {
    pos: 7,
    name: "Second Molar",
    latinBase: "Dens molaris secundus",
    toothClass: "molar",
    maxRoots: 3,
    maxRootDesc: "3 trifurcated roots (MB, DB, Palatal) closer together with stronger distal inclination",
    maxCanals: "3–4 canals (MB1, optional MB2, DB, Palatal)",
    maxEruption: "12–13 years",
    maxInnervation: "Posterior Superior Alveolar (PSA) nerve (CN V2); palatal mucosa by Greater Palatine nerve",
    maxBlood: "Posterior superior alveolar artery",
    maxSummary: "Smaller than the maxillary 1st molar with a reduced or absent distopalatal cusp (heart-shaped occlusal outline) and no cusp of Carabelli.",
    maxPearl: "The maxillary 2nd molar buccal mucosa lies directly opposite the opening of Stensen's duct (parotid duct).",
    maxDims: { crownLength: 7.0, rootLength: 11.0, overallLength: 18.0, mesiodistalCrown: 9.0, mesiodistalCervix: 7.0, faciolingualCrown: 11.0, faciolingualCervix: 10.0 },
    mandRoots: 2,
    mandRootDesc: "2 bifurcated roots (Mesial & Distal), closer together and distally inclined",
    mandCanals: "3 canals (MB, ML, D); occasionally C-shaped canal configuration",
    mandEruption: "11–13 years",
    mandInnervation: "Inferior Alveolar Nerve (CN V3); buccal gingiva by Long Buccal nerve",
    mandBlood: "Inferior alveolar artery",
    mandSummary: "Rectangular occlusal outline with 4 symmetric cusps (MB, DB, ML, DL) separated by a crisp cruciform (+) groove pattern.",
    mandPearl: "Highest incidence of C-shaped root canal anatomy in the human dentition; roots lie close to the inferior alveolar canal.",
    mandDims: { crownLength: 7.0, rootLength: 12.5, overallLength: 19.5, mesiodistalCrown: 10.5, mesiodistalCervix: 8.0, faciolingualCrown: 10.0, faciolingualCervix: 9.0 },
  },
  {
    pos: 8,
    name: "Third Molar (Wisdom Tooth)",
    latinBase: "Dens molaris tertius (Dens serotinus)",
    toothClass: "molar",
    maxRoots: 3,
    maxRootDesc: "Variable (typically 3 fused/convergent roots with sharp distal curvature)",
    maxCanals: "1–4 variable canals",
    maxEruption: "17–21 years",
    maxInnervation: "Posterior Superior Alveolar (PSA) nerve (CN V2); Greater Palatine nerve",
    maxBlood: "Posterior superior alveolar artery",
    maxSummary: "Most posterior maxillary tooth seated near the maxillary tuberosity; typically heart-shaped with 3 cusps and highly variable root fusion.",
    maxPearl: "Aggressive elevation during extraction risks fracturing the maxillary tuberosity or displacing the tooth into the maxillary sinus or infratemporal fossa.",
    maxDims: { crownLength: 6.5, rootLength: 11.0, overallLength: 17.5, mesiodistalCrown: 8.5, mesiodistalCervix: 6.5, faciolingualCrown: 10.0, faciolingualCervix: 9.0 },
    mandRoots: 2,
    mandRootDesc: "2 short, often fused or severely curved roots near the mandibular canal",
    mandCanals: "2–3 variable canals",
    mandEruption: "17–21 years",
    mandInnervation: "Inferior Alveolar Nerve (CN V3) + Long Buccal nerve",
    mandBlood: "Inferior alveolar artery",
    mandSummary: "Most posterior mandibular tooth seated anterior to the retromolar pad; highly variable 4- or 5-cusp crown.",
    mandPearl: "Most commonly impacted tooth in humans. Extraction carries risk of injury to the Inferior Alveolar Nerve (inferiorly) and Lingual Nerve (running immediately along the thin lingual plate).",
    mandDims: { crownLength: 7.0, rootLength: 11.0, overallLength: 18.0, mesiodistalCrown: 10.0, mesiodistalCervix: 7.5, faciolingualCrown: 9.5, faciolingualCervix: 8.5 },
  },
];

// Universal numbering mapping from FDI (11..48)
function fdiToUniversal(quadrant: 1 | 2 | 3 | 4, pos: number): number {
  if (quadrant === 1) return 9 - pos; // 18->1 .. 11->8
  if (quadrant === 2) return 8 + pos; // 21->9 .. 28->16
  if (quadrant === 3) return 25 - pos; // 38->17 .. 31->24
  return 24 + pos; // 41->25 .. 48->32
}

function fdiToPalmer(quadrant: 1 | 2 | 3 | 4, pos: number): string {
  const brackets: Record<1 | 2 | 3 | 4, string> = {
    1: `${pos}┘`,
    2: `└${pos}`,
    3: `┌${pos}`,
    4: `${pos}┐`,
  };
  return brackets[quadrant];
}

const QUADRANTS: Array<{
  q: 1 | 2 | 3 | 4;
  code: "UR" | "UL" | "LL" | "LR";
  label: string;
  arch: "maxillary" | "mandibular";
  side: "left" | "right";
}> = [
  { q: 1, code: "UR", label: "Maxillary Right", arch: "maxillary", side: "right" },
  { q: 2, code: "UL", label: "Maxillary Left", arch: "maxillary", side: "left" },
  { q: 3, code: "LL", label: "Mandibular Left", arch: "mandibular", side: "left" },
  { q: 4, code: "LR", label: "Mandibular Right", arch: "mandibular", side: "right" },
];

export const DENTITION_STRUCTURES: AnatomicalStructure[] = [
  ...QUADRANTS.flatMap(({ q, code, label, arch, side }) =>
    TOOTH_SPECS.map((spec): AnatomicalStructure => {
      const fdi = q * 10 + spec.pos;
      const universal = fdiToUniversal(q, spec.pos);
      const palmer = fdiToPalmer(q, spec.pos);
      const isMax = arch === "maxillary";
      return {
        id: `tooth_${fdi}`,
        name: `${label} ${spec.name}`,
        latinName: `${spec.latinBase} (${isMax ? "superior" : "inferior"} ${side === "right" ? "dexter" : "sinister"})`,
        ta2Id: `TA2:29${fdi}`,
        fmaId: `FMA:556${fdi}`,
        module: "dentition",
        category: "tooth",
        side,
        summary: isMax ? spec.maxSummary : spec.mandSummary,
        clinicalPearl: isMax ? spec.maxPearl : spec.mandPearl,
        toothMeta: {
          fdi,
          universal,
          palmer,
          arch,
          quadrant: code,
          toothClass: spec.toothClass,
          roots: isMax ? spec.maxRoots : spec.mandRoots,
          rootDescription: isMax ? spec.maxRootDesc : spec.mandRootDesc,
          canals: isMax ? spec.maxCanals : spec.mandCanals,
          eruptionYears: isMax ? spec.maxEruption : spec.mandEruption,
          innervation: isMax ? spec.maxInnervation : spec.mandInnervation,
          bloodSupply: isMax ? spec.maxBlood : spec.mandBlood,
          isMandibular: !isMax,
          dimensionsMm: isMax ? spec.maxDims : spec.mandDims,
        },
      };
    })
  ),
  {
    id: "gingiva_maxillary",
    name: "Maxillary Gingiva (Upper Periodontal Mucosa)",
    latinName: "Gingiva superior",
    ta2Id: "TA2:2808",
    fmaId: "FMA:59762",
    module: "dentition",
    category: "gingiva",
    side: "midline",
    summary:
      "Keratinized masticatory oral mucosa tightly bound to the maxillary alveolar process, hard palate margins, and cervical tooth surfaces.",
    clinicalPearl:
      "Palatal gingiva is densely bound to periosteum with no submucosa, making palatal injections (Greater Palatine / Nasopalatine) high-pressure and tender unless pre-anesthetized.",
  },
  {
    id: "gingiva_mandibular",
    name: "Mandibular Gingiva (Lower Periodontal Mucosa)",
    latinName: "Gingiva inferior",
    ta2Id: "TA2:2808",
    fmaId: "FMA:59762",
    module: "dentition",
    category: "gingiva",
    side: "midline",
    summary:
      "Keratinized masticatory oral mucosa bound to the mandibular alveolar ridge and cervical collars of all 16 lower teeth. Moves with the mandible during TMJ articulation.",
    clinicalPearl:
      "Lingual mandibular gingiva is innervated by the Lingual nerve, anterior buccal gingiva by the Mental nerve, and molar buccal gingiva by the Long Buccal nerve.",
  },
];

export interface ToothHistologyLayer {
  id: string;
  name: string;
  mineralization: string;
  color: string;
  description: string;
  clinicalNote: string;
}

export const TOOTH_CUTAWAY_LAYERS: ToothHistologyLayer[] = [
  {
    id: "enamel",
    name: "Enamel",
    mineralization: "96% hydroxyapatite (hardest tissue in human body)",
    color: "#f8fafc",
    description:
      "Acellular, avascular crystalline outer shell covering the anatomical crown, formed by ameloblasts.",
    clinicalNote:
      "Cannot regenerate once lost; acid demineralization begins below critical pH ~5.5.",
  },
  {
    id: "dentin",
    name: "Dentin",
    mineralization: "70% hydroxyapatite, 20% organic collagen, 10% water",
    color: "#fde68a",
    description:
      "Vital tubular mineralized tissue forming the bulk of crown and root, produced continuously by odontoblasts.",
    clinicalNote:
      "Fluid movement in dentinal tubules triggers sharp sensitivity (Brännström's hydrodynamic theory).",
  },
  {
    id: "pulp",
    name: "Pulp Chamber & Root Canals",
    mineralization: "Soft neurovascular connective tissue",
    color: "#f43f5e",
    description:
      "Central vital chamber housing A-delta/C nerve fibers, arterioles, venules, and peripheral odontoblasts.",
    clinicalNote:
      "Confined inside rigid dentin walls—pulpal inflammation rapidly raises intrapulpal pressure, causing irreversible pulpitis.",
  },
  {
    id: "cementum",
    name: "Cementum",
    mineralization: "45–50% hydroxyapatite",
    color: "#e7d3a7",
    description:
      "Thin avascular bone-like layer covering the anatomical root; anchors Sharpey's fibers of the periodontal ligament.",
    clinicalNote:
      "More resistant to resorption than alveolar bone, enabling orthodontic tooth movement.",
  },
  {
    id: "pdl",
    name: "Periodontal Ligament (PDL)",
    mineralization: "Dense fibrous collagenous sling (0.15–0.38 mm wide)",
    color: "#fb923c",
    description:
      "Suspends the tooth in its alveolar socket (gomphosis), absorbs occlusal shock, and provides proprioception.",
    clinicalNote:
      "Radiographic widening of the PDL space is an early hallmark of occlusal trauma or periapical inflammation.",
  },
  {
    id: "alveolar_bone",
    name: "Alveolar Bone Proper (Lamina Dura)",
    mineralization: "60–65% mineralized cortical plate",
    color: "#cbd5e1",
    description:
      "Cribriform cortical bone lining the tooth socket that appears as a crisp radiopaque line (lamina dura) on dental X-rays.",
    clinicalNote:
      "Loss of lamina dura continuity at the root apex indicates periapical pathology (granuloma, cyst, or abscess).",
  },
  {
    id: "gingiva",
    name: "Gingiva (Junctional Epithelium)",
    mineralization: "Keratinized stratified squamous mucosa",
    color: "#e07a85",
    description:
      "Forms a biological seal around the cervical enamel/cementum via the junctional epithelium and supracrestal gingival fibers.",
    clinicalNote:
      "Healthy probing depth is 1–3 mm; bleeding on probing and >4 mm pockets indicate gingivitis or periodontitis.",
  },
  {
    id: "apical_bundle",
    name: "Apical Foramen & Neurovascular Bundle",
    mineralization: "Terminal neurovascular entry portal",
    color: "#eab308",
    description:
      "Opening at the root apex transmitting dental sensory nerves (CN V2/V3) and alveolar arterioles/venules into the pulp.",
    clinicalNote:
      "Working length in root canal therapy terminates at the apical constriction (~0.5–1.0 mm short of the radiographic apex).",
  },
];

import type { ToothStudioFeature } from "@/types/anatomy";

/**
 * Returns anatomically accurate 3D morphology pins (relative to tooth center)
 * for the Single-Tooth 3D Morphology Studio mode.
 */
export function getToothStudioFeatures(tooth: AnatomicalStructure): ToothStudioFeature[] {
  const m = tooth.toothMeta;
  if (!m) return [];
  const isMax = m.arch === "maxillary";
  const signY = isMax ? -1 : 1; // Crown faces -Y for maxillary, +Y for mandibular
  const lingualZ = -0.055;
  const buccalZ = 0.055;

  if (m.toothClass === "molar") {
    return [
      {
        id: "f_occlusal",
        label: isMax ? "Oblique Ridge & Central Fossa" : "Central Groove & 5-Cusp Table",
        offset: [0, signY * 0.095, 0],
        description: isMax
          ? "Diagonal ridge running from mesiopalatal to distobuccal cusp—hallmark of maxillary molars."
          : "Broad functional occlusal table (5 cusps on 1st molar, cruciform 4 cusps on 2nd molar).",
      },
      {
        id: "f_lingual",
        label: isMax && (m.fdi === 16 || m.fdi === 26) ? "Cusp of Carabelli (MP)" : isMax ? "Palatal Cusp & Root" : "Lingual Cusps",
        offset: [0, signY * 0.05, lingualZ],
        description: isMax
          ? "Non-functional or fifth supplemental cusp on the mesiopalatal surface; largest palatal root."
          : "Sharper, slightly taller lingual cusps guiding lateral excursive contacts.",
      },
      {
        id: "f_buccal",
        label: "Buccal Developmental Groove",
        offset: [0, signY * 0.04, buccalZ],
        description: "Separates mesiobuccal and distobuccal cusps; common pit-and-fissure caries site.",
      },
      {
        id: "f_furcation",
        label: isMax ? "Root Trifurcation (MB / DB / Palatal)" : "Root Bifurcation (Mesial / Distal)",
        offset: [0, -signY * 0.03, 0],
        description: m.rootDescription,
      },
      {
        id: "f_apex",
        label: "Apical Foramina",
        offset: [0, -signY * 0.105, 0],
        description: `Canal anatomy: ${m.canals}. Innervation: ${m.innervation}.`,
      },
    ];
  }

  if (m.toothClass === "premolar") {
    return [
      {
        id: "f_buccal_cusp",
        label: "Buccal Cusp Tip",
        offset: [0, signY * 0.095, buccalZ * 0.7],
        description: "Prominent functional cusp aligned with adjacent canine and molar buccal cusps.",
      },
      {
        id: "f_lingual_cusp",
        label: isMax ? "Palatal Cusp (Offset Mesially)" : "Lingual Cusp (Y/H Groove)",
        offset: [0, signY * 0.08, lingualZ * 0.7],
        description: isMax
          ? "Shorter palatal cusp offset slightly mesially; maxillary 1st premolar features a mesial marginal groove."
          : "Mandibular 1st premolar has a small non-functional lingual cusp; 2nd premolar often has 2 lingual cusps.",
      },
      {
        id: "f_cervical",
        label: "Cervical Line (CEJ) & Concavity",
        offset: [0.04, 0, 0],
        description: m.rootDescription,
      },
      {
        id: "f_apex",
        label: "Root Apex",
        offset: [0, -signY * 0.11, 0],
        description: `Canal anatomy: ${m.canals}. Innervation: ${m.innervation}.`,
      },
    ];
  }

  if (m.toothClass === "canine") {
    return [
      {
        id: "f_cusp",
        label: "Pointed Cusp Tip (Canine Guidance)",
        offset: [0, signY * 0.115, 0.015],
        description: "Drives canine-protected occlusion during lateral jaw excursions.",
      },
      {
        id: "f_labial",
        label: "Labial Ridge",
        offset: [0, signY * 0.04, buccalZ],
        description: "Prominent vertical enamel ridge reinforcing the cornerstone of the dental arch.",
      },
      {
        id: "f_cingulum",
        label: "Lingual Ridge & Cingulum",
        offset: [0, signY * 0.02, lingualZ],
        description: "Divides the lingual surface into distinct mesial and distal lingual fossae.",
      },
      {
        id: "f_apex",
        label: "Long Conical Root Apex",
        offset: [0, -signY * 0.135, 0],
        description: m.rootDescription,
      },
    ];
  }

  // Incisors
  return [
    {
      id: "f_incisal",
      label: "Incisal Edge (Biting Ridge)",
      offset: [0, signY * 0.105, 0.01],
      description: "Sharp shearing edge for incising food; bears 3 mamelons upon eruption.",
    },
    {
      id: "f_cingulum",
      label: "Cingulum & Lingual Fossa",
      offset: [0, signY * 0.02, lingualZ],
      description: "Convex cervical third on the palatal/lingual aspect framed by mesial & distal marginal ridges.",
    },
    {
      id: "f_cej",
      label: "Cementoenamel Junction (CEJ)",
      offset: [0, -signY * 0.01, buccalZ * 0.8],
      description: "Curves strongly incisally on the mesial aspect of anterior teeth.",
    },
    {
      id: "f_apex",
      label: "Root Apex & Apical Foramen",
      offset: [0, -signY * 0.115, 0],
      description: `Canal anatomy: ${m.canals}. Innervation: ${m.innervation}.`,
    },
  ];
}
