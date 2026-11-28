"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { keys, useModel, type Progress } from "./core";
import { Prop } from "./parts";
import { Ground as TexGround, HORIZON } from "./stage";

const CRANE_H = 48;
const BUILD_X = 19; // building centre (to the right of the crane)
const BUILD_H = 24;
const ROOF = BUILD_H - 2.3; // top slab sits below the parapet/railings
const JIB_Y = 40.2; // underside of the jib (model units ≈ metres at this scale)

// slew: π = jib pointing at the camera (+z); 1.5π = pointing right (+x)
const slewAt = (p: number) => keys(p, [[0, Math.PI], [0.34, Math.PI], [0.64, Math.PI * 1.5], [1, Math.PI * 1.5]]);
// the KB-405 has a luffing (angled) jib: the hook hangs from its real tip, measured at load time
const JIB = { r: BUILD_X, y: JIB_Y };
const loadY = (p: number) => keys(p, [[0, 0.5], [0.08, 0.5], [0.32, 32], [0.64, 32], [0.82, ROOF + 0.4], [1, ROOF + 0.4]]);
const released = (p: number) => p > 0.84;

function Crane({ prog }: { prog: Progress }) {
  const { object } = useModel("tower-crane-b", { height: CRANE_H, zfix: true });
  const slew = useMemo(() => {
    if (object.userData.__slew) return object.userData.__slew as THREE.Group;
    object.updateMatrixWorld(true);
    object.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o as THREE.Mesh).castShadow = false) : null));
    let base: THREE.Object3D | undefined;
    const movers: THREE.Object3D[] = [];
    object.traverse((o) => {
      if (o.name === "base") base = o;
      if (o.name === "turnable_platform" || o.name === "boom") movers.push(o);
    });
    const axis = new THREE.Box3().setFromObject(base!).getCenter(new THREE.Vector3());
    const parent = movers[0].parent!;
    const g = new THREE.Group();
    g.position.copy(parent.worldToLocal(axis.clone()));
    parent.add(g);
    g.updateMatrixWorld(true);
    movers.forEach((m) => g.attach(m));
    // where the slew axis ends up in world space (object is centred on its bbox)
    g.userData.axisWorld = axis.clone();
    object.userData.__slew = g;
    return g;
  }, [object]);

  const { gl } = useThree();
  void gl;
  useFrame(() => {
    // model jib points -z at rotation 0 → direction (-sinθ, 0, -cosθ); θ=π faces the camera
    slew.rotation.y = slewAt(prog.p);
  });
  return <primitive object={object} />;
}

