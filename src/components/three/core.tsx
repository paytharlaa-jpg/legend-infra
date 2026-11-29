"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { clone as skeletonClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ───────────── math helpers ───────────── */
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const map = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ease = (v: number, a: number, b: number) => smooth(map(v, a, b));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, l: number, dt: number) => lerp(a, b, 1 - Math.exp(-l * dt));
export function keys(p: number, k: [number, number][]) {
  if (p <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (p <= k[i][0]) return lerp(k[i - 1][1], k[i][1], smooth((p - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  }
  return k[k.length - 1][1];
}

/* ───────────── scroll progress shared with WebGL ───────────── */
export type Progress = { target: number; p: number; time: number; mx: number; my: number; alt: number; heading: number };
export const newProgress = (): Progress => ({ target: 0, p: 0, time: 0, mx: 0, my: 0, alt: 0, heading: 0 });

/** Maps a section's scroll range (top→top … bottom→bottom) into progress.target. */
export function useSectionProgress(ref: RefObject<HTMLElement | null>, prog: Progress, start = "top top", end = "bottom bottom") {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({ trigger: ref.current, start, end, onUpdate: (s) => (prog.target = s.progress) });
    prog.target = st.progress;
    const mv = (e: PointerEvent) => {
      prog.mx = (e.clientX / innerWidth) * 2 - 1;
      prog.my = -((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", mv, { passive: true });
    return () => {
      st.kill();
      removeEventListener("pointermove", mv);
    };
  }, [ref, prog, start, end]);
}

/** Inside a Canvas: damps prog.p toward prog.target every frame. Must be the first child. */
export function ProgressDriver({ prog, speed = 6 }: { prog: Progress; speed?: number }) {
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 20);
    prog.time += dt;
    prog.p = Math.abs(prog.p - prog.target) < 1e-5 ? prog.target : damp(prog.p, prog.target, speed, dt);
  }, -10);
  return null;
}

/* ───────────── models ───────────── */
export const MODEL = (name: string) => `/models/${name}.glb`;

type FitOpts = {
  /** target size along an axis, in world units */
  height?: number;
  length?: number;
  /** drop meshes whose bounding box is this many times larger than the median (stray ground planes) */
  outlier?: number;
  shadows?: boolean;
  /** model contains duplicated/coincident surfaces: give every mesh its own depth priority */
  zfix?: boolean;
};

/**
 * Cleans up common Sketchfab/FBX export problems once per material:
 *  - one-sided or flipped faces render as holes → draw both sides
 *  - textures shimmer at grazing angles → anisotropic filtering
 *  - semi-transparent glass flickers when depth-sorted per frame → stable depth writes
 */
const fixed = new WeakSet<THREE.Material>();
function fixMaterial(mat: THREE.MeshStandardMaterial) {
  if (!mat || fixed.has(mat)) return;
  fixed.add(mat);
  // exported FBX materials often claim full metalness; only real metals keep it
  if (mat.metalness > 0.5 && !mat.metalnessMap && !/metal|steel|iron|chrome|rim|alu/i.test(mat.name)) mat.metalness = 0.05;
  // keep the file's own side setting; only stabilise blended glass
  if (mat.transparent) mat.depthWrite = mat.opacity > 0.6;
  if (mat.alphaTest === 0 && mat.map && mat.transparent && mat.opacity >= 0.99) {
    // texture alpha (railings, foliage): cut out instead of blending → no sorting flicker
    mat.transparent = false;
    mat.alphaTest = 0.5;
    mat.depthWrite = true;
  }
  ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"].forEach((k) => {
    const t = (mat as unknown as Record<string, THREE.Texture | null>)[k];
    if (t) {
      t.anisotropy = 8;
      t.needsUpdate = true;
    }
  });
  mat.needsUpdate = true;
}

/**
 * Loads a GLB, clones it, recentres it so its footprint centre sits on the origin
 * with its base on y=0, and scales it to the requested size.
 */
