"use client";
/**
 * Hero story: one day on a Legend Infra site — dawn to night.
 * 01 dawn, empty plot · 02 dump truck + excavator break ground · 03 mixer pours the slab
 * 04 frame rises · 05 golden hour, facade closes · 06 night, windows glow.
 * No tower cranes or thin cables (they shimmered); every moving thing is solid.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ease, keys, lerp, map, type Progress } from "./core";
import { RisingBuilding } from "./RisingBuilding";
import { Prop, Vehicle, type PathFn } from "./parts";
import { Ground as TexGround, Pile } from "./stage";
import { Neighborhood } from "./Neighborhood";

/* ───────── time of day ───────── */
// [progress, zenith, horizon]
const SKY: [number, string, string][] = [
  [0.0, "#3b4a6b", "#f2a978"],
  [0.14, "#6f93c4", "#f3d9bd"],
  [0.3, "#7ea6d6", "#e4ecf2"],
  [0.7, "#7aa0cf", "#e8e4dc"],
  [0.84, "#5a74a6", "#f4a35e"],
  [0.92, "#232a4a", "#c96d48"],
  [1.0, "#05070f", "#1b1c2b"],
];
const night = (p: number) => ease(p, 0.88, 0.99);
const cA = new THREE.Color(),
  cB = new THREE.Color();
function skyAt(p: number, i: 1 | 2, out: THREE.Color) {
  for (let k = 1; k < SKY.length; k++) {
    if (p <= SKY[k][0] || k === SKY.length - 1) {
      const t = map(p, SKY[k - 1][0], SKY[k][0]);
      return out.copy(cA.set(SKY[k - 1][i])).lerp(cB.set(SKY[k][i]), t * t * (3 - 2 * t));
    }
  }
  return out;
}

