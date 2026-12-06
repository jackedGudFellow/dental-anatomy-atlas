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
  STRUCTURE_BY_ID,
  SYSTEM_LAYERS,
} from "@/data/anatomy";
import type { SystemLayerId } from "@/types/anatomy";

// Preload all 6 modular Draco-compressed GLBs using our local /draco/ decoder (basePath-aware for GitHub Pages)
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const DRACO_PATH = `${BASE_PATH}/draco/`;
SYSTEM_LAYERS.forEach((layer) => {
  useGLTF.preload(layer.glbPath, DRACO_PATH);
});

const TMJ_PIVOT = new THREE.Vector3(0, -0.0015, -0.1704);
const SKULL_CENTER = new THREE.Vector3(0, 0.08, -0.02);

// Consistent jaw explode vectors so teeth & gingiva travel cleanly with their supporting bone
const MANDIBLE_EXPLODE_DIR = new THREE.Vector3(0, -0.455, 0.198).normalize();
const MAXILLA_L_EXPLODE_DIR = new THREE.Vector3(0.229, -0.117, 0.44).normalize();
const MAXILLA_R_EXPLODE_DIR = new THREE.Vector3(-0.229, -0.117, 0.44).normalize();
const MAXILLA_MID_EXPLODE_DIR = new THREE.Vector3(0, -0.12, 0.44).normalize();

function isMandibularMovingId(id: string): boolean {
  if (id === "mandible" || id === "gingiva_mandibular") return true;
  if (id.startsWith("tooth_3") || id.startsWith("tooth_4")) return true;
  if (id.startsWith("inferior_alveolar_nerve_") || id.startsWith("mental_nerve_")) return true;
  return false;
}

function isTmjDiscId(id: string): boolean {
  return id === "tmj_disc_l" || id === "tmj_disc_r";
}

function getExplodeDirection(id: string, defaultDir: THREE.Vector3): THREE.Vector3 {
  if (id === "mandible" || id === "gingiva_mandibular" || id.startsWith("tooth_3") || id.startsWith("tooth_4")) {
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
    default:
      return "#e2d9c5";
  }
}

function getRoughnessForStructure(id: string): number {
  const s = STRUCTURE_BY_ID[id];
  if (!s) return 0.55;
  if (s.category === "tooth") return 0.16;
  if (s.category === "nerve") return 0.3;
  if (s.category === "tmj") return 0.35;
  if (s.category === "gingiva") return 0.42;
  if (s.category.startsWith("muscle_")) return 0.62;
  return 0.56;
}

/**
 * Attaches a crisp Fresnel X-Ray rim shader patch to a bone MeshStandardMaterial
 * while preserving native Three.js clippingPlanes and lighting.
 */
