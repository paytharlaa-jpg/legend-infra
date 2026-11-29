"use client";
/**
 * Concept 4 — Time-lapse.
 * One fixed camera, 24 months in a scroll: the frame is cast floor by floor, the facade follows,
 * and the light sweeps round the building day after day — windows glowing each night.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ease, keys, type Progress } from "../core";
import { RisingBuilding } from "../RisingBuilding";
import { Frame } from "../Frame";
import { Cove, triplanarMaterial, useConcreteTex } from "./studio";

const H = 70;
const facade = (p: number) => ease(p, 0.45, 0.85);
export const DAYS = 4; // light cycles shown across the scroll
/** 0 = deep night, 1 = noon */
export const daylight = (p: number) => {
  if (p > 0.9) return keys(p, [[0.9, 0.85], [1, 0.05]]); // final dusk
  return 0.5 - 0.5 * Math.cos(p * DAYS * Math.PI * 2);
};

function Lighting({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const C = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    const p = prog.p;
    const d = daylight(p);
    // the sun sweeps across the sky once per day
    const a = p * DAYS * Math.PI * 2 - Math.PI / 2;
    const el = 0.15 + 0.85 * d;
    if (sun.current) {
      sun.current.position.set(Math.cos(a) * 200 * (1.1 - el * 0.5), 40 + el * 190, Math.sin(a) * 160 * (1.1 - el * 0.5) + 60);
      // by night the same light becomes cool moonlight, so the building never disappears
      sun.current.intensity = 0.7 + d * 2.0;
      sun.current.color.copy(C.setRGB(0.62 + 0.38 * d, 0.7 + 0.28 * d, 0.95 - 0.35 * d * (1 - d) * 2));
    }
    if (hemi.current) hemi.current.intensity = 0.3 + d * 0.4;
    scene.environmentIntensity = 0.3 + d * 0.45;
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#eef1f5", "#4a4036", 0.5]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-camera-far={700}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
    </>
  );
}

function Rig({ prog }: { prog: Progress }) {
  const { camera } = useThree();
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(0, 34, 0), []);
  useFrame(() => {
    // locked-off tripod: only a slow push-in, like a real site camera
    const k = keys(prog.p, [[0, 1.08], [1, 0.94]]);
    P.set(-92 * k, 26 * k + 6, 128 * k);
    const asp = (camera as THREE.PerspectiveCamera).aspect;
    if (asp < 1) P.sub(T).multiplyScalar(1 + (1 - asp) * 1.5).add(T);
    camera.position.copy(P);
    camera.lookAt(T);
  });
  return null;
}

export default function TimelapseScene({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  const tex = useConcreteTex();
  const cove = useMemo(() => triplanarMaterial(tex, "#6a635a", 0.035, 0.7, 0.8), [tex]);
  useEffect(() => {
    scene.fog = new THREE.Fog("#3f3a34", 440, 950);
    return () => void (scene.fog = null);
  }, [scene]);
  // windows glow every night once the facade is there, and stay on at the end
  const glow = (p: number) => (1 - daylight(p)) * (p > 0.9 ? 1 : 0.75);
  return (
    <>
      <Lighting prog={prog} />
      <Rig prog={prog} />
      <Cove material={cove} radius={320} fillet={90} height={520} />
      <Frame prog={prog} height={H} start={0.04} end={0.5} cover={facade} fly={false} />
      <RisingBuilding name="skyscraper" height={H} prog={prog} frame={facade} finished={facade} glow={glow} scaffold={false} edge={false} position={[0, 0.2, 0]} />
    </>
  );
}
