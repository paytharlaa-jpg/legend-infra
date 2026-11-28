"use client";
/**
 * One shared WebGL canvas for the whole page.
 * Each 3D section renders through a <SceneView> (drei View) into the same context,
 * so the sky, shaders and textures are created once. Rendering is driven by the
 * GSAP ticker right after Lenis updates scroll, so 3D and DOM never drift apart.
 */
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, PerspectiveCamera, View, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ProgressDriver, MODEL, type Progress } from "./core";

/* ───────────── loading state shared with the DOM loader ───────────── */
type LoadState = { views: number; compiled: number; listeners: Set<() => void> };
const load: LoadState = { views: 0, compiled: 0, listeners: new Set() };
const emit = () => load.listeners.forEach((f) => f());
export function useScenesReady() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    load.listeners.add(f);
    return () => void load.listeners.delete(f);
  }, []);
  return { views: load.views, compiled: load.compiled };
}

export const ALL_MODELS = [
  "skyscraper", "tower-crane-b", "dump-truck", "mobile-crane",
  "excavator", "excavator-b", "backhoe", "roller-b", "villa", "under-construction", "barriers",
];
export const isLowPower = () =>
  typeof window !== "undefined" && (matchMedia("(max-width: 820px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4);

function TickerDriver() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const tick = () => advance(performance.now());
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [advance]);
  return null;
}

export function SceneCanvas() {
  const [low] = useState(isLowPower);
  useEffect(() => {
    ALL_MODELS.forEach((m) => useGLTF.preload(MODEL(m)));
  }, []);
  return (
    <Canvas
      frameloop="never"
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 1 }}
      shadows={low ? false : { type: THREE.PCFSoftShadowMap }}
      dpr={low ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: !low, powerPreference: "high-performance", alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.localClippingEnabled = true;
      }}
    >
      <TickerDriver />
      <View.Port />
    </Canvas>
  );
}

/** Compiles shaders + uploads textures for this view once everything has loaded. */
function Precompile() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      load.compiled++;
      emit();
    };
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((mat) => {
        Object.values(mat).forEach((v) => {
          if (v && (v as THREE.Texture).isTexture) gl.initTexture(v as THREE.Texture);
        });
      });
    });
    const p = (gl as THREE.WebGLRenderer & { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> }).compileAsync;
    if (p) p.call(gl, scene, camera).then(finish, finish);
    else {
      gl.compile(scene, camera);
      finish();
    }
    const t = setTimeout(finish, 8000);
    return () => clearTimeout(t);
  }, [gl, scene, camera]);
  return null;
}

/** Dev only: exposes each view's scene/camera/progress on window.__scenes for inspection. */
function DebugHook({ prog }: { prog: Progress }) {
  const { scene, camera, gl } = useThree();
  useEffect(() => {
    const w = window as unknown as { __scenes?: unknown[] };
    (w.__scenes ??= []).push({ scene, camera, gl, prog });
  }, [scene, camera, gl, prog]);
  return null;
}

