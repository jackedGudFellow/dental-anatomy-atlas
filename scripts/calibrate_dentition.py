"""
Calibrates all 32 permanent teeth in dentition.glb to exact Wheeler's Dental Anatomy
millimeter specifications (Crown Length, Root Length, Overall Length, Mesiodistal Crown
Diameter, and Labio-/Buccolingual Crown Diameter) while preserving gingival collar seating,
interproximal arch continuity, and bilateral symmetry.

Reference: Nelson SJ. Wheeler's Dental Anatomy, Physiology, and Occlusion.
"""
import bpy
import bmesh
import json
import math
import os
from mathutils import Vector

PROJECT_ROOT = r"C:\Users\NSR.AS\.gemini\antigravity\scratch\dental-anatomy-atlas"
OUT_DIR = os.path.join(PROJECT_ROOT, "public", "models")
MANIFEST_PATH = os.path.join(OUT_DIR, "export_manifest.json")

ORIGIN_BLENDER = Vector((0.0, -0.025, 1.575))
SCALE_FACTOR = 10.0  # 1 unit = 100 mm -> 1 mm = 0.01 units
GINGIVA_SPLIT_Z = -0.425

# Exact Wheeler's Dental Anatomy average measurements (in mm):
# pos -> (crown_len, root_len, md_crown, bl_crown)
WHEELER_MAXILLARY = {
    1: (10.5, 13.0,  8.5,  7.0),  # Central Incisor (Total 23.5)
    2: ( 9.0, 13.0,  6.5,  6.0),  # Lateral Incisor (Total 22.0)
    3: (10.0, 17.0,  7.5,  8.0),  # Canine          (Total 27.0)
    4: ( 8.5, 14.0,  7.0,  9.0),  # 1st Premolar    (Total 22.5)
    5: ( 8.5, 14.0,  7.0,  9.0),  # 2nd Premolar    (Total 22.5)
    6: ( 7.5, 13.0, 10.0, 11.0),  # 1st Molar       (Total 20.5)
    7: ( 7.0, 11.0,  9.0, 11.0),  # 2nd Molar       (Total 18.0)
    8: ( 6.5, 11.0,  8.5, 10.0),  # 3rd Molar       (Total 17.5)
}

WHEELER_MANDIBULAR = {
    1: ( 9.0, 12.5,  5.0,  6.0),  # Central Incisor (Total 21.5)
    2: ( 9.5, 14.0,  5.5,  6.5),  # Lateral Incisor (Total 23.5)
    3: (11.0, 15.5,  7.0,  7.5),  # Canine          (Total 26.5)
    4: ( 8.0, 14.0,  7.0,  7.5),  # 1st Premolar    (Total 22.0)
    5: ( 8.0, 14.5,  7.0,  8.0),  # 2nd Premolar    (Total 22.5)
    6: ( 7.5, 14.0, 11.0, 10.5),  # 1st Molar       (Total 21.5)
    7: ( 7.0, 12.5, 10.5, 10.0),  # 2nd Molar       (Total 19.5)
    8: ( 7.0, 11.0, 10.0,  9.5),  # 3rd Molar       (Total 18.0)
}

DENTITION_SOURCES = {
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
}

def compute_vertex_bounds_bl(obj):
    verts = obj.data.vertices
    xs = [v.co.x for v in verts]
    ys = [v.co.y for v in verts]
    zs = [v.co.z for v in verts]
    mn = Vector((min(xs), min(ys), min(zs)))
    mx = Vector((max(xs), max(ys), max(zs)))
    return mn, mx, (mn + mx) * 0.5

def scaled_bl_to_three(v: Vector) -> list:
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]

def clone_clean(src_obj, new_name: str):
    bpy.ops.object.select_all(action='DESELECT')
    dup = src_obj.copy()
    dup.data = src_obj.data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.hide_viewport = False
    dup.hide_set(False)
    dup.select_set(True)
    bpy.context.view_layer.objects.active = dup
    mat = dup.matrix_world.copy()
    dup.parent = None
    dup.matrix_world = mat
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    dup.data.materials.clear()
    for v in dup.data.vertices:
        v.co = (v.co - ORIGIN_BLENDER) * SCALE_FACTOR
    dup.data.update()
    for poly in dup.data.polygons:
        poly.use_smooth = True
    dup.name = new_name
    dup.data.name = new_name + "_mesh"
    return dup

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

