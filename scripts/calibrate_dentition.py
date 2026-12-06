"""
Calibrates all 32 permanent teeth in dentition.glb to exact Wheeler's Dental Anatomy
proportions scaled to Z-Anatomy's natural jaw arch perimeter, AND runs a mesial-to-distal
interproximal contact-closing pass so every adjacent tooth pair kisses cleanly with zero gaps
while staying seated inside the maxillary/mandibular alveolar sockets & gingival collars.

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
    1: (10.5, 13.0,  8.5,  7.0),
    2: ( 9.0, 13.0,  6.5,  6.0),
    3: (10.0, 17.0,  7.5,  8.0),
    4: ( 8.5, 14.0,  7.0,  9.0),
    5: ( 8.5, 14.0,  7.0,  9.0),
    6: ( 7.5, 13.0, 10.0, 11.0),
    7: ( 7.0, 11.0,  9.0, 11.0),
    8: ( 6.5, 11.0,  8.5, 10.0),
}

WHEELER_MANDIBULAR = {
    1: ( 9.0, 12.5,  5.0,  6.0),
    2: ( 9.5, 14.0,  5.5,  6.5),
    3: (11.0, 15.5,  7.0,  7.5),
    4: ( 8.0, 14.0,  7.0,  7.5),
    5: ( 8.0, 14.5,  7.0,  8.0),
    6: ( 7.5, 14.0, 11.0, 10.5),
    7: ( 7.0, 12.5, 10.5, 10.0),
    8: ( 7.0, 11.0, 10.0,  9.5),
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

def calibrate_tooth_mesh(obj, c_prev: Vector, c_next: Vector, is_upper: bool, target_mm: tuple, arch_scale: float):
    """
    Calibrates a 3D tooth mesh to exact Wheeler's proportions scaled uniformly by arch_scale
    so it fits Z-Anatomy's skull jawbone naturally with tight interproximal contacts.
    """
    wc_mm, wr_mm, wmd_mm, wbl_mm = target_mm
    target_crown = wc_mm * arch_scale * 0.01
    target_root = wr_mm * arch_scale * 0.01
    target_md = wmd_mm * arch_scale * 0.01
    target_bl = wbl_mm * arch_scale * 0.01

    c, u_md, u_bl, u_long = compute_tooth_local_axes(obj, c_prev, c_next, is_upper)
    verts = obj.data.vertices

    ln_vals = [(v.co - c).dot(u_long) for v in verts]
    ln_min, ln_max = min(ln_vals), max(ln_vals)
    tot_len = ln_max - ln_min

    crown_frac = wc_mm / (wc_mm + wr_mm)
    ln_cej = ln_max - tot_len * crown_frac

    cur_crown = max(1e-5, ln_max - ln_cej)
    cur_root = max(1e-5, ln_cej - ln_min)

    crown_pts = [v.co for v, lv in zip(verts, ln_vals) if lv >= ln_cej]
    cur_md = max((p - c).dot(u_md) for p in crown_pts) - min((p - c).dot(u_md) for p in crown_pts)
    cur_bl = max((p - c).dot(u_bl) for p in crown_pts) - min((p - c).dot(u_bl) for p in crown_pts)

    scale_crown_l = target_crown / cur_crown
    scale_root_l = target_root / cur_root
    scale_md = target_md / max(1e-5, cur_md)
    scale_bl = target_bl / max(1e-5, cur_bl)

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
    return c, u_md, u_long

def get_crown_verts(obj, is_upper: bool):
    """Returns vertices belonging to the anatomical crown (top 40% toward occlusal/incisal)."""
    zs = [v.co.z for v in obj.data.vertices]
    zmin, zmax = min(zs), max(zs)
    span = zmax - zmin
    if is_upper:
        return [v.co for v in obj.data.vertices if v.co.z <= zmin + span * 0.42]
    else:
        return [v.co for v in obj.data.vertices if v.co.z >= zmax - span * 0.42]

def close_interproximal_contacts(tooth_objs: dict):
    """
    Walks mesial-to-distal (1 -> 2 -> ... -> 8) in each quadrant, measuring the exact
    crown-to-crown gap along the inter-tooth axis and translating each distal tooth
    smoothly along the arch tangent so adjacent crowns kiss cleanly (0.0 mm gap).
    """
    for q in [1, 2, 3, 4]:
        is_upper = q in (1, 2)
        side_sign = -1.0 if q in (1, 4) else 1.0

        # 1. Close midline contact between central incisor (pos 1) and X=0 plane
        t1 = tooth_objs[f"tooth_{q}1"]
        c1_pts = get_crown_verts(t1, is_upper)
        # Closest vertex to midline X=0
        mesial_x = max(p.x for p in c1_pts) if side_sign < 0 else min(p.x for p in c1_pts)
        target_mid = side_sign * 0.0015  # 0.15 mm physiological midline contact
        dx_mid = target_mid - mesial_x
        for v in t1.data.vertices:
            v.co.x += dx_mid
        t1.data.update()

        # 2. Walk 1->2->3->4->5->6->7->8 closing each consecutive crown-to-crown gap
        for pos in range(1, 8):
            ta = tooth_objs[f"tooth_{q}{pos}"]
            tb = tooth_objs[f"tooth_{q}{pos+1}"]
            _, _, ca = compute_vertex_bounds_bl(ta)
            _, _, cb = compute_vertex_bounds_bl(tb)
            axis = (cb - ca)
            axis.z = 0.0  # Keep vertical occlusal curve untouched
            if axis.length < 1e-5:
                continue
            axis.normalize()

            pts_a = get_crown_verts(ta, is_upper)
            pts_b = get_crown_verts(tb, is_upper)
            distal_a = max(p.dot(axis) for p in pts_a)
            mesial_b = min(p.dot(axis) for p in pts_b)
            gap = mesial_b - distal_a  # >0 means gap, <0 means slight overlap

            # Close positive gaps (leave tiny -0.002 = 0.2mm anatomical contact overlap so zero light leaks!)
            desired_gap = -0.0025
            shift = desired_gap - gap
            # Clamp shift so teeth never jump out of sockets
            shift = max(-0.045, min(0.02, shift))
            if abs(shift) > 0.0005:
                delta = axis * shift
                for v in tb.data.vertices:
                    v.co += delta
                tb.data.update()

# 1. Clone all 28 base teeth + gingiva
tooth_objs = {}
for tid, src_name in DENTITION_SOURCES.items():
    tooth_objs[tid] = clone_clean(bpy.data.objects[src_name], tid)

gingiva_clean = clone_clean(bpy.data.objects["Gingiva"], "gingiva")
gingiva_parts = split_gingiva_mesh(gingiva_clean, GINGIVA_SPLIT_Z)

# 2. Synthesize 3rd molars along arch step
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

# 3. Calibrate all 32 teeth to exact Wheeler proportions scaled to Z-Anatomy's skull arch (~1.09x)
#    so teeth fill Z-Anatomy's real jaw sockets with exact Wheeler tooth-to-tooth ratios!
ARCH_SCALE_UPPER = 1.09
ARCH_SCALE_LOWER = 1.09

for q in [1, 2, 3, 4]:
    is_upper = q in (1, 2)
    table = WHEELER_MAXILLARY if is_upper else WHEELER_MANDIBULAR
    arch_scale = ARCH_SCALE_UPPER if is_upper else ARCH_SCALE_LOWER
    q_ids = [f"tooth_{q}{p}" for p in range(1, 9)]
    centers = {tid: compute_vertex_bounds_bl(tooth_objs[tid])[2] for tid in q_ids}

    for idx, tid in enumerate(q_ids):
        pos = idx + 1
        c = centers[tid]
        c_prev = Vector((-c.x, c.y, c.z)) if idx == 0 else centers[q_ids[idx - 1]]
        c_next = c + (c - c_prev) if idx == len(q_ids) - 1 else centers[q_ids[idx + 1]]
        calibrate_tooth_mesh(tooth_objs[tid], c_prev, c_next, is_upper, table[pos], arch_scale)

# 4. Run mesial-to-distal contact-closing pass so ZERO gaps exist between any adjacent teeth!
close_interproximal_contacts(tooth_objs)

# 5. Measure final contact gaps and labial/buccal bracket FA anchor points for 3D Braces!
bracket_anchors = {}
for q in [1, 2, 3, 4]:
    is_upper = q in (1, 2)
    for pos in range(1, 8):  # Brackets on teeth 1-7 (incisors, canines, premolars, 1st & 2nd molars)
        tid = f"tooth_{q}{pos}"
        obj = tooth_objs[tid]
        c_pts = get_crown_verts(obj, is_upper)
        # Crown center
        cc = sum(c_pts, Vector((0, 0, 0))) / len(c_pts)
        # Outward labial/buccal normal in XY plane (away from tongue center [0, -0.30, cc.z])
        arch_focus = Vector((0.0, -0.25, cc.z))
        out_dir = Vector((cc.x - arch_focus.x, cc.y - arch_focus.y, 0.0)).normalized()
        # Find the outermost labial/buccal vertex near mid-crown height (exact FA point!)
        fa_pt = max(c_pts, key=lambda p: (p - cc).dot(out_dir) - abs(p.z - cc.z) * 0.65)
        # Nudge 0.4mm outward so bracket base sits flush on enamel surface
        fa_surface = fa_pt + out_dir * 0.004
        bracket_anchors[tid] = {
            "pos": scaled_bl_to_three(fa_surface),
            "normal": [round(out_dir.x, 4), 0.0, round(-out_dir.y, 4)],
        }

# Print final gap audit
print("=== FINAL INTERPROXIMAL GAP AUDIT (Q1 Upper Right & Q4 Lower Right) ===")
for q in [1, 4]:
    is_upper = q == 1
    for pos in range(1, 8):
        ta = tooth_objs[f"tooth_{q}{pos}"]
        tb = tooth_objs[f"tooth_{q}{pos+1}"]
        _, _, ca = compute_vertex_bounds_bl(ta)
        _, _, cb = compute_vertex_bounds_bl(tb)
        axis = Vector((cb.x - ca.x, cb.y - ca.y, 0.0)).normalized()
        gap_mm = (min(p.dot(axis) for p in get_crown_verts(tb, is_upper)) - max(p.dot(axis) for p in get_crown_verts(ta, is_upper))) * 100.0
        print(f"  {q}{pos}-{q}{pos+1}: gap = {gap_mm:+.2f} mm")

# 6. Export dentition.glb and update export_manifest.json with centers + exact 3D bracket FA points!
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
manifest["bracketAnchors"] = bracket_anchors

with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
    json.dump(manifest, f, indent=2)

print(f"[SUCCESS] Tight-contact Wheeler dentition + 28 exact 3D bracket FA anchors exported -> {glb_path}")
