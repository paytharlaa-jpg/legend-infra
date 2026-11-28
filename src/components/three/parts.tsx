"use client";
import { useFrame } from "@react-three/fiber";
import { useAnimations } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useModel, type Progress } from "./core";

/* ───────────── Tower crane (TC1) with a slewing top ───────────── */
export function TowerCrane({ height = 90, slew, position, rotation = 0 }: { height?: number; slew: (t: number) => number; position: [number, number, number]; rotation?: number }) {
  const { object } = useModel("tower-crane-a", { height });
  const pivot = useMemo(() => {
    if (object.userData.__pivot) return object.userData.__pivot as THREE.Group;
    object.updateMatrixWorld(true);
    // mast = tallest mesh
    let mast: THREE.Mesh | null = null;
    let best = 0;
    const meshes: THREE.Mesh[] = [];
    object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      meshes.push(m);
      const s = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
      if (s.y > best) {
        best = s.y;
        mast = m;
      }
    });
    // thin lattice shadows shimmer as the jib turns: cranes only receive shadows
    meshes.forEach((m) => (m.castShadow = false));
    const mb = new THREE.Box3().setFromObject(mast!);
    const top = mb.max.y;
    const mc = mb.getCenter(new THREE.Vector3());
    const g = new THREE.Group();
    g.position.set(mc.x, top, mc.z);
    object.add(g);
    g.updateMatrixWorld(true);
    meshes.forEach((m) => {
      if (m === mast) return;
      const b = new THREE.Box3().setFromObject(m);
      const c = b.getCenter(new THREE.Vector3());
      const far = Math.hypot(c.x - mc.x, c.z - mc.z) > 2.5;
      if (b.max.y > top * 0.97 || (b.min.y > top * 0.45 && far)) g.attach(m);
    });
    object.userData.__pivot = g;
    return g;
  }, [object]);
  useFrame((st) => {
    pivot.rotation.y = slew(st.clock.elapsedTime);
  });
  return <primitive object={object} position={position} rotation={[0, rotation, 0]} />;
}

/* ───────────── Concrete mixer with turning drum ───────────── */
export function Mixer(props: { position: [number, number, number]; rotation?: number; length?: number }) {
  const { object } = useModel("mixer-b", { length: props.length ?? 9 });
  const drum = useMemo(() => {
    if (object.userData.__drum) return object.userData.__drum as THREE.Group;
    let tank: THREE.Object3D | undefined;
    object.traverse((o) => {
      if (!tank && o.name === "mixer_74") tank = o;
    });
    if (!tank) return null;
    const b = new THREE.Box3().setFromObject(tank);
    const c = b.getCenter(new THREE.Vector3());
    const local = tank.parent!.worldToLocal(c.clone());
    const pivot = new THREE.Group();
    pivot.position.copy(local);
    tank.parent!.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(tank);
    pivot.rotation.x = -0.18;
    object.userData.__drum = pivot;
    return pivot;
  }, [object]);
  useFrame((_, dt) => {
    if (drum) drum.rotateZ(dt * 1.4);
  });
  return <primitive object={object} position={props.position} rotation={[0, props.rotation ?? 0, 0]} />;
}

/* ───────────── Generic static prop ───────────── */
// models known to ship with duplicated, coincident surfaces
const ZFIX = new Set(["under-construction", "tower-crane-b", "mixer-b"]);
export function Prop({ name, position, rotation = 0, height, length, outlier, tint }: { name: string; position: [number, number, number]; rotation?: number; height?: number; length?: number; outlier?: number; tint?: number }) {
  const { object } = useModel(name, { height, length, outlier, zfix: ZFIX.has(name) });
  useMemo(() => {
    if (!tint) return;
    object.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && m.color && !m.userData.tinted) {
        m.userData.tinted = true;
        m.color.multiplyScalar(tint);
      }
    });
  }, [object, tint]);
  return <primitive object={object} position={position} rotation={[0, rotation, 0]} />;
}

/* ───────────── Animated low-poly workers ───────────── */
export function Workers({ position, rotation = 0, scale = 1 }: { position: [number, number, number]; rotation?: number; scale?: number }) {
  const { object, animations } = useModel("workers", { shadows: true });
  const { actions } = useAnimations(animations, object);
  useEffect(() => {
    Object.values(actions).forEach((a) => a?.reset().play());
  }, [actions]);
  return <primitive object={object} position={position} rotation={[0, rotation, 0]} scale={scale} />;
}

