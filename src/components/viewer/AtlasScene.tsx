"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useAtlasStore } from "@/store/atlasStore";
import {
  ANESTHESIA_BLOCKS,
  DENTAL_LANDMARK_PINS,
  INFECTION_SPACES,
  STRUCTURE_BY_ID,
  SYSTEM_LAYERS,
  getToothStudioFeatures,
} from "@/data/anatomy";
import type { SystemLayerId } from "@/types/anatomy";
import manifestJson from "../../../public/models/export_manifest.json";

const NODE_CENTERS = manifestJson.nodes as unknown as Record<
  string,
  { center: [number, number, number] }
>;

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DRACO_PATH = `${BASE_PATH}/draco/`;

// Preload default visible layers eagerly (vasculature & glands load seamlessly on demand or background)
SYSTEM_LAYERS.slice(0, 5).forEach((layer) => {
  useGLTF.preload(layer.glbPath, DRACO_PATH);
});

const TMJ_PIVOT = new THREE.Vector3(0, -0.0015, -0.1704);
const SKULL_CENTER = new THREE.Vector3(0, 0.08, -0.02);

const MANDIBLE_EXPLODE_DIR = new THREE.Vector3(0, -0.455, 0.198).normalize();
const MAXILLA_L_EXPLODE_DIR = new THREE.Vector3(0.229, -0.117, 0.44).normalize();
const MAXILLA_R_EXPLODE_DIR = new THREE.Vector3(-0.229, -0.117, 0.44).normalize();
const MAXILLA_MID_EXPLODE_DIR = new THREE.Vector3(0, -0.12, 0.44).normalize();

function isMandibularMovingId(id: string): boolean {
  if (id === "mandible" || id === "gingiva_mandibular") return true;
  if (id.startsWith("tooth_3") || id.startsWith("tooth_4")) return true;
  if (
    id.startsWith("inferior_alveolar_nerve_") ||
    id.startsWith("mental_nerve_") ||
    id.startsWith("inferior_alveolar_artery_") ||
    id.startsWith("mental_artery_")
  ) {
    return true;
  }
  return false;
}

function isTmjDiscId(id: string): boolean {
  return id === "tmj_disc_l" || id === "tmj_disc_r";
}

function getExplodeDirection(id: string, defaultDir: THREE.Vector3): THREE.Vector3 {
  if (
    id === "mandible" ||
    id === "gingiva_mandibular" ||
    id.startsWith("tooth_3") ||
    id.startsWith("tooth_4")
  ) {
    return MANDIBLE_EXPLODE_DIR;
  }
  if (id.startsWith("tooth_1")) return MAXILLA_R_EXPLODE_DIR;
  if (id.startsWith("tooth_2")) return MAXILLA_L_EXPLODE_DIR;
  if (id === "gingiva_maxillary") return MAXILLA_MID_EXPLODE_DIR;
  return defaultDir;
}

function getBaseColorForStructure(id: string): string {
  const s = STRUCTURE_BY_ID[id];
  if (!s) return "#e2d9c5";
  switch (s.category) {
    case "neurocranium":
      return "#ebe1cc";
    case "viscerocranium":
      return id === "mandible" ? "#e8dec7" : "#e3d6bc";
    case "sinus":
      return "#60a5fa";
    case "tooth":
      return "#f8f6ef";
    case "gingiva":
      return "#dc7c89";
    case "tmj":
      return "#7dd3fc";
    case "nerve":
      return "#facc15";
    case "muscle_mastication":
      return "#be123c";
    case "muscle_suprahyoid":
      return "#9f1239";
    case "muscle_facial":
      return "#dc2626";
    case "muscle_tongue":
      return "#e11d48";
    case "muscle_pharynx":
      return "#be185d";
    case "artery":
      return "#ef4444";
    case "vein":
      return id.startsWith("cavernous_sinus") ? "#6366f1" : "#3b82f6";
    case "gland":
      return id.includes("duct") ? "#fcd34d" : "#f59e0b";
    default:
      return "#e2d9c5";
  }
}

