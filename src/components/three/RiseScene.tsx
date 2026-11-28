"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { keys, type Progress } from "./core";
import { RisingBuilding } from "./RisingBuilding";
import { Prop } from "./parts";
import { Ground as TexGround, HORIZON } from "./stage";

// Residential first (villa), then the plot turns into a commercial tower.
const villaFrame = (p: number) => keys(p, [[0.02, 0], [0.2, 1], [0.5, 1], [0.6, 0]]);
const villaFinish = (p: number) => keys(p, [[0.1, 0], [0.34, 1], [0.48, 1], [0.58, 0]]);
const towerFrame = (p: number) => keys(p, [[0.58, 0], [0.82, 1]]);
const towerFinish = (p: number) => keys(p, [[0.66, 0], [0.96, 1]]);

function Rig({ prog }: { prog: Progress }) {
  const { camera, size } = useThree();
  const P = useMemo(() => new THREE.Vector3(), []);
  const T = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const p = prog.p;
    const ang = keys(p, [[0, 0.55], [0.5, 1.15], [1, 2.0]]);
    const dist = keys(p, [[0, 46], [0.5, 44], [0.62, 70], [1, 118]]);
    const h = keys(p, [[0, 14], [0.5, 12], [0.62, 26], [1, 34]]);
    const ty = keys(p, [[0, 4], [0.5, 4], [0.62, 16], [1, 34]]);
    P.set(Math.sin(ang) * dist, h, Math.cos(ang) * dist);
    T.set(0, ty, 0);
    if (size.width / size.height < 1) P.sub(T).multiplyScalar(1.6).add(T);
    P.x += prog.mx * 1.5;
    P.y += prog.my;
    camera.position.copy(P);
    camera.lookAt(T);
  });
  return null;
}

export default function RiseScene({ prog }: { prog: Progress }) {
  const { scene } = useThree();
  useEffect(() => {
    scene.fog = new THREE.Fog(HORIZON, 170, 760);
    return () => void (scene.fog = null);
  }, [scene]);
  return (
    <>
      <Rig prog={prog} />
      <directionalLight
        position={[50, 80, 40]}
        intensity={3}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={80}
        shadow-camera-bottom={-70}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
      <hemisphereLight args={["#e3ecf4", "#9b8768", 0.5]} />
      <TexGround w={1800} h={1800} kind="dirt" tile={18} />
      <TexGround w={64} h={64} kind="concrete" tile={6} position={[0, 0.03, 0]} />
      <TexGround w={1000} h={12} kind="asphalt" tile={10} position={[0, 0.05, 48]} />
      <RisingBuilding name="villa" height={11} outlier={6} prog={prog} frame={villaFrame} finished={villaFinish} rotation={-0.4} />
      <RisingBuilding name="skyscraper" height={62} prog={prog} frame={towerFrame} finished={towerFinish} />
      <Prop name="roller-b" length={8} position={[-34, 0, 20]} rotation={0.9} />
      <Prop name="excavator-b" length={10} position={[-32, 0, -26]} rotation={0.5} />
      <Prop name="backhoe" length={8} position={[24, 0, 22]} rotation={-2.4} />
      <Prop name="mobile-crane" height={30} position={[34, 0, -18]} rotation={-1.2} />
    </>
  );
}