/* ───────────── Scaffold band (procedural lattice around a box) ───────────── */
export function ScaffoldBand({ w, d, h, prog, band }: { w: number; d: number; h: number; prog: Progress; band: (p: number) => [number, number] }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9c9a94", metalness: 0.7, roughness: 0.4 }), []);
  const plank = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9a634", roughness: 0.7 }), []);
  const { mesh, tops, planks, plankTops } = useMemo(() => {
    const segs: [THREE.Vector3, THREE.Vector3, number][] = [];
    const hw = w / 2 + 1.6,
      hd = d / 2 + 1.6,
      step = 2.4,
      lift = 2;
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const perim: [number, number][] = [];
    for (let x = -hw; x <= hw + 0.01; x += step) perim.push([x, -hd], [x, hd]);
    for (let z = -hd + step; z < hd - 0.01; z += step) perim.push([-hw, z], [hw, z]);
    for (let y = 0; y < h; y += lift) {
      for (const [x, z] of perim) segs.push([v(x, y, z), v(x, y + lift, z), 0.13]);
      segs.push([v(-hw, y + lift, -hd), v(hw, y + lift, -hd), 0.1], [v(-hw, y + lift, hd), v(hw, y + lift, hd), 0.1]);
      segs.push([v(-hw, y + lift, -hd), v(-hw, y + lift, hd), 0.1], [v(hw, y + lift, -hd), v(hw, y + lift, hd), 0.1]);
      if (Math.round(y / lift) % 2 === 0) {
        for (let x = -hw; x < hw - step; x += step * 2) segs.push([v(x, y, hd), v(x + step, y + lift, hd), 0.08], [v(x, y, -hd), v(x + step, y + lift, -hd), 0.08]);
        for (let z = -hd; z < hd - step; z += step * 2) segs.push([v(hw, y, z), v(hw, y + lift, z + step), 0.08], [v(-hw, y, z), v(-hw, y + lift, z + step), 0.08]);
      }
    }
    const box = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.InstancedMesh(box, mat, segs.length);
    const UP = new THREE.Vector3(0, 1, 0);
    const M4 = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    const tops: number[] = [];
    segs.forEach(([a, b, t], i) => {
      const dir = b.clone().sub(a);
      const len = dir.length();
      q.setFromUnitVectors(UP, dir.normalize());
      M4.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t));
      m.setMatrixAt(i, M4);
      tops.push(Math.min(a.y, b.y));
    });
    m.castShadow = true;
    m.frustumCulled = false;
    const pl = new THREE.Group();
    const pTops: number[] = [];
    for (let y = lift * 2; y < h; y += lift * 2) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.1, 1), plank);
      f.position.set(0, y, hd - 0.5);
      const b = f.clone();
      b.position.z = -hd + 0.5;
      const l = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, hd * 2), plank);
      l.position.set(-hw + 0.5, y, 0);
      const r = l.clone();
      r.position.x = hw - 0.5;
      pl.add(f, b, l, r);
      pTops.push(y, y, y, y);
    }
    return { mesh: m, tops, planks: pl, plankTops: pTops };
  }, [w, d, h, mat, plank]);

  // Hide segments outside the active band by collapsing them (cheap: per-frame visibility via matrices would be costly),
  // so we use two clipping planes on the shared materials instead.
  const planes = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)], []);
  useEffect(() => {
    mat.clippingPlanes = planes;
    plank.clippingPlanes = planes;
  }, [mat, plank, planes]);
  useFrame(() => {
    const [lo, hi] = band(prog.p);
    planes[0].constant = hi; // keep y < hi
    planes[1].constant = -lo; // keep y > lo
    mesh.visible = hi - lo > 0.2;
    planks.visible = mesh.visible;
    void tops;
    void plankTops;
  });
  return (
    <group>
      <primitive object={mesh} />
      <primitive object={planks} />
    </group>
  );
}

/* ───────────── Vehicle that drives along a path with rolling wheels ───────────── */
export type PathFn = (p: number) => { x: number; z: number; rot: number };
/**
 * `path(p)` gives the vehicle's ground position and heading (rot = y-rotation; the model's
 * front is +z, so forward = (sin rot, 0, cos rot)). Wheels roll by the distance actually
 * travelled along that heading, so they always turn the right way (also when reversing).
 */
