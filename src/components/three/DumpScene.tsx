"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ease, keys, map, useModel, type Progress } from "./core";
import { Prop } from "./parts";
import { Ground as TexGround, HORIZON, useSurface } from "./stage";

const TRUCK_LEN = 12;
const STOP_X = -2; // where the truck stops (rear faces +x, toward the site)
const N = 260; // mud chunks

/** Komatsu dump truck with a tipping bed and spinning wheels. */
function Truck({ prog, onLip }: { prog: Progress; onLip: (v: THREE.Vector3) => void }) {
  const { object } = useModel("dump-truck", { length: TRUCK_LEN });
  const rig = useMemo(() => {
    if (object.userData.__rig) return object.userData.__rig as { bed: THREE.Group; wheels: THREE.Group[]; load: THREE.Mesh; lip: THREE.Object3D };
    object.updateMatrixWorld(true);
    const findName = (n: string) => {
      let hit: THREE.Object3D | undefined;
      object.traverse((o) => {
        if (!hit && o.name === n) hit = o;
      });
      return hit;
    };
    const pivotAt = (node: THREE.Object3D, worldPoint: THREE.Vector3) => {
      const parent = node.parent!;
      const g = new THREE.Group();
      g.position.copy(parent.worldToLocal(worldPoint.clone()));
      parent.add(g);
      g.updateMatrixWorld(true);
      g.attach(node);
      return g;
    };
    // bed hinge: rear-bottom of the ladle (truck front is +z in model space)
    const ladle = findName("Ladle")!;
    const lb = new THREE.Box3().setFromObject(ladle);
    const hinge = new THREE.Vector3((lb.min.x + lb.max.x) / 2, lb.min.y + (lb.max.y - lb.min.y) * 0.08, lb.min.z + (lb.max.z - lb.min.z) * 0.12);
    const bed = pivotAt(ladle, hinge);
    // mud load sitting in the bed
    const size = lb.getSize(new THREE.Vector3());
    const load = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: "#5b4330", roughness: 1 })
    );
    const lc = lb.getCenter(new THREE.Vector3());
    const parentInv = bed.parent!;
    load.position.copy(bed.worldToLocal(new THREE.Vector3(lc.x, lb.min.y + size.y * 0.55, lc.z - size.z * 0.05)));
    const s = 1 / object.getWorldScale(new THREE.Vector3()).x;
    load.scale.set(size.x * 0.42 * s, size.y * 0.55 * s, size.z * 0.4 * s);
    load.castShadow = true;
    bed.add(load);
    void parentInv;
    // lip marker where mud leaves the bed (rear-top edge)
    const lip = new THREE.Object3D();
    lip.position.copy(bed.worldToLocal(new THREE.Vector3(lc.x, lb.min.y + size.y * 0.6, lb.min.z)));
    bed.add(lip);
    // wheels
    const wheels: THREE.Group[] = [];
    const wg = findName("Wheels");
    wg?.children.slice().forEach((w) => {
      const c = new THREE.Box3().setFromObject(w).getCenter(new THREE.Vector3());
      wheels.push(pivotAt(w, c));
    });
    const det = findName("Wheels_details");
    if (det) det.visible = false;
    const r = { bed, wheels, load, lip };
    object.userData.__rig = r;
    return r;
  }, [object]);

  const group = useRef<THREE.Group>(null);
  const last = useRef<number | null>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = prog.p;
    const x = keys(p, [
      [0, -95],
      [0.42, STOP_X],
    ]);
    const g = group.current!;
    g.position.x = x;
    // body bounce while driving
    const moving = p < 0.42 ? 1 : 0;
    g.position.y = moving * Math.abs(Math.sin(prog.time * 9)) * 0.05;
    if (last.current !== null) {
      const d = x - last.current;
      rig.wheels.forEach((w) => (w.rotation.x -= d / 1.55)); // wheel radius ≈ 1.55 m; rolling toward +x
    }
    last.current = x;
    const tip = keys(p, [
      [0.46, 0],
      [0.72, 0.95],
      [0.9, 0.95],
      [1, 0.85],
    ]);
    rig.bed.rotation.x = -tip;
    const remain = 1 - map(p, 0.55, 0.86);
    rig.load.visible = remain > 0.02;
    rig.load.scale.y = Math.max(0.01, rig.load.userData.sy ?? (rig.load.userData.sy = rig.load.scale.y)) * remain;
    rig.lip.getWorldPosition(tmp);
    onLip(tmp);
  });

  // truck front (+z) turned to face -x, so it reverses toward the site on the right
  return (
    <group ref={group}>
      <primitive object={object} rotation={[0, -Math.PI / 2, 0]} />
    </group>
  );
}

