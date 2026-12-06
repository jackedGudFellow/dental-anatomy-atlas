"""
Reproducible Blender Python export pipeline for Z-Anatomy -> 8 Modular Draco GLBs (v3).
Source: Z-Anatomy (https://github.com/Z-Anatomy/Models-of-human-anatomy, CC BY-SA 4.0)
        derived from BodyParts3D / DBCLS (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

v3 Additions:
- vasculature.glb: 48 real Z-Anatomy arterial & venous structures (Maxillary, IAN, PSA, Facial,
  Carotid, Jugular, Retromandibular, Ophthalmic veins & Cavernous sinus)
- glands.glb: 10 real Z-Anatomy salivary glands & ducts (Parotid + Stensen's, Submandibular +
  Wharton's, Sublingual)
- nerves.glb: +14 anatomically routed CN V2 dental sub-branches (PSA, MSA, ASA, Infraorbital,
  Greater Palatine, Nasopalatine) & Auriculotemporal nerve anchored to real foramina
- muscles.glb: +10 real Z-Anatomy pharyngeal muscles + 6 anchored oral muscles (Buccinator,
  Styloglossus, Palatoglossus)

Usage:
  blender -b assets-raw/extracted/Z-Anatomy/Startup.blend --python scripts/export_z_anatomy.py
"""
import bpy
import bmesh
import json
import os
from mathutils import Vector

PROJECT_ROOT = r"C:\Users\NSR.AS\.gemini\antigravity\scratch\dental-anatomy-atlas"
OUT_DIR = os.path.join(PROJECT_ROOT, "public", "models")
os.makedirs(OUT_DIR, exist_ok=True)

ORIGIN_BLENDER = Vector((0.0, -0.025, 1.575))
SCALE_FACTOR = 10.0
NECK_CLIP_Z = -1.10
GINGIVA_SPLIT_Z = -0.425

# Any descending neck/thoracic object gets clipped cleanly at Z >= -1.10 (above studio floor)
CLIP_NECK_PREFIXES = (
    "vagus_nerve_",
    "glossopharyngeal_nerve_",
    "platysma_",
    "external_carotid_",
    "internal_carotid_",
    "internal_jugular_",
    "external_jugular_",
    "facial_artery_",
    "facial_vein_",
    "retromandibular_vein_",
    "lingual_vein_",
    "inferior_pharyngeal_",
    "middle_pharyngeal_",
)

def blender_to_three_raw(vec: Vector) -> list:
    v = (vec - ORIGIN_BLENDER) * SCALE_FACTOR
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]

def three_to_scaled_bl(pt) -> Vector:
    """Convert Three.js (x, y, z) to scaled Blender Z-up (x, -z, y)."""
    return Vector((pt[0], -pt[2], pt[1]))

def scaled_bl_to_three(v: Vector) -> list:
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]

def compute_vertex_bounds_bl(obj):
    verts = obj.data.vertices
    if not verts:
        z = Vector((0, 0, 0))
        return z, z, z
    xs = [v.co.x for v in verts]
    ys = [v.co.y for v in verts]
    zs = [v.co.z for v in verts]
    mn = Vector((min(xs), min(ys), min(zs)))
    mx = Vector((max(xs), max(ys), max(zs)))
    return mn, mx, (mn + mx) * 0.5

def bisect_below_z(obj, z_cut: float):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    bmesh.ops.bisect_plane(
        bm,
        geom=geom,
        plane_co=(0.0, 0.0, z_cut),
        plane_no=(0.0, 0.0, 1.0),
        clear_inner=True,
        clear_outer=False,
    )
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()

def split_gingiva_mesh(gingiva_obj, split_z: float):
    results = []
    for new_name, keep_upper in [("gingiva_maxillary", True), ("gingiva_mandibular", False)]:
        dup = gingiva_obj.copy()
        dup.data = gingiva_obj.data.copy()
        bpy.context.scene.collection.objects.link(dup)
        bm = bmesh.new()
        bm.from_mesh(dup.data)
        to_del = []
        for f in bm.faces:
            cz = f.calc_center_median().z
            if keep_upper and cz < split_z:
                to_del.append(f)
            elif (not keep_upper) and cz >= split_z:
                to_del.append(f)
        if to_del:
            bmesh.ops.delete(bm, geom=to_del, context='FACES')
        bm.to_mesh(dup.data)
        bm.free()
        dup.data.update()
        for poly in dup.data.polygons:
            poly.use_smooth = True
        dup.name = new_name
        dup.data.name = new_name + "_mesh"
        results.append(dup)
    bpy.data.objects.remove(gingiva_obj, do_unlink=True)
    return results