export function useModel(name: string, opts: FitOpts = {}) {
  const gltf = useGLTF(MODEL(name));
  return useMemo(() => {
    const root = skeletonClone(gltf.scene) as THREE.Object3D;
    const meshes: THREE.Mesh[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        meshes.push(m);
        m.castShadow = opts.shadows !== false;
        m.receiveShadow = true;
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => fixMaterial(mat as THREE.MeshStandardMaterial));
        // crane ropes/cables are zero-thickness ribbons: edge-on they vanish and reappear every
        // frame (visible blinking), so hide them — and the bucket that hung from them
        const mName = (Array.isArray(m.material) ? m.material[0] : m.material)?.name ?? "";
        if (/^(ropes?|cables?|bucket)$/i.test(mName)) m.visible = false;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const gs = m.geometry.boundingBox!.getSize(new THREE.Vector3());
        const big = Math.max(gs.x, gs.y, gs.z);
        if (!Array.isArray(m.material) && big > 0 && Math.min(gs.x, gs.y, gs.z) < big * 0.004) {
          const dm = (m.material as THREE.Material).clone();
          dm.polygonOffset = true;
          dm.polygonOffsetFactor = -2;
          dm.polygonOffsetUnits = -2;
          m.material = dm;
        }
        m.frustumCulled = !(m as unknown as THREE.SkinnedMesh).isSkinnedMesh;
      }
    });
    if (opts.zfix) {
      // stacked duplicate faces fight for the same depth and flicker; a per-mesh polygon offset
      // makes the winner deterministic so the surface is stable while the camera moves
      meshes.forEach((m, i) => {
        if (Array.isArray(m.material)) return;
        const dm = (m.material as THREE.Material).clone();
        dm.polygonOffset = true;
        dm.polygonOffsetFactor = -(i % 24) * 0.35;
        dm.polygonOffsetUnits = -(i % 24) * 0.35;
        m.material = dm;
      });
    }
    root.updateMatrixWorld(true);
    if (opts.outlier) {
      const sizes = meshes.map((m) => new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).length());
      const med = [...sizes].sort((a, b) => a - b)[Math.floor(sizes.length / 2)] || 1;
      meshes.forEach((m, i) => {
        if (sizes[i] > med * opts.outlier!) m.visible = false;
      });
    }
    const box = new THREE.Box3();
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.visible && !(m as unknown as THREE.SkinnedMesh).isSkinnedMesh) box.expandByObject(m);
    });
    // skinned-only models have no static bounds: fall back to the full object
    if (box.isEmpty()) box.setFromObject(root, true);
    if (box.isEmpty()) box.set(new THREE.Vector3(), new THREE.Vector3(1, 1, 1));
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    let s = 1;
    if (opts.height && size.y > 0) s = opts.height / size.y;
    else if (opts.length) s = opts.length / Math.max(size.x, size.z);
    const wrap = new THREE.Group();
    root.position.set(-centre.x, -box.min.y, -centre.z);
    wrap.add(root);
    wrap.scale.setScalar(s);
    return { object: wrap, inner: root, size: size.clone().multiplyScalar(s), scale: s, animations: gltf.animations };
  }, [gltf, opts.height, opts.length, opts.outlier, opts.shadows, opts.zfix]);
}

/** Finds the first node whose name contains `part`. */
export function findPart(root: THREE.Object3D, part: string) {
  let hit: THREE.Object3D | undefined;
  root.traverse((o) => {
    if (!hit && o.name.toLowerCase().includes(part.toLowerCase())) hit = o;
  });
  return hit;
}

/**
 * Re-parents `node` under a new pivot placed at `pivotLocal` (in node-parent space)
 * so it can be rotated around that point. Returns the pivot.
 */
export function makePivot(node: THREE.Object3D, pivotLocal: THREE.Vector3) {
  const parent = node.parent!;
  const pivot = new THREE.Group();
  pivot.position.copy(pivotLocal);
  parent.add(pivot);
  node.position.sub(pivotLocal);
  pivot.add(node);
  return pivot;
}

