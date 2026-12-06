import bpy
import json
from mathutils import Vector

out_path = r"C:\Users\NSR.AS\.gemini\antigravity\scratch\dental-anatomy-atlas\assets-raw\head_all_objects.json"

items = []
for obj in bpy.data.objects:
    if obj.type not in ('MESH', 'CURVE'):
        continue
    bbox = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    xs = [v.x for v in bbox]
    ys = [v.y for v in bbox]
    zs = [v.z for v in bbox]
    # Head & upper neck region: z >= 1.44
    if max(zs) < 1.44:
        continue
    cols = [c.name for c in obj.users_collection]
    count = len(obj.data.vertices) if obj.type == 'MESH' else len(obj.data.splines)
    items.append({
        "name": obj.name,
        "type": obj.type,
        "count": count,
        "collections": cols,
        "min": [round(min(xs), 4), round(min(ys), 4), round(min(zs), 4)],
        "max": [round(max(xs), 4), round(max(ys), 4), round(max(zs), 4)],
    })

with open(out_path, "w", encoding="utf-8") as f:
    json.dump({"total": len(items), "objects": items}, f, indent=2)
print(f"Wrote {len(items)} head objects (MESH+CURVE) to {out_path}")
