"use client";
/** The city around the plot, so the drone flies over a living neighbourhood instead of empty land. */
import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { Progress } from "./core";
import { RisingBuilding } from "./RisingBuilding";
import { Prop } from "./parts";
import { Ground as TexGround } from "./stage";

// road layout (main road z=70 is drawn by the scene)
const ROADS_X = [-118, 118]; // north–south roads
const ROADS_Z = [-118, 196]; // east–west roads
const SPAN = 620;

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function Roads() {
  return (
    <group>
      {ROADS_X.map((x) => (
        <group key={x}>
          <TexGround w={14} h={SPAN * 2} kind="asphalt" tile={12} position={[x, 0.06, 0]} />
          <TexGround w={4} h={SPAN * 2} kind="concrete" tile={4} position={[x - 9, 0.08, 0]} />
          <TexGround w={4} h={SPAN * 2} kind="concrete" tile={4} position={[x + 9, 0.08, 0]} />
        </group>
      ))}
      {ROADS_Z.map((z) => (
        <group key={z}>
          <TexGround w={SPAN * 2} h={14} kind="asphalt" tile={12} position={[0, 0.06, z]} />
          <TexGround w={SPAN * 2} h={4} kind="concrete" tile={4} position={[0, 0.08, z - 9]} />
          <TexGround w={SPAN * 2} h={4} kind="concrete" tile={4} position={[0, 0.08, z + 9]} />
        </group>
      ))}
      {/* pavements along the main road */}
      <TexGround w={SPAN * 2} h={4} kind="concrete" tile={4} position={[0, 0.08, 61]} />
      <TexGround w={SPAN * 2} h={4} kind="concrete" tile={4} position={[0, 0.08, 79]} />
    </group>
  );
}

/** Lawns for the residential block and the parks. */
function Lawns() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f8a4a", roughness: 1 }), []);
  const lawns: [number, number, number, number][] = [
    [0, 138, 220, 106], // residential block across the main road
    [-200, 138, 150, 106],
    [200, -200, 150, 150], // park behind the east towers
  ];
  return (
    <group>
      {lawns.map(([x, z, w, d], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.05, z]} receiveShadow material={mat}>
          <planeGeometry args={[w, d]} />
        </mesh>
      ))}
    </group>
  );
}

/** Instanced street trees along every road. */
function Trees({ clear = 0 }: { clear?: number }) {
  const { trunks, crowns } = useMemo(() => {
    const r = seeded(19);
    const pts: [number, number, number][] = [];
    const along = (fixed: number, axis: "x" | "z", side: number) => {
      for (let t = -300; t <= 300; t += 17) {
        if (Math.abs(t) < 75 && axis === "z" && Math.abs(fixed - 70) < 30) continue; // keep the site gates clear
        const jitter = (r() - 0.5) * 4;
        pts.push(axis === "z" ? [t + jitter, fixed + side, 0.7 + r() * 0.6] : [fixed + side, t + jitter, 0.7 + r() * 0.6]);
      }
    };
    along(70, "z", -12);
    along(70, "z", 12);
    ROADS_Z.forEach((z) => (along(z, "z", -12), along(z, "z", 12)));
    ROADS_X.forEach((x) => (along(x, "x", -12), along(x, "x", 12)));
    if (clear) for (let i = pts.length - 1; i >= 0; i--) if (Math.hypot(pts[i][0], pts[i][1]) < clear) pts.splice(i, 1);
    const trunkG = new THREE.CylinderGeometry(0.22, 0.32, 3.2, 6);
    trunkG.translate(0, 1.6, 0);
    const crownG = new THREE.IcosahedronGeometry(2.4, 1);
    crownG.translate(0, 4.6, 0);
    const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: "#5b4433", roughness: 1 }), pts.length);
    const crowns = new THREE.InstancedMesh(crownG, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, flatShading: true }), pts.length);
    const M = new THREE.Matrix4(),
      Q = new THREE.Quaternion(),
      E = new THREE.Euler(),
      S = new THREE.Vector3(),
      P = new THREE.Vector3(),
      C = new THREE.Color();
    pts.forEach(([x, z, s], i) => {
      P.set(x, 0, z);
      Q.setFromEuler(E.set(0, r() * 6, 0));
      S.setScalar(s * 1.6);
      M.compose(P, Q, S);
      trunks.setMatrixAt(i, M);
      crowns.setMatrixAt(i, M);
      crowns.setColorAt(i, C.setHSL(0.24 + r() * 0.06, 0.38, 0.28 + r() * 0.1));
    });
    trunks.castShadow = crowns.castShadow = true;
    crowns.receiveShadow = true;
    return { trunks, crowns };
  }, [clear]);
  return (
    <group>
      <primitive object={trunks} />
      <primitive object={crowns} />
    </group>
  );
}