function getRoughnessForStructure(id: string): number {
  const s = STRUCTURE_BY_ID[id];
  if (!s) return 0.55;
  if (s.category === "tooth") return 0.16;
  if (s.category === "nerve" || s.category === "artery" || s.category === "vein") return 0.28;
  if (s.category === "tmj" || s.category === "gland") return 0.36;
  if (s.category === "gingiva") return 0.42;
  if (s.category.startsWith("muscle_")) return 0.62;
  return 0.56;
}

/**
 * Bone material enhanced with BOTH Fresnel X-Ray Ghost mode (uXray)
 * AND Dental Radiograph / Lateral Ceph film density simulation (uRadiograph),
 * while preserving native Three.js clippingPlanes and lighting.
 */
function createClinicalBoneMaterial(baseColor: string, roughness: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness,
    metalness: 0.04,
    side: THREE.DoubleSide,
    clipShadows: true,
  });
  mat.userData.uXray = { value: 0.0 };
  mat.userData.uRadiograph = { value: 0.0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uXray = mat.userData.uXray;
    shader.uniforms.uRadiograph = mat.userData.uRadiograph;
    shader.fragmentShader =
      "uniform float uXray;\nuniform float uRadiograph;\n" +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `
        if (uRadiograph > 0.5) {
          vec3 vDir = normalize(vViewPosition);
          vec3 nDir = normalize(normal);
          float cortical = pow(1.0 - abs(dot(vDir, nDir)), 1.55);
          float lum = clamp(0.14 + cortical * 0.78, 0.10, 0.94);
          gl_FragColor.rgb = vec3(lum * 0.94, lum * 0.97, lum);
          gl_FragColor.a = clamp(0.16 + cortical * 0.54, 0.14, 0.78) * opacity;
        } else if (uXray > 0.5) {
          vec3 vDir = normalize(vViewPosition);
          vec3 nDir = normalize(normal);
          float fresnel = pow(1.0 - abs(dot(vDir, nDir)), 2.25);
          vec3 rimColor = vec3(0.32, 0.78, 0.98);
          gl_FragColor.rgb = mix(vec3(0.08, 0.25, 0.42), rimColor, fresnel);
          gl_FragColor.a = clamp(0.055 + fresnel * 0.62, 0.05, 0.75) * opacity;
        }
        #include <dithering_fragment>
        `
      );
  };
  return mat;
}

interface ModuleGroupProps {
  moduleId: SystemLayerId;
  glbPath: string;
  clippingPlanes: THREE.Plane[];
}

