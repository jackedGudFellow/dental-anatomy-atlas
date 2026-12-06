# DentAtlas 3D — Clinical Head, Neck & Dental Anatomy Web Atlas

Interactive 3D anatomical atlas built for dental students, featuring **243 medically validated 3D structures across 8 anatomical systems** exported from **Z-Anatomy** (CC BY-SA 4.0) / **BodyParts3D (DBCLS)**.

**Live Site:** https://jackedgudfellow.github.io/dental-anatomy-atlas/

## Features
- **8 Modular Draco-Compressed 3D Systems (243 Structures):**
  - **Neurocranium & Sinuses** (all 8 cranial bones + frontal & sphenoid sinuses)
  - **Viscerocranium & Jaws** (all 14 facial bones + 13 surface-snapped dental foramina pins)
  - **Permanent Dentition (32 Teeth) & Split Gingiva** (Universal / FDI / Palmer notation, Interactive 32-Tooth Odontogram, 3D Single-Tooth Morphology Studio, and 1/2/3-Root Internal Tooth Cutaway)
  - **TMJ Articulation** (hinge + anterior condylar translation, disc glide, protrusion, lateral excursion)
  - **Cranial Nerves & Dedicated CN V2 Dental Sub-Branches** (PSA, MSA, ASA, Infraorbital, Greater Palatine, Nasopalatine, Auriculotemporal, IAN, Lingual, Long Buccal, Mylohyoid, Chorda Tympani, CN VII, IX, X, XII)
  - **Complete Musculature** (Mastication, Suprahyoids, Facial Expression including Buccinator, Extrinsic Tongue including Styloglossus & Palatoglossus, and Pharyngeal Constrictors)
  - **Head & Neck Vasculature** (48 arteries, veins & cavernous sinus — Maxillary, IAN, PSA, Facial, Carotid, Jugular, Ophthalmic veins)
  - **Salivary Glands & Ducts** (Parotid + Stensen's duct, Submandibular + Wharton's duct, Sublingual gland)
- **3D Local Anesthesia Needle & Complication Danger-Zone Simulator:** 9 standard dental blocks with 3D syringe needle trajectory, depth, anesthetized teeth/nerves, and pulsing danger zones (Parotid/CN VII, Pterygoid Venous Plexus, Maxillary Artery, Orbit).
- **Odontogenic Infection Spread Pathways:** 6 clinical fascial spaces (Canine, Buccal, Sublingual, Submandibular, Pterygomandibular, Ludwig's Angina) with animated 3D spread pathways.
- **Fresnel X-Ray Ghost Bone & Simulated Radiograph (Lateral Ceph) Modes** + 3-Axis Cross-Section Clipping Planes & Exploded Skull View.
- **50-Question INBDE / OSCE 3D Quiz Engine:** Category filters, 30-second Timed OSCE mode, green answer reveal, and `localStorage` Spaced Repetition weak-topic drilling.
- **Shareable 3D Study Links:** Copy deep-linked URLs preserving active structure focus, X-Ray/Radiograph mode, anesthesia block, or infection space.

## Local Development
```bash
npm install
npm run verify:anatomy
npm run dev
```

## Attribution & License
3D anatomical meshes are derived from **Z-Anatomy** (`github.com/Z-Anatomy/Models-of-human-anatomy`, **CC BY-SA 4.0**) and **BodyParts3D / Anatomography** (DBCLS, Japan), exported via our reproducible Blender pipeline (`scripts/export_z_anatomy.py`).