function Sky({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunAmt: { value: 1 } },
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sunDir; uniform float sunAmt; varying vec3 vP;
          void main(){ float h = clamp(vP.y * 1.7 + 0.06, 0., 1.); vec3 c = mix(bottom, top, pow(h, .75));
          float s = max(dot(vP, normalize(sunDir)), 0.);
          c += vec3(1., .82, .55) * (pow(s, 400.) * 2.2 + pow(s, 10.) * .32) * sunAmt;
          gl_FragColor = vec4(c, 1.); }`,
      }),
    []
  );
  const stars = useMemo(() => {
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const arr = new Float32Array(1400 * 3);
    for (let i = 0; i < 1400; i++) {
      const a = rnd() * Math.PI * 2,
        y = 0.08 + rnd() * 0.92,
        d = Math.sqrt(1 - y * y);
      arr.set([Math.cos(a) * d * 850, y * 850, Math.sin(a) * d * 850], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const starMat = useRef<THREE.PointsMaterial>(null);
  const dome = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    scene.fog = new THREE.Fog("#e4ecf2", 420, 1700);
    return () => void (scene.fog = null);
  }, [scene]);
  useFrame((st) => {
    const p = prog.p;
    // the sky travels with the drone so it never falls outside the view distance
    if (dome.current) dome.current.position.copy(st.camera.position);
    skyAt(p, 1, mat.uniforms.top.value);
    skyAt(p, 2, mat.uniforms.bottom.value);
    (scene.fog as THREE.Fog).color.copy(mat.uniforms.bottom.value);
    // sun: rises in the east, arcs over, sets in the west
    const el = keys(p, [[0, 0.04], [0.3, 0.9], [0.7, 0.95], [0.86, 0.18], [0.95, -0.08], [1, -0.2]]);
    const az = lerp(-1.1, 1.5, p);
    tmp.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    mat.uniforms.sunDir.value.copy(tmp);
    const n = night(p);
    mat.uniforms.sunAmt.value = 1 - n;
    if (sun.current) {
      sun.current.position.copy(tmp).multiplyScalar(260);
      sun.current.intensity = keys(p, [[0, 1.1], [0.16, 2.6], [0.75, 2.8], [0.88, 1.6], [0.95, 0.25], [1, 0.08]]);
      sun.current.color.setRGB(1, keys(p, [[0, 0.7], [0.2, 0.95], [0.75, 0.95], [0.88, 0.68], [1, 0.6]]), keys(p, [[0, 0.5], [0.2, 0.88], [0.75, 0.88], [0.88, 0.45], [1, 0.6]]));
    }
    if (hemi.current) {
      hemi.current.intensity = keys(p, [[0, 0.5], [0.2, 0.8], [0.8, 0.7], [1, 0.18]]);
      hemi.current.color.copy(mat.uniforms.top.value);
    }
    scene.environmentIntensity = keys(p, [[0, 0.55], [0.18, 1], [0.8, 0.9], [0.92, 0.35], [1, 0.12]]);
    if (starMat.current) starMat.current.opacity = n;
  });
  return (
    <group>
      <group ref={dome}>
      <mesh material={mat} renderOrder={-1}>
        <sphereGeometry args={[900, 32, 16]} />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial ref={starMat} size={1.6} color="#fff3d6" transparent opacity={0} sizeAttenuation={false} fog={false} depthWrite={false} />
      </points>
      </group>
      <hemisphereLight ref={hemi} args={["#cfe0ea", "#8a7356", 0.6]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-camera-far={600}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
    </group>
  );
}

/* ───────── camera storyboard ───────── */
const SHOTS: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [430, 160, 540], [0, 10, 0]], // drone far out over the city
  [0.07, [240, 96, 310], [0, 8, 10]], // flying in toward the plot
  [0.14, [-150, 24, 146], [-60, 4, 64]], // low over the main road: truck arriving
  [0.235, [-74, 13, 70], [-36, 4, 30]], // truck reverses in
  [0.3, [-62, 15, 62], [-35, 4, 28]], // at the excavator
  [0.4, [72, 30, 112], [14, 2, 22]], // over the fresh slab
  [0.55, [-92, 54, 102], [0, 26, 0]], // frame climbing
  [0.72, [112, 102, 62], [0, 44, 0]], // high orbit above the scaffold
  [0.86, [132, 38, 142], [0, 34, 0]], // golden hour facade
  [1.0, [-44, 6, 134], [0, 40, 0]], // night: low hero shot
];
/** Drone camera: follows the storyboard, banks into turns and hovers slightly like real aerial footage. */
function Rig({ prog }: { prog: Progress }) {
  const { camera, size } = useThree();
  const c = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s[1])), false, "centripetal"),
      tgt: new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s[2])), false, "centripetal"),
    }),
    []
  );
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(), []);
  const last = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const roll = useRef(0);
  useFrame((st, dt) => {
    const p = prog.p;
    let i = 1;
    while (i < SHOTS.length - 1 && p > SHOTS[i][0]) i++;
    const local = Math.min(1, Math.max(0, (p - SHOTS[i - 1][0]) / (SHOTS[i][0] - SHOTS[i - 1][0])));
    const u = (i - 1 + local) / (SHOTS.length - 1);
    c.pos.getPoint(u, P);
    c.tgt.getPoint(u, T);
    if (size.width / size.height < 1) P.sub(T).multiplyScalar(1 + (1 - size.width / size.height) * 1.1).add(T);
    // hover: a drone never sits perfectly still
    const t = st.clock.elapsedTime;
    P.x += Math.sin(t * 0.7) * 0.35 + prog.mx * 2.5;
    P.y += Math.sin(t * 1.3) * 0.3 + prog.my * 1.5;
    P.z += Math.cos(t * 0.55) * 0.3;
    // bank into sideways movement
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    const lateral = last.lengthSq() ? P.clone().sub(last).dot(right) : 0;
    last.copy(P);
    const target = THREE.MathUtils.clamp(-lateral * 0.06, -0.14, 0.14);
    roll.current += (target - roll.current) * Math.min(1, dt * 3);
    camera.position.copy(P);
    camera.lookAt(T);
    camera.rotateZ(roll.current);
    // telemetry for the on-screen drone HUD
    prog.alt = P.y;
    prog.heading = (Math.atan2(T.x - P.x, -(T.z - P.z)) * 180) / Math.PI;
  });
  return null;
}

/* ───────── site pieces ───────── */
export function Hoarding() {
  const mat = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = 128;
    const x = cv.getContext("2d")!;
    x.fillStyle = "#17150f";
    x.fillRect(0, 0, 1024, 128);
    x.fillStyle = "#c9a24b";
    x.fillRect(0, 0, 1024, 7);
    x.fillRect(0, 121, 1024, 7);
    x.font = "bold 62px Arial Narrow, Arial, sans-serif";
    x.textBaseline = "middle";
    x.fillText("LEGEND INFRA", 34, 66);
    x.fillStyle = "#e9dfcb";
    x.font = "600 24px Arial, sans-serif";
    x.fillText("BUILDING LEGENDS  ·  RESIDENTIAL  ·  COMMERCIAL", 470, 66);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }, []);
  const segs = useMemo(() => {
    const H = 3.2;
    const out: { p: [number, number, number]; len: number; r: number; m: THREE.MeshStandardMaterial }[] = [];
    const add = (ax: number, az: number, bx: number, bz: number) => {
      const len = Math.hypot(bx - ax, bz - az);
      const t = mat.clone();
      t.repeat.set(len / 26, 1);
      t.needsUpdate = true;
      out.push({ p: [(ax + bx) / 2, H / 2, (az + bz) / 2], len, r: Math.atan2(-(bz - az), bx - ax), m: new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }) });
    };
    add(-66, -50, 66, -50);
    add(-66, -50, -66, 58);
    add(66, -50, 66, 58);
    add(-66, 58, -46, 58); // gap for the truck gate
    add(-26, 58, 16, 58);
    add(44, 58, 66, 58); // gap for the mixer gate
    return out;
  }, [mat]);
  return (
    <group>
      {segs.map((s, i) => (
        <mesh key={i} position={s.p} rotation={[0, s.r, 0]} castShadow receiveShadow material={s.m}>
          <boxGeometry args={[s.len, 3.2, 0.18]} />
        </mesh>
      ))}
    </group>
  );
}

function StreetLights({ prog }: { prog: Progress }) {
  const xs = useMemo(() => Array.from({ length: 21 }, (_, i) => -260 + i * 26), []);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff1cf", emissive: new THREE.Color("#ffcf7a"), emissiveIntensity: 0 }), []);
  useFrame(() => (lamp.emissiveIntensity = night(prog.p) * 4 + ease(prog.p, 0.84, 0.9) * 0.6));
  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 0, 80]}>
          <mesh position={[0, 4.5, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 9, 8]} />
            <meshStandardMaterial color="#34322e" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0.9, 8.9, 0]} material={lamp}>
            <boxGeometry args={[2, 0.28, 0.55]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Foundation: dug pit, then the concrete slab spreading out from the centre. */
function Foundation({ prog }: { prog: Progress }) {
  const pit = useRef<THREE.Group>(null);
  const slab = useRef<THREE.Group>(null);
  useFrame(() => {
    const p = prog.p;
    const d = ease(p, 0.14, 0.3);
    pit.current!.visible = d > 0.01;
    pit.current!.scale.set(Math.max(0.01, d), 1, Math.max(0.01, d));
    const s = ease(p, 0.36, 0.5);
    slab.current!.visible = s > 0.01;
    slab.current!.scale.set(Math.max(0.01, s), 1, Math.max(0.01, s));
  });
  return (
    <group>
      <group ref={pit}>
        <TexGround w={54} h={52} kind="mud" tile={8} position={[0, 0.04, 0]} />
      </group>
      <group ref={slab}>
        <TexGround w={50} h={48} kind="concrete" tile={6} position={[0, 0.1, 0]} />
      </group>
    </group>
  );
}

/** Earth pile next to the excavator, growing as the ground is dug. */
function GrowingPile({ prog }: { prog: Progress }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    const k = keys(prog.p, [[0.14, 0.05], [0.3, 1], [0.86, 1], [0.9, 0.6]]);
    g.current!.scale.set(0.5 + k * 0.5, Math.max(0.02, k), 0.5 + k * 0.5);
  });
  return (
    <group ref={g} position={[-50, 0, 20]}>
      <Pile position={[0, 0, 0]} radius={9} />
    </group>
  );
}

/* ───────── vehicle routes (front of each model is +z) ───────── */
const RIGHT = Math.PI / 2; // facing +x
const LEFT = -Math.PI / 2; // facing -x
const segment = (p: number, legs: [number, number, number, number, number][]) => {
  // legs: [pStart, pEnd, x, z, rot] waypoints — position eases between consecutive waypoints
  if (p <= legs[0][0]) return { x: legs[0][2], z: legs[0][3], rot: legs[0][4] };
  for (let i = 1; i < legs.length; i++) {
    const [, end, x, z, rot] = legs[i];
    if (p <= end) {
      const a = legs[i - 1];
      const t = ease(p, legs[i][0], end);
      return { x: lerp(a[2], x, t), z: lerp(a[3], z, t), rot: lerp(a[4], rot, Math.min(1, t * 3)) };
    }
  }
  const l = legs[legs.length - 1];
  return { x: l[2], z: l[3], rot: l[4] };
};
// dump truck: along the road → reverses through the gate to the excavator → drives back out and away
const truckPath: PathFn = (p) =>
  segment(p, [
    [0, 0, -280, 70, RIGHT],
    [0.08, 0.19, -36, 70, RIGHT],
    [0.19, 0.24, -36, 36, 0], // reverse in (front faces the road)
    [0.24, 0.31, -36, 36, 0], // loaded by the excavator
    [0.31, 0.35, -36, 70, 0], // drive out
    [0.35, 0.44, 280, 70, RIGHT],
  ]);

function Skyline({ prog }: { prog: Progress }) {
  const spots = useMemo(
    () => [
      { x: -420, z: -460, h: 84, r: 0.4 },
      { x: -230, z: -560, h: 104, r: 1.2 },
      { x: 20, z: -620, h: 92, r: 2.1 },
      { x: 270, z: -540, h: 112, r: 0.9 },
      { x: 470, z: -400, h: 76, r: 2.6 },
    ],
    []
  );
  const one = () => 1;
  const glow = (p: number) => night(p) * 0.7;
  return (
    <group>
      {spots.map((s, i) => (
        <RisingBuilding key={i} name="skyscraper" height={s.h} prog={prog} frame={one} finished={one} glow={glow} scaffold={false} position={[s.x, 0, s.z]} rotation={s.r} />
      ))}
    </group>
  );
}

export default function StoryScene({ prog }: { prog: Progress }) {
  return (
    <>
      <Sky prog={prog} />
      <Rig prog={prog} />
      <TexGround size={3000} kind="dirt" tile={18} />
      <TexGround w={1240} h={16} kind="asphalt" tile={12} position={[0, 0.06, 70]} />
      <Neighborhood prog={prog} night={night} />
      <Hoarding />
      <StreetLights prog={prog} />
      <Foundation prog={prog} />
      <GrowingPile prog={prog} />
      <Prop name="excavator" length={12} position={[-34, 0, 20]} rotation={Math.PI * 0.85} />
      <Vehicle name="dump-truck" length={12} prog={prog} path={truckPath} wheelGroup="Wheels" visible={(p) => p > 0.06 && p < 0.45} />
      <Prop name="roller-b" length={9} position={[34, 0, 32]} rotation={-0.5} />
      <Prop name="mobile-crane" height={34} position={[46, 0, -26]} rotation={-0.8} />
      <Prop name="backhoe" length={9} position={[-46, 0, -32]} rotation={0.7} />
      <Prop name="barriers" length={12} position={[-36, 0, 60]} rotation={Math.PI / 2} />
      <RisingBuilding
        name="skyscraper"
        height={64}
        prog={prog}
        frame={(p) => ease(p, 0.44, 0.72)}
        finished={(p) => ease(p, 0.56, 0.86)}
        glow={(p) => night(p)}
      />
      <Skyline prog={prog} />
    </>
  );
}