function AnatomyModule({ moduleId, glbPath, clippingPlanes }: ModuleGroupProps) {
  const { scene } = useGLTF(glbPath, DRACO_PATH);

  const layerState = useAtlasStore((s) => s.layers[moduleId]);
  const selectedId = useAtlasStore((s) => s.selectedId);
  const hoveredId = useAtlasStore((s) => s.hoveredId);
  const isolatedId = useAtlasStore((s) => s.isolatedId);
  const hiddenIds = useAtlasStore((s) => s.hiddenIds);
  const xrayBoneMode = useAtlasStore((s) => s.xrayBoneMode);
  const radiographMode = useAtlasStore((s) => s.radiographMode);
  const explodedFactor = useAtlasStore((s) => s.explodedFactor);
  const jawOpen = useAtlasStore((s) => s.jawOpen);
  const jawProtrude = useAtlasStore((s) => s.jawProtrude);
  const jawLateral = useAtlasStore((s) => s.jawLateral);
  const activeAnesthesiaBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const activeInfectionSpaceId = useAtlasStore((s) => s.activeInfectionSpaceId);
  const quizRevealTargetIds = useAtlasStore((s) => s.quizRevealTargetIds);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);

  const selectStructure = useAtlasStore((s) => s.selectStructure);
  const setHovered = useAtlasStore((s) => s.setHovered);

  const activeBlock = useMemo(
    () => ANESTHESIA_BLOCKS.find((b) => b.id === activeAnesthesiaBlockId) ?? null,
    [activeAnesthesiaBlockId]
  );

  const activeInfection = useMemo(
    () => INFECTION_SPACES.find((x) => x.id === activeInfectionSpaceId) ?? null,
    [activeInfectionSpaceId]
  );

  const meshEntries = useMemo(() => {
    const entries: Array<{
      id: string;
      geometry: THREE.BufferGeometry;
      explodeDir: THREE.Vector3;
      isMandibular: boolean;
      isTmjDisc: boolean;
    }> = [];

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const id = mesh.name;
        if (!STRUCTURE_BY_ID[id]) return;

        const geom = mesh.geometry.clone();
        geom.computeBoundingBox();
        const center = new THREE.Vector3();
        geom.boundingBox?.getCenter(center);

        const defaultDir = center.clone().sub(SKULL_CENTER);
        if (defaultDir.lengthSq() < 0.0001) defaultDir.set(0, 1, 0);
        defaultDir.normalize();

        entries.push({
          id,
          geometry: geom,
          explodeDir: getExplodeDirection(id, defaultDir),
          isMandibular: isMandibularMovingId(id),
          isTmjDisc: isTmjDiscId(id),
        });
      }
    });
    return entries;
  }, [scene]);

  useEffect(() => {
    return () => {
      meshEntries.forEach((e) => e.geometry.dispose());
    };
  }, [meshEntries]);

  const materials = useMemo(() => {
    const isBoneModule = moduleId === "cranium" || moduleId === "face_jaws";
    const map: Record<string, THREE.MeshStandardMaterial> = {};
    for (const entry of meshEntries) {
      map[entry.id] = isBoneModule
        ? createClinicalBoneMaterial(
            getBaseColorForStructure(entry.id),
            getRoughnessForStructure(entry.id)
          )
        : new THREE.MeshStandardMaterial({
            color: getBaseColorForStructure(entry.id),
            roughness: getRoughnessForStructure(entry.id),
            metalness: 0.04,
            side: THREE.DoubleSide,
            clipShadows: true,
          });
    }
    return map;
  }, [meshEntries, moduleId]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    const isBoneModule = moduleId === "cranium" || moduleId === "face_jaws";
    for (const entry of meshEntries) {
      const mat = materials[entry.id];
      if (!mat) continue;

      const isSelected = selectedId === entry.id;
      const isHovered = hoveredId === entry.id;
      const isGhostOther = isolatedId !== null && isolatedId !== entry.id;
      const isBlockNerve = activeBlock?.targetNerveIds.includes(entry.id) ?? false;
      const isBlockTooth = activeBlock?.anesthetizedToothIds.includes(entry.id) ?? false;
      const isOffendingTooth = activeInfection?.offendingToothIds.includes(entry.id) ?? false;
      const isQuizReveal = quizRevealTargetIds.includes(entry.id);
      const isSinus = STRUCTURE_BY_ID[entry.id]?.category === "sinus";
      const isTooth = STRUCTURE_BY_ID[entry.id]?.category === "tooth";

      let opacity = layerState.opacity;
      let colorHex = getBaseColorForStructure(entry.id);
      let emissiveHex = "#000000";
      let emissiveIntensity = 0;
      let useFresnelXray = false;
      let useRadiograph = false;

      if (radiographMode) {
        if (isBoneModule) {
          useRadiograph = true;
          opacity = isSinus ? 0.12 : 0.92;
        } else if (isTooth) {
          colorHex = "#ffffff";
          emissiveHex = "#e2e8f0";
          emissiveIntensity = 0.55;
          opacity = 0.96;
        } else if (moduleId === "nerves") {
          colorHex = "#475569";
          emissiveHex = "#0f172a";
          opacity = 0.35;
        } else {
          opacity = 0.08;
        }
      } else if (isBoneModule && xrayBoneMode && !isSelected && !isQuizReveal) {
        useFresnelXray = true;
        opacity = Math.min(opacity, 0.85);
      } else if (isSinus) {
        opacity = Math.min(opacity, 0.45);
      }

      if (isGhostOther) {
        opacity = toothStudioId ? 0.0 : Math.min(opacity, 0.09);
      }

      if (isOffendingTooth) {
        colorHex = "#fb7185";
        emissiveHex = "#e11d48";
        emissiveIntensity = 0.65;
      }

      if (isBlockTooth) {
        colorHex = "#6ee7b7";
        emissiveHex = "#10b981";
        emissiveIntensity = 0.48;
      }
      if (isBlockNerve) {
        colorHex = "#fde047";
        emissiveHex = "#38bdf8";
        emissiveIntensity = 0.95;
      }

      if (isQuizReveal) {
        colorHex = "#34d399";
        emissiveHex = "#10b981";
        emissiveIntensity = 0.82;
        opacity = 1;
      } else if (isSelected && !toothStudioId) {
        emissiveHex = "#38bdf8";
        emissiveIntensity = 0.52;
        opacity = Math.max(opacity, 0.92);
      } else if (isHovered && !isGhostOther) {
        emissiveHex = "#7dd3fc";
        emissiveIntensity = 0.32;
      } else if (moduleId === "nerves" && !isGhostOther && !radiographMode) {
        emissiveHex = "#ca8a04";
        emissiveIntensity = 0.28;
      } else if (moduleId === "vasculature" && !isGhostOther && !radiographMode) {
        emissiveHex = STRUCTURE_BY_ID[entry.id]?.category === "artery" ? "#991b1b" : "#1d4ed8";
        emissiveIntensity = 0.22;
      }

      if (mat.userData.uXray) {
        mat.userData.uXray.value = useFresnelXray ? 1.0 : 0.0;
      }
      if (mat.userData.uRadiograph) {
        mat.userData.uRadiograph.value = useRadiograph ? 1.0 : 0.0;
      }

      mat.color.set(colorHex);
      mat.emissive.set(emissiveHex);
      mat.emissiveIntensity = emissiveIntensity;
      mat.opacity = opacity;
      mat.transparent = useFresnelXray || useRadiograph || opacity < 0.99;
      mat.depthWrite = !useFresnelXray && !useRadiograph && opacity >= 0.95;
      mat.clippingPlanes = clippingPlanes;
      mat.needsUpdate = true;
    }
  }, [
    meshEntries,
    materials,
    moduleId,
    layerState.opacity,
    selectedId,
    hoveredId,
    isolatedId,
    xrayBoneMode,
    radiographMode,
    activeBlock,
    activeInfection,
    quizRevealTargetIds,
    toothStudioId,
    clippingPlanes,
  ]);

  if (!layerState.visible) return null;

  const openAngleRad = jawOpen * 0.46;
  const translateForward = Math.max(0, jawOpen - 0.25) * 0.14 + jawProtrude * 0.14;
  const translateDown = Math.max(0, jawOpen - 0.25) * 0.08;
  const translateLateral = jawLateral * 0.12;

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, id: string) => {
    e.stopPropagation();
    if (isolatedId && isolatedId !== id) return;
    setHovered(id);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(null);
    document.body.style.cursor = "auto";
  };

  const handleClick = (e: ThreeEvent<MouseEvent>, id: string) => {
    e.stopPropagation();
    if (isolatedId && isolatedId !== id) return;
    selectStructure(id);
  };

  const canExplode =
    moduleId === "cranium" || moduleId === "face_jaws" || moduleId === "dentition";

  const renderMesh = (entry: (typeof meshEntries)[number]) => {
    if (hiddenIds.includes(entry.id)) return null;
    if (toothStudioId && entry.id !== toothStudioId) return null;

    const explodeAmp = canExplode ? explodedFactor * 0.55 : 0;
    const discForward = entry.isTmjDisc ? translateForward * 0.85 : 0;
    const discDown = entry.isTmjDisc ? translateDown * 0.7 : 0;

    const pos: [number, number, number] = [
      entry.explodeDir.x * explodeAmp,
      entry.explodeDir.y * explodeAmp - discDown,
      entry.explodeDir.z * explodeAmp + discForward,
    ];

    return (
      <mesh
        key={entry.id}
        name={entry.id}
        geometry={entry.geometry}
        material={materials[entry.id]}
        position={pos}
        castShadow={!radiographMode}
        receiveShadow={!radiographMode}
        onPointerOver={(e) => handlePointerOver(e, entry.id)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, entry.id)}
      />
    );
  };

  const staticEntries = meshEntries.filter((e) => !e.isMandibular);
  const mandibularEntries = meshEntries.filter((e) => e.isMandibular);

  return (
    <group name={`module_${moduleId}`}>
      {staticEntries.map(renderMesh)}

      {mandibularEntries.length > 0 && (
        <group
          position={[
            TMJ_PIVOT.x + translateLateral,
            TMJ_PIVOT.y - translateDown,
            TMJ_PIVOT.z + translateForward,
          ]}
          rotation={[openAngleRad, -jawLateral * 0.08, 0]}
        >
          <group position={[-TMJ_PIVOT.x, -TMJ_PIVOT.y, -TMJ_PIVOT.z]}>
            {mandibularEntries.map(renderMesh)}
          </group>
        </group>
      )}
    </group>
  );
}

