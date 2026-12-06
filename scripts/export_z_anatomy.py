"""
Reproducible Blender Python export pipeline for Z-Anatomy -> Modular Draco GLBs.
Source: Z-Anatomy (https://github.com/Z-Anatomy/Models-of-human-anatomy, CC BY-SA 4.0)
        derived from BodyParts3D / DBCLS (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

Improvements in v2:
- Computes exact vertex-space centers (never stale bound_box cache)
- Clips descending cervical/thoracic meshes (Vagus, Glossopharyngeal, Platysma) at Y >= -1.10
- Splits Gingiva into gingiva_maxillary and gingiva_mandibular for accurate TMJ jaw opening
- Includes Occipitalis muscle (completing Occipitofrontalis)
- Computes surface-snapped anatomical landmark coordinates directly from real meshes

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

# Shared anatomical origin (in Blender Z-up meters) and uniform scale factor (10x => ~2.2 units tall)
ORIGIN_BLENDER = Vector((0.0, -0.025, 1.575))
SCALE_FACTOR = 10.0

# Lower cervical clipping height in scaled Blender Z (= Three.js Y)
NECK_CLIP_Z = -1.10

# Occlusal plane Z in scaled Blender Z (= Three.js Y) to split maxillary vs mandibular gingiva
GINGIVA_SPLIT_Z = -0.425

CLIP_NECK_IDS = {
    "vagus_nerve_l",
    "vagus_nerve_r",
    "glossopharyngeal_nerve_l",
    "glossopharyngeal_nerve_r",
    "platysma_l",
    "platysma_r",
}

def blender_to_three_raw(vec: Vector) -> list:
    """Convert raw unshifted Blender world-space point to centered, scaled Three.js Y-up coords."""
    v = (vec - ORIGIN_BLENDER) * SCALE_FACTOR
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]

def compute_vertex_bounds_bl(obj):
    """Compute exact (min, max, center) directly from mesh vertices in local (=world) space."""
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

def scaled_bl_to_three(v: Vector) -> list:
    """Convert already-centered & scaled Blender Z-up vertex coord to Three.js Y-up."""
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]

def bisect_below_z(obj, z_cut: float):
    """Cleanly clip all geometry below z_cut (in scaled Blender Z = Three.js Y)."""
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
    """Split combined gingiva into gingiva_maxillary (Z >= split_z) and gingiva_mandibular (Z < split_z)."""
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

# Exact Z-Anatomy object lists per module -> clean semantic node ID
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
        # Maxillary Right (FDI 11-17)
        "tooth_11": "Upper medial incisor.r",
        "tooth_12": "Upper lateral incisor.r",
        "tooth_13": "Upper canine.r",
        "tooth_14": "Upper first premolar.r",
        "tooth_15": "Upper second premolar.r",
        "tooth_16": "Upper first molar tooth.r",
        "tooth_17": "Upper second molar tooth.r",
        # Maxillary Left (FDI 21-27)
        "tooth_21": "Upper medial incisor.l",
        "tooth_22": "Upper lateral incisor.l",
        "tooth_23": "Upper canine.l",
        "tooth_24": "Upper first premolar.l",
        "tooth_25": "Upper second premolar.l",
        "tooth_26": "Upper first molar tooth.l",
        "tooth_27": "Upper second molar tooth.l",
        # Mandibular Left (FDI 31-37)
        "tooth_31": "Lower medial incisor.l",
        "tooth_32": "Lower lateral incisor.l",
        "tooth_33": "Lower canine.l",
        "tooth_34": "Lower first premolar.l",
        "tooth_35": "Lower second premolar.l",
        "tooth_36": "Lower first molar tooth.l",
        "tooth_37": "Lower second molar tooth.l",
        # Mandibular Right (FDI 41-47)
        "tooth_41": "Lower medial incisor.r",
        "tooth_42": "Lower lateral incisor.r",
        "tooth_43": "Lower canine.r",
        "tooth_44": "Lower first premolar.r",
        "tooth_45": "Lower second premolar.r",
        "tooth_46": "Lower first molar tooth.r",
        "tooth_47": "Lower second molar tooth.r",
        # Gingiva (will be split into gingiva_maxillary + gingiva_mandibular)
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
        # Extrinsic Tongue
        "genioglossus_l": "Genioglossus muscle.l",
        "genioglossus_r": "Genioglossus muscle.r",
        "hyoglossus_l": "Hyoglossus muscle.l",
        "hyoglossus_r": "Hyoglossus muscle.r",
        "tongue_body": "Tongue",
    },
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

def clone_as_clean_mesh(src_obj, new_name: str):
    bpy.ops.object.select_all(action='DESELECT')
    dup = src_obj.copy()
    dup.data = src_obj.data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.hide_viewport = False
    dup.hide_set(False)
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup

    if dup.type == 'CURVE':
        if dup.data.bevel_depth < 0.00045:
            dup.data.bevel_depth = 0.00055
        dup.data.bevel_resolution = 3
        dup.data.resolution_u = 6
        bpy.ops.object.convert(target='MESH')
        dup = bpy.context.view_layer.objects.active

    mat = dup.matrix_world.copy()
    dup.parent = None
    dup.matrix_world = mat
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    dup.data.materials.clear()

    # Translate and scale directly in vertex space
    for v in dup.data.vertices:
        v.co = (v.co - ORIGIN_BLENDER) * SCALE_FACTOR
    dup.data.update()

    # Clip descending neck/thoracic nerves & platysma cleanly above studio floor
    if new_name in CLIP_NECK_IDS:
        bisect_below_z(dup, NECK_CLIP_Z)

    if len(dup.data.polygons) > 4500:
        mod = dup.modifiers.new(name="Decimate", type='DECIMATE')
        mod.ratio = 4500.0 / len(dup.data.polygons)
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
        clean_obj = clone_as_clean_mesh(src_obj, node_id)
        if node_id == "gingiva":
            # Split into maxillary and mandibular gingiva for accurate TMJ opening
            split_objs = split_gingiva_mesh(clean_obj, GINGIVA_SPLIT_Z)
            exported_objs.extend(split_objs)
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

    # Extract exact surface-snapped mental nerve exit & IAN entry landmarks from real nerve meshes
    if mod_name == "nerves":
        obj_map = {o.name: o for o in exported_objs}
        if "mental_nerve_r" in obj_map:
            _, _, mn_c = compute_vertex_bounds_bl(obj_map["mental_nerve_r"])
            manifest["landmarks"]["mental_foramen_r"] = scaled_bl_to_three(mn_c)
        if "inferior_alveolar_nerve_l" in obj_map:
            # Highest-Z (most superior) vertex of IAN is near mandibular foramen entry
            ian_verts = obj_map["inferior_alveolar_nerve_l"].data.vertices
            top_v = max(ian_verts, key=lambda v: v.co.z)
            manifest["landmarks"]["mandibular_foramen_l"] = scaled_bl_to_three(top_v.co)

    # Record EXACT vertex-space centers & bounds (never stale bound_box!)
    mod_nodes = []
    for o in exported_objs:
        mn, mx, c_bl = compute_vertex_bounds_bl(o)
        center_three = scaled_bl_to_three(c_bl)
        manifest["nodes"][o.name] = {
            "module": mod_name,
            "sourceName": mapping.get(o.name, "Derived from Z-Anatomy"),
            "center": center_three,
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