/** Street lights on the cross roads, glowing at night. */
function CrossLights({ night, clear = 0 }: { night: () => number; clear?: number }) {
  const { poles, heads, mat } = useMemo(() => {
    const pts: [number, number][] = [];
    for (let t = -300; t <= 300; t += 32) {
      ROADS_X.forEach((x) => pts.push([x + 8, t]));
      ROADS_Z.forEach((z) => pts.push([t, z + 8]));
    }
    if (clear) for (let i = pts.length - 1; i >= 0; i--) if (Math.hypot(pts[i][0], pts[i][1]) < clear) pts.splice(i, 1);
    const poleG = new THREE.CylinderGeometry(0.12, 0.16, 9, 6);
    poleG.translate(0, 4.5, 0);
    const headG = new THREE.BoxGeometry(1.6, 0.25, 0.5);
    headG.translate(0, 9, 0);
    const mat = new THREE.MeshStandardMaterial({ color: "#fff1cf", emissive: new THREE.Color("#ffcf7a"), emissiveIntensity: 0 });
    const poles = new THREE.InstancedMesh(poleG, new THREE.MeshStandardMaterial({ color: "#34322e", metalness: 0.6, roughness: 0.45 }), pts.length);
    const heads = new THREE.InstancedMesh(headG, mat, pts.length);
    const M = new THREE.Matrix4();
    pts.forEach(([x, z], i) => {
      M.makeTranslation(x, 0, z);
      poles.setMatrixAt(i, M);
      heads.setMatrixAt(i, M);
    });
    return { poles, heads, mat };
  }, [clear]);
  useFrame(() => (mat.emissiveIntensity = night() * 4));
  return (
    <group>
      <primitive object={poles} />
      <primitive object={heads} />
    </group>
  );
}

/** `clear`: drop trees/lamps within this radius of the plot (keeps an orbiting camera from flying through them); `villas`: show the residential row. */
export function Neighborhood({ prog, night, clear = 0, villas = true, towers = true }: { prog: Progress; night: (p: number) => number; clear?: number; villas?: boolean; towers?: boolean }) {
  const one = () => 1;
  const glow = (p: number) => night(p) * 0.75;
  return (
    <group>
      <Roads />
      <Lawns />
      <Trees clear={clear} />
      <CrossLights night={() => night(prog.p)} clear={clear} />

      {/* residential row across the main road */}
      {villas && (
        <>
          <Prop name="villa" height={10} outlier={6} position={[-70, 0, 128]} rotation={Math.PI} />
          <Prop name="villa" height={10} outlier={6} position={[0, 0, 132]} rotation={Math.PI} />
          <Prop name="villa" height={10} outlier={6} position={[70, 0, 128]} rotation={Math.PI} />
        </>
      )}

      {/* a neighbour going up on the west block */}
      <Prop name="under-construction" height={30} position={[-180, 0, 10]} rotation={0.4} tint={0.7} />
      <Prop name="mobile-crane" height={26} position={[-160, 0, 40]} rotation={1.2} />

      {/* finished towers around the site, lit at night */}
      {towers && (
        <>
          <RisingBuilding name="skyscraper" height={92} prog={prog} frame={one} finished={one} glow={glow} scaffold={false} position={[185, 0, -40]} rotation={0.6} />
          <RisingBuilding name="skyscraper" height={74} prog={prog} frame={one} finished={one} glow={glow} scaffold={false} position={[175, 0, 120]} rotation={2.2} />
          <RisingBuilding name="skyscraper" height={104} prog={prog} frame={one} finished={one} glow={glow} scaffold={false} position={[-40, 0, -200]} rotation={1.4} />
          <RisingBuilding name="skyscraper" height={84} prog={prog} frame={one} finished={one} glow={glow} scaffold={false} position={[-200, 0, -190]} rotation={2.8} />
        </>
      )}
    </group>
  );
}