/** Mud chunks streaming from the bed lip, plus the growing heap. */
function Mud({ prog, lip }: { prog: Progress; lip: React.MutableRefObject<THREE.Vector3> }) {
  const mudTex = useSurface("mud", [1, 1]);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.32, 1), new THREE.MeshStandardMaterial({ ...mudTex, color: new THREE.Color(1.05, 0.78, 0.55), roughness: 0.9, flatShading: true }), N);
    m.castShadow = true;
    m.frustumCulled = false;
    return m;
  }, [mudTex]);
  const seeds = useMemo(
    () => {
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      return Array.from({ length: N }, (_, i) => ({
        t0: 0.55 + (i / N) * 0.3,
        vx: 3.2 + rnd() * 2.6,
        vz: (rnd() - 0.5) * 3,
        s: 0.6 + rnd() * 1.1,
        rx: rnd() * 6,
        ry: rnd() * 6,
        land: 4.5 + rnd() * 5.5,
        lz: (rnd() - 0.5) * 5,
      }));
    },
    []
  );
  const heap = useRef<THREE.Mesh>(null);
  const heapTex = useSurface("mud", [2, 2]);
  const M = useMemo(() => new THREE.Matrix4(), []);
  const Q = useMemo(() => new THREE.Quaternion(), []);
  const E = useMemo(() => new THREE.Euler(), []);
  const S = useMemo(() => new THREE.Vector3(), []);
  const P = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const p = prog.p;
    const o = lip.current;
    const FALL = 0.045; // progress units a chunk spends in the air
    seeds.forEach((sd, i) => {
      const t = (p - sd.t0) / FALL;
      if (t < 0) {
        S.setScalar(0);
        M.compose(o, Q.identity(), S);
        mesh.setMatrixAt(i, M);
        return;
      }
      const k = Math.min(1, t);
      // ballistic arc from the lip to its landing spot
      const lx = STOP_X + 6.2 + sd.land * 0.55;
      P.set(o.x + (lx - o.x) * k, o.y * (1 - k * k) + 0.25, o.z + (sd.lz - o.z) * k);
      E.set(sd.rx * k * 3, sd.ry * k * 3, 0);
      Q.setFromEuler(E);
      S.setScalar(sd.s * (t >= 1 ? 0.8 : 1));
      M.compose(P, Q, S);
      mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
    const h = ease(p, 0.6, 0.92);
    heap.current!.visible = h > 0.01;
    heap.current!.scale.set(0.3 + h * 0.7, Math.max(0.01, h), 0.3 + h * 0.7);
  });

  return (
    <group>
      <primitive object={mesh} />
      <mesh ref={heap} position={[STOP_X + 9.5, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[5.2, 3.4, 28, 4]} />
        <meshStandardMaterial {...heapTex} color={new THREE.Color(1.15, 0.9, 0.68)} />
      </mesh>
    </group>
  );
}

function Rig({ prog }: { prog: Progress }) {
  const { camera, size } = useThree();
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const p = prog.p;
    const truckX = keys(p, [
      [0, -95],
      [0.42, STOP_X],
    ]);
    const follow = 1 - ease(p, 0.3, 0.5);
    const tx = truckX * follow + (1 - follow) * keys(p, [[0.4, 2], [1, 8]]);
    P.set(tx + keys(p, [[0, -4], [1, -6]]), keys(p, [[0, 5.5], [0.6, 7], [1, 4.5]]), keys(p, [[0, 34], [0.5, 32], [1, 22]]));
    T.set(tx + 2, 3, 0);
    if (size.width / size.height < 1) {
      // portrait phones: step back and centre on the truck + heap
      P.z *= 2.3;
      P.y += 3;
    }
    P.x += prog.mx * 1.2;
    P.y += prog.my * 0.6;
    camera.position.copy(P);
    camera.lookAt(T);
  });
  return null;
}

function Ground() {
  return (
    <group>
      <TexGround w={1600} h={1600} kind="dirt" tile={18} />
      <TexGround w={200} h={10} kind="mud" tile={6} position={[-50, 0.02, 0]} />
    </group>
  );
}

export default function DumpScene({ prog }: { prog: Progress }) {
  const lip = useRef(new THREE.Vector3());
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog(HORIZON, 90, 420);
    return () => void (scene.fog = null);
  }, [scene]);
  return (
    <>
      <Rig prog={prog} />
      <directionalLight
        position={[-30, 45, 30]}
        intensity={2.8}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
      <hemisphereLight args={["#e6eef5", "#8a7356", 0.5]} />
      <Ground />
      <Truck prog={prog} onLip={(v) => lip.current.copy(v)} />
      <Mud prog={prog} lip={lip} />
      {/* the site on the right */}
      <Prop name="under-construction" height={26} position={[34, 0, -14]} rotation={-0.3} tint={0.68} />
      <Prop name="barriers" length={12} position={[20, 0, 10]} rotation={Math.PI / 2} />
      <Prop name="excavator-b" length={9} position={[24, 0, -2]} rotation={-2.2} />
      <Prop name="roller-b" length={7} position={[44, 0, 8]} rotation={-1.2} />
    </>
  );
}