export function SceneView({
  prog,
  camera,
  children,
  speed = 7,
  className,
  hdriBackground = true,
}: {
  /** false when the scene draws its own animated sky */
  hdriBackground?: boolean;
  prog: Progress;
  camera: { position: [number, number, number]; fov: number };
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  useEffect(() => {
    load.views++;
    emit();
    return () => {
      load.views--;
      emit();
    };
  }, []);
  return (
    <View className={className} style={{ position: "absolute", inset: 0 }}>
      <PerspectiveCamera makeDefault position={camera.position} fov={camera.fov} near={1.5} far={1400} />
      <ProgressDriver prog={prog} speed={speed} />
      {process.env.NODE_ENV !== "production" && <DebugHook prog={prog} />}
      <Suspense fallback={null}>
        <Environment files="/hdri/kloofendal_48d_partly_cloudy_puresky.hdr" background={hdriBackground} />
        {children}
        <Precompile />
      </Suspense>
    </View>
  );
}

/* ───────────── real-world PBR surfaces ───────────── */
const SURF = {
  dirt: "brown_mud_dry",
  mud: "brown_mud_rocks_01",
  asphalt: "asphalt_02",
  concrete: "concrete_floor_worn_001",
} as const;
export type Surface = keyof typeof SURF;
// linear multipliers that lift each (dark-ish) photo texture to a realistic albedo
/** Sky colour at the horizon of the HDRI — fog uses it so the ground melts into the sky. */
export const HORIZON = "#cdd4d9";

export const TINT: Record<Surface, THREE.Color> = {
  dirt: new THREE.Color(2.0, 2.05, 2.25),
  mud: new THREE.Color(1.7, 1.7, 1.8),
  asphalt: new THREE.Color(0.85, 0.85, 0.85),
  concrete: new THREE.Color(3.6, 3.5, 3.4),
};

/** Material props for a tiled PBR surface; `repeat` = tiles across the mesh UVs. */
export function useSurface(kind: Surface, repeat: [number, number]) {
  const id = SURF[kind];
  const maps = useTexture({
    map: `/textures/${id}_diff.webp`,
    normalMap: `/textures/${id}_nor.webp`,
    roughnessMap: `/textures/${id}_rough.webp`,
  });
  return useMemo(() => {
    const out: Record<string, THREE.Texture> = {};
    (Object.keys(maps) as (keyof typeof maps)[]).forEach((k) => {
      const t = maps[k].clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
      t.anisotropy = 8;
      if (k === "map") t.colorSpace = THREE.SRGBColorSpace;
      t.needsUpdate = true;
      out[k] = t;
    });
    return out as { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };
  }, [maps, repeat[0], repeat[1]]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Textured ground plane. */
export function Ground({ size = 600, kind = "dirt", tile = 6, y = 0, position = [0, 0, 0], rotationZ = 0, w, h, layer = position[1] > 0 ? (position[1] > 0.04 ? 2 : 1) : 0 }: {
  layer?: number; size?: number; kind?: Surface; tile?: number; y?: number; position?: [number, number, number]; rotationZ?: number; w?: number; h?: number }) {
  const W = w ?? size,
    H = h ?? size;
  const props = useSurface(kind, [W / tile, H / tile]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, rotationZ]} position={[position[0], y + layer * 0.08, position[2]]} receiveShadow renderOrder={layer}>
      <planeGeometry args={[W, H]} />
      <meshStandardMaterial
        {...props}
        color={TINT[kind]}
        normalScale={new THREE.Vector2(1.2, 1.2)}
        polygonOffset={layer > 0}
        polygonOffsetFactor={-layer * 2}
        polygonOffsetUnits={-layer * 2}
      />
    </mesh>
  );
}

/** A heap of excavated earth with a lumpy, textured surface. */
export function Pile({ position, radius, height }: { position: [number, number, number]; radius: number; height?: number }) {
  const props = useSurface("mud", [2, 2]);
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(radius, height ?? radius * 0.62, 28, 6);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (v.y > -((height ?? radius * 0.62) / 2) + 0.01) {
        const n = Math.sin(v.x * 1.7) * Math.cos(v.z * 1.3) * 0.18 * radius * 0.25;
        v.x += n;
        v.z += n * 0.7;
        v.y += Math.sin(v.x * 2.3 + v.z) * 0.12;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    g.translate(0, (height ?? radius * 0.62) / 2, 0);
    return g;
  }, [radius, height]);
  return (
    <mesh geometry={geo} position={position} castShadow receiveShadow>
      <meshStandardMaterial {...props} color={TINT.mud} />
    </mesh>
  );
}

/** DOM loader progress (models + textures + shader compile). */
export function useLoadPercent() {
  const { progress, active } = useProgress();
  const { views, compiled } = useScenesReady();
  const compileFrac = views ? compiled / views : 0;
  const pct = Math.round(progress * 0.85 + compileFrac * 15);
  const done = !active && progress >= 100 && views > 0 && compiled >= views;
  return { pct: Math.min(100, pct), done };
}