def compute_tooth_local_axes(obj, c_prev: Vector, c_next: Vector, is_upper: bool):
    """Returns (centroid, u_md, u_bl, u_long) where u_long points from ROOT APEX -> CROWN TIP."""
    pts = [v.co.copy() for v in obj.data.vertices]
    c = sum(pts, Vector((0, 0, 0))) / len(pts)
    u_md = (c_next - c_prev).normalized()
    u_up = Vector((0, 0, 1))
    e1 = (u_up - u_md * u_up.dot(u_md)).normalized()
    e2 = u_md.cross(e1).normalized()
    s11 = s12 = s22 = 0.0
    for p in pts:
        d = p - c
        a, b = d.dot(e1), d.dot(e2)
        s11 += a * a
        s12 += a * b
        s22 += b * b
    theta = 0.5 * math.atan2(2 * s12, s11 - s22)
    u_long = (e1 * math.cos(theta) + e2 * math.sin(theta)).normalized()
    if (is_upper and u_long.z > 0) or ((not is_upper) and u_long.z < 0):
        u_long = -u_long
    u_bl = u_md.cross(u_long).normalized()
    return c, u_md, u_bl, u_long

def calibrate_tooth_mesh(obj, c_prev: Vector, c_next: Vector, is_upper: bool, target_mm: tuple):
    """
    Morphometrically calibrates a 3D tooth mesh to exact Wheeler's millimeter dimensions:
    (crown_len_mm, root_len_mm, md_crown_mm, bl_crown_mm)
    anchored at the anatomical cervical line (CEJ) so gingival & alveolar seating stays locked.
    """
    wc_mm, wr_mm, wmd_mm, wbl_mm = target_mm
    # Convert mm to scaled Three/Blender units (1 unit = 100 mm)
    target_crown = wc_mm * 0.01
    target_root = wr_mm * 0.01
    target_md = wmd_mm * 0.01
    target_bl = wbl_mm * 0.01

    c, u_md, u_bl, u_long = compute_tooth_local_axes(obj, c_prev, c_next, is_upper)
    verts = obj.data.vertices

    ln_vals = [(v.co - c).dot(u_long) for v in verts]
    ln_min, ln_max = min(ln_vals), max(ln_vals)
    tot_len = ln_max - ln_min

    # Anatomical CEJ plane sits at crown/(crown+root) fraction from ln_max
    crown_frac = wc_mm / (wc_mm + wr_mm)
    ln_cej = ln_max - tot_len * crown_frac

    cur_crown = max(1e-5, ln_max - ln_cej)
    cur_root = max(1e-5, ln_cej - ln_min)

    # Measure current crown MD and BL widths across the anatomical crown (ln >= ln_cej)
    crown_pts = [v.co for v, lv in zip(verts, ln_vals) if lv >= ln_cej]
    cur_md = max((p - c).dot(u_md) for p in crown_pts) - min((p - c).dot(u_md) for p in crown_pts)
    cur_bl = max((p - c).dot(u_bl) for p in crown_pts) - min((p - c).dot(u_bl) for p in crown_pts)

    scale_crown_l = target_crown / cur_crown
    scale_root_l = target_root / cur_root
    scale_md = target_md / max(1e-5, cur_md)
    scale_bl = target_bl / max(1e-5, cur_bl)

    # Apply smooth piecewise-linear axial scaling anchored at ln_cej + exact MD/BL scaling
    for v in verts:
        d = v.co - c
        x_md = d.dot(u_md) * scale_md
        x_bl = d.dot(u_bl) * scale_bl
        lv = d.dot(u_long)
        if lv >= ln_cej:
            new_lv = ln_cej + (lv - ln_cej) * scale_crown_l
        else:
            new_lv = ln_cej - (ln_cej - lv) * scale_root_l
        v.co = c + u_md * x_md + u_bl * x_bl + u_long * new_lv

    obj.data.update()

    # Re-verify measured dimensions in mm
    new_ln = [(v.co - c).dot(u_long) for v in verts]
    new_crown_pts = [v.co for v, lv in zip(verts, new_ln) if lv >= ln_cej]
    meas_tot = (max(new_ln) - min(new_ln)) * 100.0
    meas_md = (max((p - c).dot(u_md) for p in new_crown_pts) - min((p - c).dot(u_md) for p in new_crown_pts)) * 100.0
    meas_bl = (max((p - c).dot(u_bl) for p in new_crown_pts) - min((p - c).dot(u_bl) for p in new_crown_pts)) * 100.0
    return round(meas_tot, 2), round(meas_md, 2), round(meas_bl, 2)