function ClippingPlaneGuides() {
  const clippingEnabled = useAtlasStore((s) => s.clippingEnabled);
  const clipSagittal = useAtlasStore((s) => s.clipSagittal);
  const clipCoronal = useAtlasStore((s) => s.clipCoronal);
  const clipAxial = useAtlasStore((s) => s.clipAxial);

  if (!clippingEnabled) return null;

  return (
    <group name="clipping_plane_guides">
      {clipSagittal < 1.2 && (
        <mesh position={[clipSagittal, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {clipCoronal < 1.2 && (
        <mesh position={[0, 0, clipCoronal]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {clipAxial < 1.35 && (
        <mesh position={[0, clipAxial, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial color="#fb7185" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

function LandmarkPinsOverlay() {
  const showLandmarks = useAtlasStore((s) => s.showLandmarks);
  const selectedLandmarkId = useAtlasStore((s) => s.selectedLandmarkId);
  const hoveredLandmarkId = useAtlasStore((s) => s.hoveredLandmarkId);
  const selectLandmark = useAtlasStore((s) => s.selectLandmark);
  const setHoveredLandmark = useAtlasStore((s) => s.setHoveredLandmark);
  const quizActive = useAtlasStore((s) => s.quizActive);
  const quizRevealTargetIds = useAtlasStore((s) => s.quizRevealTargetIds);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);

  if (!showLandmarks || toothStudioId) return null;

  return (
    <group name="dental_landmark_pins">
      {DENTAL_LANDMARK_PINS.map((pin) => {
        const isSelected = selectedLandmarkId === pin.id;
        const isHovered = hoveredLandmarkId === pin.id;
        const isQuizReveal = quizRevealTargetIds.includes(pin.id);
        const radius = isQuizReveal ? 0.044 : isSelected || isHovered ? 0.036 : 0.024;

        return (
          <group key={pin.id} position={pin.position}>
            {/* Invisible generous 44px-equivalent touch hit sphere for effortless finger taps on iPhone & iPad */}
            <mesh
              renderOrder={quizActive || isQuizReveal ? 13 : 3}
              onClick={(e) => {
                e.stopPropagation();
                selectLandmark(pin.id);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLandmark(pin.id);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredLandmark(null);
                document.body.style.cursor = "auto";
              }}
            >
              <sphereGeometry args={[0.058, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
            </mesh>

            {/* Visible crisp anatomical pin */}
            <mesh renderOrder={quizActive || isQuizReveal ? 12 : 2}>
              <sphereGeometry args={[radius, 16, 16]} />
              <meshStandardMaterial
                color={
                  isQuizReveal
                    ? "#34d399"
                    : isSelected
                    ? "#38bdf8"
                    : isHovered
                    ? "#fde047"
                    : "#f59e0b"
                }
                emissive={isQuizReveal ? "#10b981" : isSelected ? "#0284c7" : "#d97706"}
                emissiveIntensity={isQuizReveal ? 1.6 : isSelected ? 1.2 : 0.75}
                roughness={0.2}
                depthTest={!(quizActive || isQuizReveal)}
              />
            </mesh>
            {((!quizActive && isSelected) || isQuizReveal) && (
              <Html distanceFactor={4.5} center style={{ pointerEvents: "none" }}>
                <div
                  className={`whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium shadow-lg backdrop-blur-md ${
                    isQuizReveal
                      ? "border-emerald-400/70 bg-emerald-950/95 text-emerald-100"
                      : "border-sky-400/50 bg-slate-950/90 text-sky-100"
                  }`}
                >
                  {isQuizReveal ? `✓ ${pin.name}` : pin.name}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

/**
 * 3D Local Anesthesia Needle Trajectory & Complication Danger-Zone Simulator
 */
function AnesthesiaNeedleSimulator() {
  const activeBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const showDangerZones = useAtlasStore((s) => s.showDangerZones);
  const ringRef = useRef<THREE.Mesh>(null);
  const dangerRef = useRef<THREE.Mesh>(null);

  const block = useMemo(
    () => ANESTHESIA_BLOCKS.find((b) => b.id === activeBlockId) ?? null,
    [activeBlockId]
  );

  const needleTransform = useMemo(() => {
    if (!block) return null;
    const tip = new THREE.Vector3(...block.injectionPoint);
    const entry = new THREE.Vector3(...block.needleEntry);
    const dir = tip.clone().sub(entry);
    const length = dir.length();
    const mid = tip.clone().add(entry).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { tip, entry, mid, length, quat };
  }, [block]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 4.2) * 0.2;
      ringRef.current.scale.set(s, s, s);
    }
    if (dangerRef.current) {
      const s = 1 + Math.sin(t * 3.0) * 0.08;
      dangerRef.current.scale.set(s, s, s);
    }
  });

  if (!block || !needleTransform) return null;

  return (
    <group name="anesthesia_needle_simulator">
      {/* 3D Metallic Needle Shaft */}
      <mesh position={needleTransform.mid} quaternion={needleTransform.quat} renderOrder={11}>
        <cylinderGeometry args={[0.007, 0.004, needleTransform.length, 12]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.85}
          roughness={0.18}
          emissive="#38bdf8"
          emissiveIntensity={0.3}
          depthTest={false}
        />
      </mesh>

      {/* Syringe Hub at Entry End */}
      <mesh position={needleTransform.entry} quaternion={needleTransform.quat} renderOrder={11}>
        <cylinderGeometry args={[0.024, 0.018, 0.14, 14]} />
        <meshStandardMaterial
          color="#0ea5e9"
          metalness={0.3}
          roughness={0.35}
          emissive="#0284c7"
          emissiveIntensity={0.45}
          depthTest={false}
        />
      </mesh>

      {/* Emerald Deposition Zone at Needle Bevel Tip */}
      <group position={block.injectionPoint}>
        <mesh renderOrder={12}>
          <sphereGeometry args={[0.036, 20, 20]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={1.5}
            depthTest={false}
          />
        </mesh>
        <mesh ref={ringRef} renderOrder={11}>
          <sphereGeometry args={[0.072, 18, 18]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.28} wireframe depthTest={false} />
        </mesh>
        <Html distanceFactor={4.5} position={[0, 0.11, 0]} center style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-md border border-emerald-400/60 bg-emerald-950/92 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 shadow-xl backdrop-blur-md">
            💉 {block.shortName} · {block.depthMm.split(" ")[0]}
          </div>
        </Html>
      </group>

      {/* Pulsing Crimson Complication / Danger Zone */}
      {showDangerZones && block.dangerZone && (
        <group position={block.dangerZone.position}>
          <mesh ref={dangerRef} renderOrder={10}>
            <sphereGeometry args={[block.dangerZone.radius, 20, 20]} />
            <meshBasicMaterial
              color="#f43f5e"
              transparent
              opacity={0.22}
              depthWrite={false}
              depthTest={false}
            />
          </mesh>
          <mesh renderOrder={10}>
            <sphereGeometry args={[block.dangerZone.radius * 1.03, 14, 14]} />
            <meshBasicMaterial
              color="#fb7185"
              transparent
              opacity={0.45}
              wireframe
              depthTest={false}
            />
          </mesh>
          <Html
            distanceFactor={4.8}
            position={[0, -block.dangerZone.radius - 0.06, 0]}
            center
            style={{ pointerEvents: "none" }}
          >
            <div className="whitespace-nowrap rounded-md border border-rose-500/70 bg-rose-950/92 px-2 py-0.5 text-[10px] font-semibold text-rose-100 shadow-lg backdrop-blur-md">
              ⚠ {block.dangerZone.label}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

/**
 * 3D Odontogenic Infection Spread Pathway & Fascial Space Volume Visualizer
 */
function InfectionSpreadOverlay() {
  const activeSpaceId = useAtlasStore((s) => s.activeInfectionSpaceId);
  const pulseOrbRef = useRef<THREE.Mesh>(null);

  const space = useMemo(
    () => INFECTION_SPACES.find((x) => x.id === activeSpaceId) ?? null,
    [activeSpaceId]
  );

  const { curve, tubeGeom } = useMemo(() => {
    if (!space || space.spreadPath.length < 2) return { curve: null, tubeGeom: null };
    const c = new THREE.CatmullRomCurve3(space.spreadPath.map((p) => new THREE.Vector3(...p)));
    return { curve: c, tubeGeom: new THREE.TubeGeometry(c, 32, 0.015, 10, false) };
  }, [space]);

  useEffect(() => {
    return () => {
      tubeGeom?.dispose();
    };
  }, [tubeGeom]);

  useFrame(({ clock }) => {
    if (curve && pulseOrbRef.current) {
      const t = (clock.getElapsedTime() * 0.45) % 1;
      const pt = curve.getPointAt(t);
      pulseOrbRef.current.position.copy(pt);
    }
  });

  if (!space) return null;

  const isEmergency = space.severity === "Airway Emergency";
  const color = isEmergency ? "#ef4444" : space.severity === "High" ? "#f97316" : "#f59e0b";

  return (
    <group name="infection_spread_overlay">
      {/* Translucent Fascial Space Volume */}
      <mesh position={space.center} scale={space.radii} renderOrder={9}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <mesh position={space.center} scale={space.radii} renderOrder={9}>
        <sphereGeometry args={[1.02, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.42} wireframe />
      </mesh>

      {/* Animated Spread Pathway Tube & Pulse Orb */}
      {tubeGeom && (
        <mesh geometry={tubeGeom} renderOrder={11}>
          <meshStandardMaterial
            color="#fb7185"
            emissive="#e11d48"
            emissiveIntensity={1.1}
            transparent
            opacity={0.85}
            depthTest={false}
          />
        </mesh>
      )}
      {curve && (
        <mesh ref={pulseOrbRef} renderOrder={12}>
          <sphereGeometry args={[0.032, 14, 14]} />
          <meshBasicMaterial color="#fef08a" depthTest={false} />
        </mesh>
      )}

      <Html
        distanceFactor={4.8}
        position={[space.center[0], space.center[1] + space.radii[1] + 0.08, space.center[2]]}
        center
        style={{ pointerEvents: "none" }}
      >
        <div className="whitespace-nowrap rounded-md border border-rose-400/70 bg-rose-950/92 px-2.5 py-1 text-[11px] font-semibold text-rose-100 shadow-xl backdrop-blur-md">
          🔥 {space.shortName} ({space.severity})
        </div>
      </Html>
    </group>
  );
}

/**
 * 3D Single-Tooth Morphology Studio Pins (Cusps, Ridges, Furcation, Apices)
 */
function ToothStudioOverlay() {
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);
  if (!toothStudioId) return null;

  const tooth = STRUCTURE_BY_ID[toothStudioId];
  const center = NODE_CENTERS[toothStudioId]?.center;
  if (!tooth || !center) return null;

  const features = getToothStudioFeatures(tooth);

  return (
    <group name="tooth_studio_pins" position={center}>
      {features.map((feat) => (
        <group key={feat.id} position={feat.offset}>
          <mesh renderOrder={12}>
            <sphereGeometry args={[0.014, 14, 14]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={1.3}
              depthTest={false}
            />
          </mesh>
          <Html distanceFactor={1.8} position={[0.025, 0.015, 0]} style={{ pointerEvents: "none" }}>
            <div className="whitespace-nowrap rounded-md border border-sky-400/50 bg-slate-950/90 px-2 py-0.5 text-[10px] font-medium text-sky-100 shadow-lg backdrop-blur-md">
              {feat.label}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const cameraFlight = useAtlasStore((s) => s.cameraFlight);

  // Automatically widen vertical FOV on narrow portrait phones/iPads so the skull never clips horizontally
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    if (!persp.isPerspectiveCamera) return;
    const aspect = size.width / Math.max(1, size.height);
    const targetFov = aspect < 0.65 ? 52 : aspect < 0.9 ? 45 : 38;
    if (Math.abs(persp.fov - targetFov) > 0.5) {
      persp.fov = targetFov;
      persp.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  const animRef = useRef<{
    active: boolean;
    destPos: THREE.Vector3;
    destTarget: THREE.Vector3;
  }>({
    active: false,
    destPos: new THREE.Vector3(0, 0.05, 3.6),
    destTarget: new THREE.Vector3(0, -0.05, 0),
  });

  useEffect(() => {
    if (!cameraFlight) return;
    animRef.current = {
      active: true,
      destPos: new THREE.Vector3(...cameraFlight.position),
      destTarget: new THREE.Vector3(...cameraFlight.target),
    };
  }, [cameraFlight]);

  useFrame((_, delta) => {
    if (!animRef.current.active || !controlsRef.current) return;
    const t = 1 - Math.exp(-delta * 6.5);
    camera.position.lerp(animRef.current.destPos, t);
    controlsRef.current.target.lerp(animRef.current.destTarget, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(animRef.current.destPos) < 0.012 &&
      controlsRef.current.target.distanceTo(animRef.current.destTarget) < 0.012
    ) {
      animRef.current.active = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.85}
      zoomSpeed={0.95}
      panSpeed={0.85}
      minDistance={0.42}
      maxDistance={7.5}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      target={[0, -0.05, 0]}
      onStart={() => {
        animRef.current.active = false;
      }}
    />
  );
}

export function AtlasScene() {
  const clippingEnabled = useAtlasStore((s) => s.clippingEnabled);
  const clipSagittal = useAtlasStore((s) => s.clipSagittal);
  const clipCoronal = useAtlasStore((s) => s.clipCoronal);
  const clipAxial = useAtlasStore((s) => s.clipAxial);
  const radiographMode = useAtlasStore((s) => s.radiographMode);
  const toothStudioId = useAtlasStore((s) => s.toothStudioId);

  const clippingPlanes = useMemo(() => {
    if (!clippingEnabled) return [];
    return [
      new THREE.Plane(new THREE.Vector3(-1, 0, 0), clipSagittal),
      new THREE.Plane(new THREE.Vector3(0, 0, -1), clipCoronal),
      new THREE.Plane(new THREE.Vector3(0, -1, 0), clipAxial),
    ];
  }, [clippingEnabled, clipSagittal, clipCoronal, clipAxial]);

  return (
    <>
      <color attach="background" args={[radiographMode ? "#020408" : "#070b12"]} />

      {/* 3-Point Medical Atlas Studio Lighting */}
      <hemisphereLight args={["#dbeafe", "#1e293b", radiographMode ? 1.1 : 0.75]} />
      <directionalLight
        position={[3.5, 4.5, 4.5]}
        intensity={radiographMode ? 0.6 : 1.55}
        color="#fffbf0"
        castShadow={!radiographMode}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 1.5, 2]} intensity={0.75} color="#bae6fd" />
      <directionalLight position={[0, -2.5, -4]} intensity={0.65} color="#93c5fd" />
      <pointLight position={[0, -0.5, 2.2]} intensity={0.45} color="#fff7ed" />

      {!radiographMode && !toothStudioId && (
        <gridHelper args={[6, 24, "#1e293b", "#0f172a"]} position={[0, -1.25, 0]} />
      )}

      {SYSTEM_LAYERS.map((layer) => (
        <AnatomyModule
          key={layer.id}
          moduleId={layer.id}
          glbPath={layer.glbPath}
          clippingPlanes={clippingPlanes}
        />
      ))}

      <ClippingPlaneGuides />
      <LandmarkPinsOverlay />
      <AnesthesiaNeedleSimulator />
      <InfectionSpreadOverlay />
      <ToothStudioOverlay />
      <CameraRig />
    </>
  );
}
