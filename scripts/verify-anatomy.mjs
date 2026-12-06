import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "public", "models", "export_manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
const manifestIds = new Set(Object.keys(manifest.nodes));

const anatomyDir = path.join(root, "src", "data", "anatomy");
const files = ["bones.ts", "teeth.ts", "nerves.ts", "muscles.ts", "vasculature.ts", "glands.ts"];

const declaredIds = new Set();
const emptyFieldErrors = [];

for (const file of files) {
  let src = fs.readFileSync(path.join(anatomyDir, file), "utf-8");
  const cutawayIdx = src.indexOf("TOOTH_CUTAWAY_LAYERS");
  if (cutawayIdx !== -1) src = src.slice(0, cutawayIdx);

  for (const m of src.matchAll(/\bid:\s*"([a-z0-9_]+)"/g)) {
    declaredIds.add(m[1]);
  }
  for (const m of src.matchAll(/\bpaired(?:Nerve|Muscle|Vessel|Gland)?\(\s*"([a-z0-9_]+)"/g)) {
    declaredIds.add(`${m[1]}_l`);
    declaredIds.add(`${m[1]}_r`);
  }
  if (/summary:\s*""/.test(src) || /clinicalPearl:\s*""/.test(src)) {
    emptyFieldErrors.push(file);
  }
}

for (const q of [1, 2, 3, 4]) {
  for (let p = 1; p <= 8; p++) {
    declaredIds.add(`tooth_${q}${p}`);
  }
}

const missingInDataset = [...manifestIds].filter((id) => !declaredIds.has(id));
const missingInGlb = [...declaredIds].filter((id) => !manifestIds.has(id));

// Check all GLB files exist, are non-empty, and all vertex bounds stay inside head/neck box
const missingFiles = [];
const outOfBounds = [];

for (const [id, info] of Object.entries(manifest.nodes)) {
  const [x, y, z] = info.center;
  if (Math.abs(x) > 1.5 || y < -1.2 || y > 1.35 || Math.abs(z) > 1.5) {
    outOfBounds.push(`manifest center ${id}: [${x}, ${y}, ${z}]`);
  }
}

for (const [mod, info] of Object.entries(manifest.modules)) {
  const full = path.join(root, "public", info.file.replace(/^\//, ""));
  if (!fs.existsSync(full) || fs.statSync(full).size < 1000) {
    missingFiles.push(mod);
    continue;
  }
  // Parse GLB JSON header to verify raw vertex accessor bounds
  const buf = fs.readFileSync(full);
  const chunkLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + chunkLen).toString("utf-8"));
  for (const node of gltf.nodes || []) {
    if (node.mesh === undefined) continue;
    const accIdx = gltf.meshes[node.mesh].primitives[0].attributes.POSITION;
    const acc = gltf.accessors[accIdx];
    const [minX, minY, minZ] = acc.min;
    const [maxX, maxY, maxZ] = acc.max;
    if (
      Math.abs(minX) > 1.5 ||
      Math.abs(maxX) > 1.5 ||
      minY < -1.22 ||
      maxY > 1.35 ||
      Math.abs(minZ) > 1.5 ||
      Math.abs(maxZ) > 1.5
    ) {
      outOfBounds.push(
        `GLB vertex bounds ${node.name} (${mod}): min=[${minX.toFixed(2)},${minY.toFixed(2)},${minZ.toFixed(2)}] max=[${maxX.toFixed(2)},${maxY.toFixed(2)},${maxZ.toFixed(2)}]`
      );
    }
  }
}

console.log(`Manifest nodes : ${manifestIds.size}`);
console.log(`Dataset entries: ${declaredIds.size}`);
console.log(`GLB modules    : ${Object.keys(manifest.modules).length}`);

if (missingFiles.length > 0) {
  console.error("Missing or corrupt GLB modules:", missingFiles);
  process.exit(1);
}
if (emptyFieldErrors.length > 0) {
  console.error("Empty clinical fields in:", emptyFieldErrors);
  process.exit(1);
}
if (missingInDataset.length > 0) {
  console.error("GLB mesh nodes missing from TypeScript dataset:", missingInDataset);
  process.exit(1);
}
if (missingInGlb.length > 0) {
  console.error("TypeScript dataset IDs missing from GLB manifest:", missingInGlb);
  process.exit(1);
}
if (outOfBounds.length > 0) {
  console.error("Out-of-bounds 3D anatomy detected:\n  " + outOfBounds.join("\n  "));
  process.exit(1);
}

console.log("SUCCESS: 100% 1:1 parity, non-empty clinical fields, and strict head/neck 3D bounds verified!");