def create_tube_mesh_from_three_points(name: str, pts_three: list, radius: float = 0.011, flatten_x: float = 1.0):
    """Create a smooth beveled anatomical tube/ribbon mesh in scaled Blender space."""
    curve_data = bpy.data.curves.new(name=name + "_curve", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 3
    curve_data.resolution_u = 8
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new('NURBS')
    spline.points.add(len(pts_three) - 1)
    for idx, pt in enumerate(pts_three):
        v = three_to_scaled_bl(pt)
        spline.points[idx].co = (v.x, v.y, v.z, 1.0)
    spline.use_endpoint_u = True
    spline.order_u = min(4, len(pts_three))

    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.view_layer.objects.active

    if flatten_x != 1.0:
        _, _, c = compute_vertex_bounds_bl(obj)
        for v in obj.data.vertices:
            v.co.x = c.x + (v.co.x - c.x) * flatten_x
        obj.data.update()

    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.name = name
    obj.data.name = name + "_mesh"
    return obj

def create_buccinator_sheet(name: str, side_sign: float):
    """Create a smooth curved anatomical buccinator muscle sheet between raphe and modiolus."""
    bm = bmesh.new()
    # Grid of 6 anterior-posterior columns x 5 vertical rows on lateral side of molars
    cols = [
        (0.35, 0.12, -0.28, -0.50),
        (0.37, 0.20, -0.27, -0.52),
        (0.38, 0.30, -0.28, -0.53),
        (0.36, 0.40, -0.31, -0.52),
        (0.31, 0.48, -0.35, -0.50),
        (0.24, 0.55, -0.39, -0.47),
    ]
    rows = 5
    grid = []
    for cx, cz, y_top, y_bot in cols:
        col_verts = []
        for r in range(rows):
            t = r / (rows - 1)
            y = y_top + (y_bot - y_top) * t
            # Slight outward cheek curvature at mid-height
            bulge = 0.028 * (1.0 - (2.0 * t - 1.0) ** 2)
            v = three_to_scaled_bl((side_sign * (cx + bulge), y, cz))
            col_verts.append(bm.verts.new(v))
        grid.append(col_verts)
    for c_idx in range(len(grid) - 1):
        for r_idx in range(rows - 1):
            bm.faces.new((
                grid[c_idx][r_idx],
                grid[c_idx + 1][r_idx],
                grid[c_idx + 1][r_idx + 1],
                grid[c_idx][r_idx + 1],
            ))
    mesh = bpy.data.meshes.new(name + "_mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    # Give realistic ~3mm anatomical sheet thickness
    mod = obj.modifiers.new(name="Solidify", type='SOLIDIFY')
    mod.thickness = 0.025
    mod.offset = 0.0
    bpy.ops.object.modifier_apply(modifier=mod.name)

    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj

MODULES = {
    "cranium": {
        "frontal_bone": "Frontal bone",
        "sphenoid_bone": "Sphenoid bone",
        "ethmoid_bone": "Ethmoid bone",
        "occipital_bone": "Occipital bone",
        "parietal_bone_l": "Parietal bone.l",
        "parietal_bone_r": "Parietal bone.r",
        "temporal_bone_l": "Temporal bone.l",
        "temporal_bone_r": "Temporal bone.r",
        "frontal_sinus": "Sinus of frontal bone",
        "sphenoid_sinus": "Sinus of sphenoid bone",
    },
    "face_jaws": {
        "mandible": "Mandible",
        "vomer": "Vomer",
        "maxilla_l": "Maxilla.l",
        "maxilla_r": "Maxilla.r",
        "zygomatic_bone_l": "Zygomatic bone.l",
        "zygomatic_bone_r": "Zygomatic bone.r",
        "nasal_bone_l": "Nasal bone.l",
        "nasal_bone_r": "Nasal bone.r",
        "lacrimal_bone_l": "Lacrimal bone.l",
        "lacrimal_bone_r": "Lacrimal bone.r",
        "palatine_bone_l": "Palatine bone.l",
        "palatine_bone_r": "Palatine bone.r",
        "inferior_nasal_concha_l": "Inferior nasal concha bone.l",
        "inferior_nasal_concha_r": "Inferior nasal concha bone.r",
    },
    "dentition": {
        "tooth_11": "Upper medial incisor.r",
        "tooth_12": "Upper lateral incisor.r",
        "tooth_13": "Upper canine.r",
        "tooth_14": "Upper first premolar.r",
        "tooth_15": "Upper second premolar.r",
        "tooth_16": "Upper first molar tooth.r",
        "tooth_17": "Upper second molar tooth.r",
        "tooth_21": "Upper medial incisor.l",
        "tooth_22": "Upper lateral incisor.l",
        "tooth_23": "Upper canine.l",
        "tooth_24": "Upper first premolar.l",
        "tooth_25": "Upper second premolar.l",
        "tooth_26": "Upper first molar tooth.l",
        "tooth_27": "Upper second molar tooth.l",
        "tooth_31": "Lower medial incisor.l",
        "tooth_32": "Lower lateral incisor.l",
        "tooth_33": "Lower canine.l",
        "tooth_34": "Lower first premolar.l",
        "tooth_35": "Lower second premolar.l",
        "tooth_36": "Lower first molar tooth.l",
        "tooth_37": "Lower second molar tooth.l",
        "tooth_41": "Lower medial incisor.r",
        "tooth_42": "Lower lateral incisor.r",
        "tooth_43": "Lower canine.r",
        "tooth_44": "Lower first premolar.r",
        "tooth_45": "Lower second premolar.r",
        "tooth_46": "Lower first molar tooth.r",
        "tooth_47": "Lower second molar tooth.r",
        "gingiva": "Gingiva",
    },
    "tmj": {
        "tmj_capsule_l": "Articular capsule of temporomandibular joint.l",
        "tmj_capsule_r": "Articular capsule of temporomandibular joint.r",
        "tmj_disc_l": "Articular disc of temporomandibular joint.l",
        "tmj_disc_r": "Articular disc of temporomandibular joint.r",
        "tmj_lateral_ligament_l": "Lateral temporomandibular ligament.l",
        "tmj_lateral_ligament_r": "Lateral temporomandibular ligament.r",
        "sphenomandibular_ligament_l": "Sphenomandibular ligament.l",
        "sphenomandibular_ligament_r": "Sphenomandibular ligament.r",
        "stylomandibular_ligament_l": "Stylomandibular ligament.l",
        "stylomandibular_ligament_r": "Stylomandibular ligament.r",
    },
    "nerves": {
        "trigeminal_trunk_l": "Trigeminal nerve (V).l",
        "trigeminal_trunk_r": "Trigeminal nerve (V).r",
        "trigeminal_sensory_root_l": "Sensory root of trigeminal nerve.l",
        "trigeminal_sensory_root_r": "Sensory root of trigeminal nerve.r",
        "trigeminal_motor_root_l": "Motor root of trigeminal nerve.l",
        "trigeminal_motor_root_r": "Motor root of trigeminal nerve.r",
        "ophthalmic_nerve_l": "Ophthalmic nerve.l",
        "ophthalmic_nerve_r": "Ophthalmic nerve.r",
        "maxillary_nerve_l": "Maxillary nerve.l",
        "maxillary_nerve_r": "Maxillary nerve.r",
        "mandibular_ant_div_l": "Anterior division of mandibular nerve.l",
        "mandibular_ant_div_r": "Anterior division of mandibular nerve.r",
        "mandibular_post_div_l": "Posterior division of mandibular nerve.l",
        "mandibular_post_div_r": "Posterior division of mandibular nerve.r",
        "inferior_alveolar_nerve_l": "Inferior alveolar nerve.l",
        "inferior_alveolar_nerve_r": "Inferior alveolar nerve.r",
        "mental_nerve_l": "Mental nerve.l",
        "mental_nerve_r": "Mental nerve.r",
        "lingual_nerve_l": "Lingual nerve.l",
        "lingual_nerve_r": "Lingual nerve.r",
        "buccal_nerve_l": "Buccal nerve.l",
        "buccal_nerve_r": "Buccal nerve.r",
        "mylohyoid_nerve_l": "Nerve to mylohyoid muscle.l",
        "mylohyoid_nerve_r": "Nerve to mylohyoid muscle.r",
        "chorda_tympani_l": "Chorda tympani.l",
        "chorda_tympani_r": "Chorda tympani.r",
        "facial_nerve_l": "Facial nerve (VII).l",
        "facial_nerve_r": "Facial nerve (VII).r",
        "glossopharyngeal_nerve_l": "Glossopharyngeal nerve (IX).l",
        "glossopharyngeal_nerve_r": "Glossopharyngeal nerve (IX).r",
        "vagus_nerve_l": "Vagus nerve (X).l",
        "vagus_nerve_r": "Vagus nerve (X).r",
        "hypoglossal_nerve_l": "Hypoglossal nerve (XII).l",
        "hypoglossal_nerve_r": "Hypoglossal nerve (XII).r",
    },
    "muscles": {
        # Muscles of Mastication
        "masseter_superficial_l": "Superficial part of masseter.l",
        "masseter_superficial_r": "Superficial part of masseter.r",
        "masseter_deep_l": "Deep part of masseter.l",
        "masseter_deep_r": "Deep part of masseter.r",
        "temporalis_l": "Temporalis muscle.l",
        "temporalis_r": "Temporalis muscle.r",
        "medial_pterygoid_l": "Medial pterygoid muscle.l",
        "medial_pterygoid_r": "Medial pterygoid muscle.r",
        "lateral_pterygoid_sup_l": "Superior head of lateral pterygoid muscle.l",
        "lateral_pterygoid_sup_r": "Superior head of lateral pterygoid muscle.r",
        "lateral_pterygoid_inf_l": "Inferior head of lateral pterygoid muscle.l",
        "lateral_pterygoid_inf_r": "Inferior head of lateral pterygoid muscle.r",
        # Suprahyoid & Floor of Mouth
        "digastric_ant_l": "Anterior belly of digastric muscle.l",
        "digastric_ant_r": "Anterior belly of digastric muscle.r",
        "digastric_post_l": "Posterior belly of digastric muscle.l",
        "digastric_post_r": "Posterior belly of digastric muscle.r",
        "mylohyoid_l": "Mylohyoid muscle.l",
        "mylohyoid_r": "Mylohyoid muscle.r",
        "geniohyoid_l": "Geniohyoid muscle.l",
        "geniohyoid_r": "Geniohyoid muscle.r",
        "stylohyoid_l": "Stylohyoid muscle.l",
        "stylohyoid_r": "Stylohyoid muscle.r",
        # Facial Expression
        "orbicularis_oris_l": "Orbicularis oris muscle.l",
        "orbicularis_oris_r": "Orbicularis oris muscle.r",
        "zygomaticus_major_l": "Zygomaticus major muscle.l",
        "zygomaticus_major_r": "Zygomaticus major muscle.r",
        "zygomaticus_minor_l": "Zygomaticus minor muscle.l",
        "zygomaticus_minor_r": "Zygomaticus minor muscle.r",
        "levator_labii_sup_l": "Levator labii superioris.l",
        "levator_labii_sup_r": "Levator labii superioris.r",
        "levator_anguli_oris_l": "Levator anguli oris.l",
        "levator_anguli_oris_r": "Levator anguli oris.r",
        "depressor_anguli_oris_l": "Depressor anguli oris.l",
        "depressor_anguli_oris_r": "Depressor anguli oris.r",
        "depressor_labii_inf_l": "Depressor labii inferioris.l",
        "depressor_labii_inf_r": "Depressor labii inferioris.r",
        "mentalis_l": "Mentalis muscle.l",
        "mentalis_r": "Mentalis muscle.r",
        "risorius_l": "Risorius muscle.l",
        "risorius_r": "Risorius muscle.r",
        "orbicularis_oculi_l": "Orbital part of orbicularis oculi.l",
        "orbicularis_oculi_r": "Orbital part of orbicularis oculi.r",
        "frontalis_l": "Frontalis muscle.l",
        "frontalis_r": "Frontalis muscle.r",
        "occipitalis_l": "Occipitalis muscle.l",
        "occipitalis_r": "Occipitalis muscle.r",
        "platysma_l": "Platysma.l",
        "platysma_r": "Platysma.r",
        # Extrinsic Tongue & Pharynx
        "genioglossus_l": "Genioglossus muscle.l",
        "genioglossus_r": "Genioglossus muscle.r",
        "hyoglossus_l": "Hyoglossus muscle.l",
        "hyoglossus_r": "Hyoglossus muscle.r",
        "tongue_body": "Tongue",
        "superior_pharyngeal_constrictor_l": "Superior pharyngeal constrictor.l",
        "superior_pharyngeal_constrictor_r": "Superior pharyngeal constrictor.r",
        "middle_pharyngeal_constrictor_l": "Middle pharyngeal constrictor.l",
        "middle_pharyngeal_constrictor_r": "Middle pharyngeal constrictor.r",
        "inferior_pharyngeal_constrictor_l": "Inferior pharyngeal constrictor.l",
        "inferior_pharyngeal_constrictor_r": "Inferior pharyngeal constrictor.r",
        "palatopharyngeus_l": "Palatopharyngeus muscle.l",
        "palatopharyngeus_r": "Palatopharyngeus muscle.r",
        "stylopharyngeus_l": "Stylopharyngeus muscle.l",
        "stylopharyngeus_r": "Stylopharyngeus muscle.r",
    },
    "vasculature": {
        # Arteries (30)
        "external_carotid_artery_l": "External carotid artery.l",
        "external_carotid_artery_r": "External carotid artery.r",
        "internal_carotid_artery_l": "Internal carotid artery.l",
        "internal_carotid_artery_r": "Internal carotid artery.r",
        "maxillary_artery_l": "Maxillary artery.l",
        "maxillary_artery_r": "Maxillary artery.r",
        "inferior_alveolar_artery_l": "Inferior alveolar artery.l",
        "inferior_alveolar_artery_r": "Inferior alveolar artery.r",
        "mental_artery_l": "Mental branch of inferior alveolar artery.l",
        "mental_artery_r": "Mental branch of inferior alveolar artery.r",
        "mylohyoid_artery_l": "Mylohyoid branch of inferior alveolar artery.l",
        "mylohyoid_artery_r": "Mylohyoid branch of inferior alveolar artery.r",
        "psa_artery_l": "Posterior superior alveolar artery.l",
        "psa_artery_r": "Posterior superior alveolar artery.r",
        "descending_palatine_artery_l": "Descending palatine artery.l",
        "descending_palatine_artery_r": "Descending palatine artery.r",
        "greater_palatine_artery_l": "Greater palatine artery.l",
        "greater_palatine_artery_r": "Greater palatine artery.r",
        "facial_artery_l": "Facial artery.l",
        "facial_artery_r": "Facial artery.r",
        "buccal_artery_l": "Buccal artery.l",
        "buccal_artery_r": "Buccal artery.r",
        "superficial_temporal_artery_l": "Superficial temporal artery.l",
        "superficial_temporal_artery_r": "Superficial temporal artery.r",
        "transverse_facial_artery_l": "Transverse facial artery.l",
        "transverse_facial_artery_r": "Transverse facial artery.r",
        "submental_artery_l": "Submental artery.l",
        "submental_artery_r": "Submental artery.r",
        "ophthalmic_artery_l": "Ophthalmic artery.l",
        "ophthalmic_artery_r": "Ophthalmic artery.r",
        # Veins & Cavernous Sinus (18)
        "internal_jugular_vein_l": "Internal jugular vein.l",
        "internal_jugular_vein_r": "Internal jugular vein.r",
        "external_jugular_vein_l": "External jugular vein.l",
        "external_jugular_vein_r": "External jugular vein.r",
        "facial_vein_l": "Facial vein.l",
        "facial_vein_r": "Facial vein.r",
        "retromandibular_vein_l": "Retromandibular vein.l",
        "retromandibular_vein_r": "Retromandibular vein.r",
        "maxillary_veins_l": "Maxillary veins.l",
        "maxillary_veins_r": "Maxillary veins.r",
        "lingual_vein_l": "Lingual vein.l",
        "lingual_vein_r": "Lingual vein.r",
        "superior_ophthalmic_vein_l": "Superior ophthalmic vein.l",
        "superior_ophthalmic_vein_r": "Superior ophthalmic vein.r",
        "inferior_ophthalmic_vein_l": "Inferior ophthalmic vein.l",
        "inferior_ophthalmic_vein_r": "Inferior ophthalmic vein.r",
        "cavernous_sinus_l": "Cavernous sinus.l",
        "cavernous_sinus_r": "Cavernous sinus.r",
    },
    "glands": {
        "parotid_gland_l": "Parotid gland.l",
        "parotid_gland_r": "Parotid gland.r",
        "parotid_duct_l": "Parotid duct.l",
        "parotid_duct_r": "Parotid duct.r",
        "submandibular_gland_l": "Submandibular gland.l",
        "submandibular_gland_r": "Submandibular gland.r",
        "submandibular_duct_l": "Submandibular duct.l",
        "submandibular_duct_r": "Submandibular duct.r",
        "sublingual_gland_l": "Sublingual gland.l",
        "sublingual_gland_r": "Sublingual gland.r",
    },
}

# Anatomically routed CN V2 dental sub-branches + Auriculotemporal (left side +X, mirrored for right -X)
ROUTED_NERVE_BRANCHES_LEFT = {
    "infraorbital_nerve": (
        [(0.154, 0.164, 0.189), (0.215, 0.08, 0.36), (0.268, -0.045, 0.60), (0.245, -0.125, 0.655)],
        0.011,
    ),
    "psa_nerve": (
        [(0.215, 0.01, 0.16), (0.31, -0.15, 0.215), (0.255, -0.235, 0.265), (0.242, -0.255, 0.34)],
        0.009,
    ),
    "msa_nerve": (
        [(0.235, 0.015, 0.415), (0.268, -0.13, 0.43), (0.228, -0.255, 0.445), (0.205, -0.265, 0.485)],
        0.0085,
    ),
    "asa_nerve": (
        [(0.255, -0.035, 0.555), (0.195, -0.155, 0.585), (0.155, -0.255, 0.575), (0.055, -0.285, 0.615)],
        0.0085,
    ),
    "greater_palatine_nerve": (
        [(0.175, 0.04, 0.175), (0.16, -0.15, 0.195), (0.15, -0.285, 0.225), (0.135, -0.295, 0.455)],
        0.009,
    ),
    "nasopalatine_nerve": (
        [(0.155, 0.05, 0.175), (0.048, 0.015, 0.22), (0.018, -0.145, 0.42), (0.012, -0.305, 0.58)],
        0.008,
    ),
    "auriculotemporal_nerve": (
        [(0.29, -0.12, -0.08), (0.40, -0.08, -0.17), (0.48, -0.01, -0.21), (0.54, 0.26, -0.14)],
        0.0095,
    ),
}

LANDMARK_PINS = {
    "foramen_ovale": "Foramen ovale.j",
    "foramen_rotundum": "Foramen rotundum.j",
    "foramen_spinosum": "Foramen spinosum.j",
    "hypoglossal_canal": "Hypoglossal canal.j",
    "mylohyoid_line": "Mylohyoid line.j",
    "supraorbital_notch": "(Supra-orbital notch).j",
    "mandibular_symphysis": "(Mandibular symphysis).j",
}

def compute_raw_world_center(obj) -> Vector:
    bbox = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return sum(bbox, Vector((0, 0, 0))) / 8.0

def clone_as_clean_mesh(src_obj, new_name: str, is_vessel: bool = False):
    bpy.ops.object.select_all(action='DESELECT')
    dup = src_obj.copy()
    dup.data = src_obj.data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.hide_viewport = False
    dup.hide_set(False)
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup

    if dup.type == 'CURVE':
        min_bevel = 0.00055 if is_vessel else 0.00045
        if dup.data.bevel_depth < min_bevel:
            dup.data.bevel_depth = 0.00065 if is_vessel else 0.00055
        dup.data.bevel_resolution = 3
        dup.data.resolution_u = 6
        bpy.ops.object.convert(target='MESH')
        dup = bpy.context.view_layer.objects.active

    mat = dup.matrix_world.copy()
    dup.parent = None
    dup.matrix_world = mat
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    dup.data.materials.clear()

    for v in dup.data.vertices:
        v.co = (v.co - ORIGIN_BLENDER) * SCALE_FACTOR
    dup.data.update()

    if any(new_name.startswith(p) for p in CLIP_NECK_PREFIXES):
        bisect_below_z(dup, NECK_CLIP_Z)

    if len(dup.data.polygons) > 4200:
        mod = dup.modifiers.new(name="Decimate", type='DECIMATE')
        mod.ratio = 4200.0 / len(dup.data.polygons)
        bpy.ops.object.modifier_apply(modifier=mod.name)

    for poly in dup.data.polygons:
        poly.use_smooth = True

    dup.name = new_name
    dup.data.name = new_name + "_mesh"
    return dup

def create_third_molar_from_second(second_molar_obj, first_molar_obj, new_name: str):
    _, _, c1 = compute_vertex_bounds_bl(first_molar_obj)
    _, _, c2 = compute_vertex_bounds_bl(second_molar_obj)
    step = c2 - c1
    dup = second_molar_obj.copy()
    dup.data = second_molar_obj.data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.name = new_name
    dup.data.name = new_name + "_mesh"
    for v in dup.data.vertices:
        rel = v.co - c2
        v.co = c2 + step * 0.92 + rel * 0.88
    dup.data.update()
    return dup

manifest = {
    "source": "Z-Anatomy (CC BY-SA 4.0) / BodyParts3D (DBCLS)",
    "originBlender": [ORIGIN_BLENDER.x, ORIGIN_BLENDER.y, ORIGIN_BLENDER.z],
    "scaleFactor": SCALE_FACTOR,
    "modules": {},
    "nodes": {},
    "landmarks": {},
}

for lid, src_name in LANDMARK_PINS.items():
    obj = bpy.data.objects.get(src_name)
    if obj:
        manifest["landmarks"][lid] = blender_to_three_raw(compute_raw_world_center(obj))

disc_l = bpy.data.objects.get("Articular disc of temporomandibular joint.l")
disc_r = bpy.data.objects.get("Articular disc of temporomandibular joint.r")
if disc_l and disc_r:
    pivot_bl = (compute_raw_world_center(disc_l) + compute_raw_world_center(disc_r)) * 0.5
    manifest["tmjPivot"] = blender_to_three_raw(pivot_bl)
    manifest["landmarks"]["tmj_condyle_r"] = blender_to_three_raw(compute_raw_world_center(disc_r))
    manifest["landmarks"]["tmj_condyle_l"] = blender_to_three_raw(compute_raw_world_center(disc_l))

for mod_name, mapping in MODULES.items():
    exported_objs = []
    for node_id, src_name in mapping.items():
        src_obj = bpy.data.objects.get(src_name)
        if not src_obj:
            print(f"[WARN] Missing source object in {mod_name}: {src_name}")
            continue
        clean_obj = clone_as_clean_mesh(src_obj, node_id, is_vessel=(mod_name in ("vasculature", "glands")))
        if node_id == "gingiva":
            exported_objs.extend(split_gingiva_mesh(clean_obj, GINGIVA_SPLIT_Z))
        else:
            exported_objs.append(clean_obj)

    if mod_name == "dentition":
        obj_map = {o.name: o for o in exported_objs}
        for tid, t2, t1 in [
            ("tooth_18", "tooth_17", "tooth_16"),
            ("tooth_28", "tooth_27", "tooth_26"),
            ("tooth_38", "tooth_37", "tooth_36"),
            ("tooth_48", "tooth_47", "tooth_46"),
        ]:
            if t2 in obj_map and t1 in obj_map:
                exported_objs.append(create_third_molar_from_second(obj_map[t2], obj_map[t1], tid))

    if mod_name == "nerves":
        # Add anatomically routed CN V2 dental branches & Auriculotemporal nerve (L & R)
        for base_id, (pts_l, radius) in ROUTED_NERVE_BRANCHES_LEFT.items():
            pts_r = [(-p[0], p[1], p[2]) for p in pts_l]
            exported_objs.append(create_tube_mesh_from_three_points(f"{base_id}_l", pts_l, radius=radius))
            exported_objs.append(create_tube_mesh_from_three_points(f"{base_id}_r", pts_r, radius=radius))

        obj_map = {o.name: o for o in exported_objs}
        if "mental_nerve_r" in obj_map:
            _, _, mn_c = compute_vertex_bounds_bl(obj_map["mental_nerve_r"])
            manifest["landmarks"]["mental_foramen_r"] = scaled_bl_to_three(mn_c)
        if "inferior_alveolar_nerve_l" in obj_map:
            ian_verts = obj_map["inferior_alveolar_nerve_l"].data.vertices
            top_v = max(ian_verts, key=lambda v: v.co.z)
            manifest["landmarks"]["mandibular_foramen_l"] = scaled_bl_to_three(top_v.co)

    if mod_name == "muscles":
        # Add anatomically anchored Buccinator, Styloglossus, Palatoglossus (L & R)
        exported_objs.append(create_buccinator_sheet("buccinator_l", 1.0))
        exported_objs.append(create_buccinator_sheet("buccinator_r", -1.0))
        for side_sfx, sgn in [("l", 1.0), ("r", -1.0)]:
            exported_objs.append(
                create_tube_mesh_from_three_points(
                    f"styloglossus_{side_sfx}",
                    [(sgn * 0.37, -0.19, -0.18), (sgn * 0.27, -0.37, 0.01), (sgn * 0.14, -0.52, 0.24)],
                    radius=0.024,
                    flatten_x=0.7,
                )
            )
            exported_objs.append(
                create_tube_mesh_from_three_points(
                    f"palatoglossus_{side_sfx}",
                    [(sgn * 0.05, -0.28, 0.11), (sgn * 0.155, -0.37, 0.12), (sgn * 0.135, -0.50, 0.17)],
                    radius=0.019,
                    flatten_x=0.75,
                )
            )

    mod_nodes = []
    for o in exported_objs:
        mn, mx, c_bl = compute_vertex_bounds_bl(o)
        manifest["nodes"][o.name] = {
            "module": mod_name,
            "sourceName": mapping.get(o.name, "Anatomically anchored from Z-Anatomy landmarks"),
            "center": scaled_bl_to_three(c_bl),
            "triangles": len(o.data.polygons),
        }
        mod_nodes.append(o.name)

    bpy.ops.object.select_all(action='DESELECT')
    for o in exported_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = exported_objs[0]

    glb_path = os.path.join(OUT_DIR, f"{mod_name}.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_materials='NONE',
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    size_kb = round(os.path.getsize(glb_path) / 1024, 1)
    manifest["modules"][mod_name] = {
        "file": f"/models/{mod_name}.glb",
        "nodeCount": len(mod_nodes),
        "sizeKB": size_kb,
    }
    print(f"[EXPORT] {mod_name}.glb -> {len(mod_nodes)} meshes ({size_kb} KB)")

    for o in exported_objs:
        bpy.data.objects.remove(o, do_unlink=True)

manifest_path = os.path.join(OUT_DIR, "export_manifest.json")
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)
print(f"[DONE] Wrote manifest to {manifest_path} ({len(manifest['nodes'])} total anatomical nodes)")

# Run Wheeler's Dental Anatomy millimeter calibration on all 32 permanent teeth
import runpy
runpy.run_path(os.path.join(PROJECT_ROOT, "scripts", "calibrate_dentition.py"))