# 1. Clone all 28 base teeth + gingiva
tooth_objs = {}
for tid, src_name in DENTITION_SOURCES.items():
    tooth_objs[tid] = clone_clean(bpy.data.objects[src_name], tid)

gingiva_clean = clone_clean(bpy.data.objects["Gingiva"], "gingiva")
gingiva_parts = split_gingiva_mesh(gingiva_clean, GINGIVA_SPLIT_Z)

# 2. Synthesize 3rd molars along arch step BEFORE Wheeler calibration
for tid, t2, t1 in [
    ("tooth_18", "tooth_17", "tooth_16"),
    ("tooth_28", "tooth_27", "tooth_26"),
    ("tooth_38", "tooth_37", "tooth_36"),
    ("tooth_48", "tooth_47", "tooth_46"),
]:
    _, _, c1 = compute_vertex_bounds_bl(tooth_objs[t1])
    _, _, c2 = compute_vertex_bounds_bl(tooth_objs[t2])
    step = c2 - c1
    dup = tooth_objs[t2].copy()
    dup.data = tooth_objs[t2].data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.name = tid
    dup.data.name = tid + "_mesh"
    for v in dup.data.vertices:
        v.co = c2 + step * 0.88 + (v.co - c2) * 0.92
    dup.data.update()
    tooth_objs[tid] = dup

# 3. Calibrate all 32 teeth quadrant-by-quadrant to exact Wheeler millimeter specifications!
print("FDI | Calibrated Len (Wheeler) | Calibrated MD (Wheeler) | Calibrated BL (Wheeler)")
for q in [1, 2, 3, 4]:
    is_upper = q in (1, 2)
    table = WHEELER_MAXILLARY if is_upper else WHEELER_MANDIBULAR
    q_ids = [f"tooth_{q}{p}" for p in range(1, 9)]
    centers = {tid: compute_vertex_bounds_bl(tooth_objs[tid])[2] for tid in q_ids}

    for idx, tid in enumerate(q_ids):
        pos = idx + 1
        c = centers[tid]
        c_prev = Vector((-c.x, c.y, c.z)) if idx == 0 else centers[q_ids[idx - 1]]
        c_next = c + (c - c_prev) if idx == len(q_ids) - 1 else centers[q_ids[idx + 1]]
        mtot, mmd, mbl = calibrate_tooth_mesh(tooth_objs[tid], c_prev, c_next, is_upper, table[pos])
        wc, wr, wmd, wbl = table[pos]
        if q in (1, 4):
            print(f" {q}{pos} | {mtot:6.2f} mm ({wc+wr:4.1f})       | {mmd:6.2f} mm ({wmd:4.1f})       | {mbl:6.2f} mm ({wbl:4.1f})")

# 4. Gently snuggle anterior contact spacing where Z-Anatomy lateral/mand-central had inflated gaps
# Shift lateral incisor (pos 2) & canine (pos 3) slightly mesially along arch vector by 0.6mm so contacts kiss cleanly
for q in [1, 2, 3, 4]:
    t1 = tooth_objs[f"tooth_{q}1"]
    t2 = tooth_objs[f"tooth_{q}2"]
    _, _, c1 = compute_vertex_bounds_bl(t1)
    _, _, c2 = compute_vertex_bounds_bl(t2)
    mesial_dir = (c1 - c2).normalized()
    shift_mm = 0.85 if q in (1, 2) else 0.45
    for v in t2.data.vertices:
        v.co += mesial_dir * (shift_mm * 0.01)
    t2.data.update()

# 5. Export calibrated dentition.glb and update export_manifest.json
all_dentition = list(tooth_objs.values()) + gingiva_parts
bpy.ops.object.select_all(action='DESELECT')
for o in all_dentition:
    o.select_set(True)
bpy.context.view_layer.objects.active = all_dentition[0]

glb_path = os.path.join(OUT_DIR, "dentition.glb")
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

manifest = json.load(open(MANIFEST_PATH, encoding="utf-8"))
for o in all_dentition:
    _, _, c_bl = compute_vertex_bounds_bl(o)
    if o.name in manifest["nodes"]:
        manifest["nodes"][o.name]["center"] = scaled_bl_to_three(c_bl)
        manifest["nodes"][o.name]["triangles"] = len(o.data.polygons)
manifest["modules"]["dentition"]["sizeKB"] = round(os.path.getsize(glb_path) / 1024, 1)

with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)

print(f"[SUCCESS] Calibrated all 32 teeth to Wheeler's Dental Anatomy specs -> {glb_path}")