export function Vehicle({
  name,
  length,
  prog,
  path,
  wheelGroup,
  drum,
  wheelMatch,
  visible,
  bed,
}: {
  name: string;
  length: number;
  prog: Progress;
  path: PathFn;
  /** name of a node whose children are the wheels; otherwise nodes named *wheel* are used */
  wheelGroup?: string;
  /** name of a node to spin like a mixer drum */
  drum?: string;
  /** regex for wheel parts (each rim/tyre pivots on its own centre) */
  wheelMatch?: RegExp;
  visible?: (p: number) => boolean;
  /** bed node + fill amount: adds a growing load of earth in the bed */
  bed?: { node: string; fill: (p: number) => number };
}) {
  const { object } = useModel(name, { length });
  const rig = useMemo(() => {
    if (object.userData.__veh) return object.userData.__veh as { wheels: THREE.Group[]; radius: number; drum?: THREE.Group; load?: THREE.Mesh };
    object.updateMatrixWorld(true);
    const pivotAt = (node: THREE.Object3D) => {
      const c = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
      const g = new THREE.Group();
      node.parent!.add(g);
      g.position.copy(node.parent!.worldToLocal(c.clone()));
      g.updateMatrixWorld(true);
      g.attach(node);
      return g;
    };
    let nodes: THREE.Object3D[] = [];
    if (wheelMatch) {
      object.traverse((o) => {
        if (wheelMatch.test(o.name) && !(o as THREE.Mesh).isMesh) nodes.push(o);
      });
    } else if (wheelGroup) {
      object.traverse((o) => {
        if (!nodes.length && o.name === wheelGroup) nodes = o.children.slice();
      });
    } else {
      object.traverse((o) => {
        if (/wheel/i.test(o.name) && !/steering|detail/i.test(o.name) && !(o as THREE.Mesh).isMesh && !/wheel/i.test(o.parent?.name ?? "")) nodes.push(o);
      });
    }
    const wheels = nodes.map(pivotAt);
    const radius = wheels.length ? new THREE.Box3().setFromObject(wheels[0]).getSize(new THREE.Vector3()).y / 2 : 0.6;
    let drumPivot: THREE.Group | undefined;
    if (drum) {
      let d: THREE.Object3D | undefined;
      object.traverse((o) => {
        if (!d && o.name === drum) d = o;
      });
      if (d) {
        drumPivot = pivotAt(d);
        drumPivot.rotation.x = -0.18;
      }
    }
    let load: THREE.Mesh | undefined;
    if (bed) {
      let b: THREE.Object3D | undefined;
      object.traverse((o) => {
        if (!b && o.name === bed.node) b = o;
      });
      if (b) {
        const bb = new THREE.Box3().setFromObject(b);
        const sz = bb.getSize(new THREE.Vector3());
        const c = bb.getCenter(new THREE.Vector3());
        load = new THREE.Mesh(
          new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: "#6b4f37", roughness: 1, flatShading: true })
        );
        load.castShadow = true;
        b.add(load);
        // place in object space, then express in the bed node's local space
        const wp = new THREE.Vector3(c.x, bb.min.y + sz.y * 0.66, c.z);
        load.position.copy(b.worldToLocal(wp));
        const inv = 1 / b.getWorldScale(new THREE.Vector3()).x;
        load.userData.base = new THREE.Vector3(sz.x * 0.42 * inv, sz.y * 0.75 * inv, sz.z * 0.4 * inv);
        load.scale.setScalar(0.001);
      }
    }
    const r = { wheels, radius: Math.max(0.2, radius), drum: drumPivot, load };
    object.userData.__veh = r;
    return r;
  }, [object, wheelGroup, drum, wheelMatch, bed]);

  const g = useRef<THREE.Group>(null);
  const last = useRef<{ x: number; z: number } | null>(null);
  useFrame((_, dt) => {
    const p = prog.p;
    const { x, z, rot } = path(p);
    const grp = g.current!;
    grp.position.set(x, 0, z);
    grp.rotation.y = rot;
    grp.visible = visible ? visible(p) : true;
    if (last.current) {
      const dx = x - last.current.x,
        dz = z - last.current.z;
      const d = dx * Math.sin(rot) + dz * Math.cos(rot); // signed distance along heading
      rig.wheels.forEach((w) => (w.rotation.x += d / rig.radius));
    }
    last.current = { x, z };
    if (rig.drum) rig.drum.rotateZ(dt * 1.5);
    if (rig.load && bed) {
      const f = bed.fill(p);
      const b = rig.load.userData.base as THREE.Vector3;
      rig.load.visible = f > 0.02;
      rig.load.scale.set(b.x * (0.6 + 0.4 * f), Math.max(0.001, b.y * f), b.z * (0.6 + 0.4 * f));
    }
  });
  return (
    <group ref={g}>
      <primitive object={object} />
    </group>
  );
}