function createFresnelBoneMaterial(baseColor: string, roughness: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness,
    metalness: 0.04,
    side: THREE.DoubleSide,
    clipShadows: true,
  });
  mat.userData.uXray = { value: 0.0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uXray = mat.userData.uXray;
    shader.fragmentShader =
      "uniform float uXray;\n" +
      shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `
        if (uXray > 0.5) {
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
  const explodedFactor = useAtlasStore((s) => s.explodedFactor);
  const jawOpen = useAtlasStore((s) => s.jawOpen);
  const jawProtrude = useAtlasStore((s) => s.jawProtrude);
  const jawLateral = useAtlasStore((s) => s.jawLateral);
  const activeAnesthesiaBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const quizRevealTargetIds = useAtlasStore((s) => s.quizRevealTargetIds);

  const selectStructure = useAtlasStore((s) => s.selectStructure);
  const setHovered = useAtlasStore((s) => s.setHovered);

  const activeBlock = useMemo(
    () => ANESTHESIA_BLOCKS.find((b) => b.id === activeAnesthesiaBlockId) ?? null,
    [activeAnesthesiaBlockId]
  );

  // Extract individual cloned meshes with original centers & radial explode directions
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

  // Dispose cloned geometries on unmount (fixes GPU memory leak)
  useEffect(() => {
    return () => {
      meshEntries.forEach((e) => e.geometry.dispose());
    };
  }, [meshEntries]);

  // Create dedicated reusable material per mesh (with Fresnel X-Ray support on bone modules)
  const materials = useMemo(() => {
    const isBoneModule = moduleId === "cranium" || moduleId === "face_jaws";
    const map: Record<string, THREE.MeshStandardMaterial> = {};
    for (const entry of meshEntries) {
      map[entry.id] = isBoneModule
        ? createFresnelBoneMaterial(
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

  // Update material states reactively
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
      const isQuizReveal = quizRevealTargetIds.includes(entry.id);
      const isSinus = STRUCTURE_BY_ID[entry.id]?.category === "sinus";

      let opacity = layerState.opacity;
      let colorHex = getBaseColorForStructure(entry.id);
      let emissiveHex = "#000000";
      let emissiveIntensity = 0;
      let useFresnelXray = false;

      if (isBoneModule && xrayBoneMode && !isSelected && !isQuizReveal) {
        useFresnelXray = true;
        opacity = Math.min(opacity, 0.85);
      } else if (isSinus) {
        opacity = Math.min(opacity, 0.45);
      }

      if (isGhostOther) {
        opacity = Math.min(opacity, 0.09);
      }

      if (isBlockTooth) {
        colorHex = "#6ee7b7";
        emissiveHex = "#10b981";
        emissiveIntensity = 0.48;
      }
      if (isBlockNerve) {
        colorHex = "#fde047";
        emissiveHex = "#38bdf8";
        emissiveIntensity = 0.85;
      }

      if (isQuizReveal) {
        colorHex = "#34d399";
        emissiveHex = "#10b981";
        emissiveIntensity = 0.78;
        opacity = 1;
      } else if (isSelected) {
        emissiveHex = "#38bdf8";
        emissiveIntensity = 0.52;
        opacity = Math.max(opacity, 0.92);
      } else if (isHovered) {
        emissiveHex = "#7dd3fc";
        emissiveIntensity = 0.32;
      } else if (moduleId === "nerves" && !isGhostOther) {
        emissiveHex = "#ca8a04";
        emissiveIntensity = 0.28;
      }

      if (mat.userData.uXray) {
        mat.userData.uXray.value = useFresnelXray ? 1.0 : 0.0;
      }

      mat.color.set(colorHex);
      mat.emissive.set(emissiveHex);
      mat.emissiveIntensity = emissiveIntensity;
      mat.opacity = opacity;
      mat.transparent = useFresnelXray || opacity < 0.99;
      mat.depthWrite = !useFresnelXray && opacity >= 0.95;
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
    activeBlock,
    quizRevealTargetIds,
    clippingPlanes,
  ]);

  if (!layerState.visible) return null;

  // TMJ ginglymoarthrodial kinematics (hinge + anterior-inferior translation)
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
    const explodeAmp = canExplode ? explodedFactor * 0.55 : 0;

    // TMJ articular discs glide anteriorly & slightly inferiorly with condylar translation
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
        castShadow
        receiveShadow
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
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      {clipCoronal < 1.2 && (
        <mesh position={[0, 0, clipCoronal]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      {clipAxial < 1.35 && (
        <mesh position={[0, clipAxial, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial
            color="#fb7185"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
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

  if (!showLandmarks) return null;

  return (
    <group name="dental_landmark_pins">
      {DENTAL_LANDMARK_PINS.map((pin) => {
        const isSelected = selectedLandmarkId === pin.id;
        const isHovered = hoveredLandmarkId === pin.id;
        const isQuizReveal = quizRevealTargetIds.includes(pin.id);
        const radius = isQuizReveal ? 0.044 : isSelected || isHovered ? 0.036 : 0.025;

        return (
          <group key={pin.id} position={pin.position}>
            <mesh
              renderOrder={quizActive || isQuizReveal ? 12 : 2}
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
                emissive={
                  isQuizReveal
                    ? "#10b981"
                    : isSelected
                    ? "#0284c7"
                    : "#d97706"
                }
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

function AnesthesiaTargetOverlay() {
  const activeBlockId = useAtlasStore((s) => s.activeAnesthesiaBlockId);
  const ringRef = useRef<THREE.Mesh>(null);
  const block = useMemo(
    () => ANESTHESIA_BLOCKS.find((b) => b.id === activeBlockId) ?? null,
    [activeBlockId]
  );

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 4.2) * 0.22;
      ringRef.current.scale.set(s, s, s);
    }
  });

  if (!block) return null;

  return (
    <group position={block.injectionPoint}>
      <mesh renderOrder={10}>
        <sphereGeometry args={[0.042, 20, 20]} />
        <meshStandardMaterial
          color="#34d399"
          emissive="#10b981"
          emissiveIntensity={1.4}
          depthTest={false}
        />
      </mesh>
      <mesh ref={ringRef} renderOrder={9}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0.28}
          wireframe
          depthTest={false}
        />
      </mesh>
      <Html distanceFactor={4.5} position={[0, 0.1, 0]} center style={{ pointerEvents: "none" }}>
        <div className="whitespace-nowrap rounded-md border border-emerald-400/60 bg-emerald-950/90 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 shadow-xl backdrop-blur-md">
          💉 {block.shortName} Target
        </div>
      </Html>
    </group>
  );
}

function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraFlight = useAtlasStore((s) => s.cameraFlight);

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
      camera.position.distanceTo(animRef.current.destPos) < 0.015 &&
      controlsRef.current.target.distanceTo(animRef.current.destTarget) < 0.015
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
      minDistance={0.9}
      maxDistance={7.5}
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
      <color attach="background" args={["#070b12"]} />

      {/* 3-Point Medical Atlas Studio Lighting */}
      <hemisphereLight args={["#dbeafe", "#1e293b", 0.72]} />
      <directionalLight
        position={[3.5, 4.5, 4.5]}
        intensity={1.55}
        color="#fffbf0"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 1.5, 2]} intensity={0.75} color="#bae6fd" />
      <directionalLight position={[0, -2.5, -4]} intensity={0.65} color="#93c5fd" />
      <pointLight position={[0, -0.5, 2.2]} intensity={0.45} color="#fff7ed" />

      {/* Studio floor grid safely below the neck-clipped meshes (Y >= -1.10) */}
      <gridHelper
        args={[6, 24, "#1e293b", "#0f172a"]}
        position={[0, -1.25, 0]}
      />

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
      <AnesthesiaTargetOverlay />
      <CameraRig />
    </>
  );
}
