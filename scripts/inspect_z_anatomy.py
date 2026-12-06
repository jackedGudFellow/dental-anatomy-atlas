import bpy
import json
import os
from mathutils import Vector

out_path = r"C:\Users\NSR.AS\.gemini\antigravity\scratch\dental-anatomy-atlas\assets-raw\scene_inventory.json"

collections_info = {}
for col in bpy.data.collections:
    collections_info[col.name] = [o.name for o in col.objects if o.type == 'MESH']

meshes_info = []
for obj in bpy.data.objects:
    if obj.type != 'MESH':
        continue
    # Compute world-space bounding box
    bbox = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    xs = [v.x for v in bbox]
    ys = [v.y for v in bbox]
    zs = [v.z for v in bbox]
    cols = [c.name for c in obj.users_collection]
    meshes_info.append({
        "name": obj.name,
        "verts": len(obj.data.vertices),
        "polys": len(obj.data.polygons),
        "collections": cols,
        "min": [round(min(xs), 4), round(min(ys), 4), round(min(zs), 4)],
        "max": [round(max(xs), 4), round(max(ys), 4), round(max(zs), 4)],
    })

with open(out_path, "w", encoding="utf-8") as f:
    json.dump({
        "total_meshes": len(meshes_info),
        "collections": collections_info,
        "meshes": meshes_info,
    }, f, indent=2)

print(f"Wrote {len(meshes_info)} meshes across {len(collections_info)} collections to {out_path}")
