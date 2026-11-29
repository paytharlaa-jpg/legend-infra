"use client";
/**
 * Concept 1 — Blueprint to reality.
 * 01 the tower is drawn in light on a blueprint · 02 concrete is cast up through the drawing
 * 03 glass & stone close in · 04 the blueprint room turns into a real concrete studio, lights on.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ease, keys, useModel, type Progress } from "../core";
import { RisingBuilding } from "../RisingBuilding";
import { Frame } from "../Frame";
import { Cove, StudioLights, drawingTex, triplanarMaterial, useConcreteTex } from "./studio";

const H = 70;
const draw = (p: number) => ease(p, 0.04, 0.34); // linework height
const facade = (p: number) => ease(p, 0.56, 0.84);
const real = (p: number) => ease(p, 0.72, 0.92); // blueprint → real studio
const lights = (p: number) => ease(p, 0.88, 0.99);

const NAVY = new THREE.Color("#0f2442");
const WARM = new THREE.Color("#a49b8e");

function Linework({ prog }: { prog: Progress }) {
  const { object } = useModel("skyscraper", { height: H });
  const { lines, mat, plane } = useMemo(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const mat = new THREE.LineBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.9, clippingPlanes: [plane], toneMapped: false });
    const hide = new THREE.MeshBasicMaterial({ visible: false });
    const lines = object.clone(true);
    lines.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), mat));
      m.material = hide;
      m.castShadow = false;
    });
    return { lines, mat, plane };
  }, [object]);
  useFrame(() => {
    const p = prog.p;
    plane.constant = 0.2 + draw(p) * H + 0.01;
    mat.opacity = 0.9 * (1 - ease(p, 0.5, 0.7));
    lines.visible = mat.opacity > 0.01 && draw(p) > 0.001;
  });
  return (
    <group position={[0, 0.2, 0]}>
      <primitive object={lines} />
    </group>
  );
}

function Room({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  const tex = useConcreteTex();
  const cove = useMemo(() => triplanarMaterial(tex, NAVY.clone(), 0.04, 0.55, 0.8), [tex]);
  const sheet = useMemo(() => {
    const t = drawingTex(true, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }, []);
  useEffect(() => {
    scene.fog = new THREE.Fog(NAVY.clone(), 420, 900);
    return () => void (scene.fog = null);
  }, [scene]);
  useFrame(() => {
    const r = real(prog.p);
    cove.color.copy(NAVY).lerp(WARM, r);
    (scene.fog as THREE.Fog).color.copy(cove.color).multiplyScalar(0.9);
    sheet.opacity = 1 - r;
    scene.environmentIntensity = 0.35 + r * 0.45 - lights(prog.p) * 0.3;
  });
  return (
    <group>
      <Cove material={cove} radius={320} fillet={90} height={520} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} material={sheet} receiveShadow>
        <planeGeometry args={[150, 150]} />
      </mesh>
    </group>
  );
}

function Rig({ prog }: { prog: Progress }) {
  const { camera } = useThree();
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(), []);
  useFrame((st) => {
    const p = prog.p;
    // starts looking down on the drawing like an architect, ends at eye level
    const ang = keys(p, [[0, 0.3], [0.4, 1.3], [0.84, 2.3], [1, 2.7]]);
    const dist = keys(p, [[0, 120], [0.34, 135], [0.6, 140], [1, 150]]);
    const h = keys(p, [[0, 120], [0.3, 70], [0.6, 50], [0.84, 30], [1, 14]]);
    const ty = keys(p, [[0, 4], [0.3, 26], [0.6, 34], [1, 38]]);
    P.set(Math.sin(ang) * dist, h, Math.cos(ang) * dist);
    T.set(0, ty, 0);
    const asp = (camera as THREE.PerspectiveCamera).aspect;
    if (asp < 1) P.sub(T).multiplyScalar(1 + (1 - asp) * 1.5).add(T);
    P.x += prog.mx * 3;
    P.y += prog.my * 2 + Math.sin(st.clock.elapsedTime * 0.6) * 0.3;
    camera.position.copy(P);
    camera.lookAt(T);
  });
  return null;
}

export default function BlueprintScene({ prog }: { prog: Progress }) {
  const key = useMemo(() => ({ current: null as THREE.DirectionalLight | null }), []);
  useFrame(() => {
    if (key.current) key.current.intensity = keys(prog.p, [[0, 0.6], [0.34, 1.4], [0.7, 2.2], [0.9, 2.2], [1, 0.9]]);
  });
  return (
    <>
      <StudioLights keyRef={(l) => void (key.current = l)} />
      <Rig prog={prog} />
      <Room prog={prog} />
      <Linework prog={prog} />
      <Frame prog={prog} height={H} start={0.3} end={0.62} cover={facade} fly={false} />
      <RisingBuilding name="skyscraper" height={H} prog={prog} frame={facade} finished={facade} glow={lights} scaffold={false} edge={false} position={[0, 0.2, 0]} />
    </>
  );
}