function Hook({ prog, axis }: { prog: Progress; axis: THREE.Vector3 }) {
  const trolley = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null);
  const hook = useRef<THREE.Group>(null);
  const load = useRef<THREE.Group>(null);
  const placed = useRef<THREE.Group>(null);
  const rods = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        x: (i % 4) * 0.16 - 0.24,
        y: Math.floor(i / 4) * 0.16,
      })),
    []
  );
  useFrame(() => {
    const p = prog.p;
    const a = slewAt(p);
    const r = JIB.r;
    const x = axis.x - Math.sin(a) * r;
    const z = axis.z - Math.cos(a) * r;
    const ly = released(p) ? ROOF + 4 + (p - 0.84) * 30 : loadY(p) + 2.6;
    const cableLen = Math.max(0.5, JIB.y - ly);
    trolley.current!.position.set(x, JIB.y, z);
    trolley.current!.rotation.y = a;
    cable.current!.scale.y = cableLen;
    cable.current!.position.y = -cableLen / 2;
    hook.current!.position.y = -cableLen;
    // gentle sway while moving
    const sway = Math.sin(prog.time * 1.3) * 0.02 * (p > 0.3 && p < 0.7 ? 1 : 0.3);
    hook.current!.rotation.z = sway;
    load.current!.visible = !released(p);
    placed.current!.visible = released(p);
  });

  const steel = (
    <group>
      {rods.map((r, i) => (
        <mesh key={i} position={[0, r.y, r.x]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 9, 8]} />
          <meshStandardMaterial color="#6d6a66" metalness={0.85} roughness={0.35} />
        </mesh>
      ))}
      {[-2.5, 2.5].map((x) => (
        <mesh key={x} position={[x, 0.18, 0]} castShadow>
          <boxGeometry args={[0.2, 0.5, 0.75]} />
          <meshStandardMaterial color="#d9a634" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group>
      <group ref={trolley}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <boxGeometry args={[1.4, 0.5, 1.2]} />
          <meshStandardMaterial color="#2a2825" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh ref={cable}>
          <cylinderGeometry args={[0.08, 0.08, 1, 8]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <group ref={hook}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[0.8, 0.9, 0.5]} />
            <meshStandardMaterial color="#e8b23a" roughness={0.5} metalness={0.3} />
          </mesh>
          <mesh position={[0, -1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.3, 0.09, 8, 18, Math.PI * 1.5]} />
            <meshStandardMaterial color="#b8452f" metalness={0.6} roughness={0.4} />
          </mesh>
          <group ref={load} position={[0, -2.6, 0]}>
            {[-2.5, 2.5].map((x) => (
              <mesh key={x} position={[x / 2, 0.75, 0]} rotation={[0, 0, x > 0 ? -1.05 : 1.05]}>
                <cylinderGeometry args={[0.06, 0.06, 2.9, 6]} />
                <meshStandardMaterial color="#222" />
              </mesh>
            ))}
            {steel}
          </group>
        </group>
      </group>
      <group ref={placed} position={[axis.x + JIB.r, ROOF + 0.4, axis.z]} rotation={[0, Math.PI / 2, 0]}>
        {steel}
      </group>
    </group>
  );
}

function Rig({ prog }: { prog: Progress }) {
  const { camera, size } = useThree();
  const curve = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3([
        new THREE.Vector3(4, 3, 58),
        new THREE.Vector3(2, 12, 62),
        new THREE.Vector3(18, 26, 70),
        new THREE.Vector3(34, 32, 60),
        new THREE.Vector3(38, 30, 48),
      ]),
      tgt: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 18, 14),
        new THREE.Vector3(0, 30, 12),
        new THREE.Vector3(10, 32, 8),
        new THREE.Vector3(18, 27, 7),
        new THREE.Vector3(17, 23, 7),
      ]),
    }),
    []
  );
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    curve.pos.getPoint(prog.p, P);
    curve.tgt.getPoint(prog.p, T);
    if (size.width / size.height < 1) P.sub(T).multiplyScalar(1.6).add(T);
    P.x += prog.mx * 1.5;
    P.y += prog.my * 1;
    camera.position.copy(P);
    camera.lookAt(T);
  });
  return null;
}

export default function CraneScene({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog(HORIZON, 150, 700);
    return () => void (scene.fog = null);
  }, [scene]);
  // crane is centred on its bbox; the slew axis sits near the origin — read it once the model is ready
  const axis = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  return (
    <>
      <Rig prog={prog} />
      <directionalLight
        position={[40, 70, 50]}
        intensity={3}
        color="#fff0d8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
      <hemisphereLight args={["#e3ecf4", "#9b8768", 0.5]} />
      <TexGround w={1800} h={1800} kind="dirt" tile={18} />
      <TexGround w={70} h={46} kind="concrete" tile={6} position={[12, 0.03, 7]} />
      <AxisCrane prog={prog} axis={axis} />
      <Prop name="backhoe" length={8.5} position={[-14, 0, 24]} rotation={0.6} />
      <Prop name="barriers" length={10} position={[8, 0, 32]} rotation={0} />
    </>
  );
}

/** Mounts the crane, then reads its real slew axis so the hook follows the jib exactly. */
function AxisCrane({ prog, axis }: { prog: Progress; axis: THREE.Vector3 }) {
  const { object } = useModel("tower-crane-b", { height: CRANE_H, zfix: true });
  useMemo(() => {
    object.updateMatrixWorld(true);
    let base: THREE.Object3D | undefined;
    object.traverse((o) => {
      if (!base && o.name === "base") base = o;
    });
    if (base) {
      const c = new THREE.Box3().setFromObject(base).getCenter(new THREE.Vector3());
      axis.set(c.x, 0, c.z);
      let boom: THREE.Object3D | undefined;
      object.traverse((o) => {
        if (!boom && o.name === "boom") boom = o;
      });
      if (boom) {
        // jib points -z at rest; its tip is the far, high end of the boom
        const b = new THREE.Box3().setFromObject(boom);
        JIB.r = Math.abs(b.min.z - c.z) - 0.4;
        JIB.y = b.max.y - 0.6;
      }
    }
  }, [object, axis]);
  return (
    <>
      <Crane prog={prog} />
      <Hook prog={prog} axis={axis} />
      <Prop name="under-construction" height={BUILD_H} position={[axis.x + JIB.r, 0, axis.z]} rotation={Math.PI / 2} tint={0.68} />
    </>
  );
}
