# DentAtlas 3D — Clinical Head, Neck & Dental Anatomy Web Atlas

Interactive 3D anatomical atlas built for dental students, featuring **155 medically validated 3D structures** exported directly from **Z-Anatomy** (CC BY-SA 4.0) / **BodyParts3D (DBCLS)**.

**Live Site:** https://jackedgudfellow.github.io/dental-anatomy-atlas/

## Features
- **All 22 Skull Bones & Sinuses:** Complete neurocranium (8) & viscerocranium (14) with 13 clickable dental foramen pins.
- **Complete Permanent Dentition (32 Teeth) & Split Gingiva:** Individually selectable teeth cross-indexed in **FDI (11–48)**, **Universal (#1–32)**, and **Palmer** notation, plus an **Interactive 32-Tooth Odontogram** and **1/2/3-Root Internal Tooth Cutaway Inspector**.
- **Cranial Nerves & Local Anesthesia Overlays:** CN V (V1, V2, V3, IAN, Lingual, Mental, Long Buccal, Mylohyoid), CN VII (+ Chorda Tympani), CN IX, X, XII, with **9 clinical local anesthesia block overlays** (IANB, Gow-Gates, Vazirani-Akinosi, Mental/Incisive, PSA, MSA, ASA, Greater Palatine, Nasopalatine).
- **Head & Jaw Musculature:** Muscles of mastication, suprahyoids, facial expression, and extrinsic tongue muscles with verified Origin, Insertion, Action, Innervation, and Blood Supply.
- **Interactive Dissection & Study Tools:** Fresnel X-Ray Ghost Bone Mode, TMJ ginglymoarthrodial jaw articulation, Exploded Skull View, 3-Axis Cross-Section Clipping Planes, and INBDE/OSCE 3D Pinpoint Quiz Mode.

## Local Development
```bash
npm install
npm run verify:anatomy
npm run dev
```

## Attribution & License
3D anatomical meshes are derived from **Z-Anatomy** (`github.com/Z-Anatomy/Models-of-human-anatomy`, **CC BY-SA 4.0**) and **BodyParts3D / Anatomography** (DBCLS, Japan), exported via our reproducible Blender pipeline (`scripts/export_z_anatomy.py`).
