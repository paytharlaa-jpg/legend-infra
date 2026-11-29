"use client";
/** Shared pieces for the concept heroes: a round seamless backdrop (no horizon, no land) and lights. */
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

/** Standard material with world-space (triplanar) concrete, so huge curved surfaces read as real cast concrete. */
export function triplanarMaterial(tex: THREE.Texture, color: THREE.ColorRepresentation, scale = 0.05, amount = 0.8, rough = 0.85) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTex = { value: tex };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWN = mat3(modelMatrix) * objectNormal;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;\nuniform sampler2D uTex;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 tN = abs(normalize(vWN)); tN = pow(tN, vec3(4.0));
        vec3 tri = (texture2D(uTex, vWPos.zy * ${scale.toFixed(4)}).rgb * tN.x + texture2D(uTex, vWPos.xz * ${scale.toFixed(4)}).rgb * tN.y + texture2D(uTex, vWPos.xy * ${scale.toFixed(4)}).rgb * tN.z) / max(tN.x + tN.y + tN.z, 0.001);
        diffuseColor.rgb *= mix(vec3(1.0), pow(tri / 0.093, vec3(1.2)), ${amount.toFixed(3)});`
      );
  };
  m.customProgramCacheKey = () => `tri-${scale}-${amount}`;
  return m;
}

export function useConcreteTex() {
  const t = useTexture("/textures/concrete_floor_worn_001_diff.webp");
  return useMemo(() => {
    const c = t.clone();
    c.wrapS = c.wrapT = THREE.RepeatWrapping;
    c.colorSpace = THREE.SRGBColorSpace;
    c.anisotropy = 8;
    c.needsUpdate = true;
    return c;
  }, [t]);
}

/** Round "infinity cove": flat floor curving up into a wall all the way round, so any camera angle sees only studio. */
export function Cove({ material, radius = 190, fillet = 70, height = 420 }: { material: THREE.Material; radius?: number; fillet?: number; height?: number }) {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.01, 0), new THREE.Vector2(radius, 0)];
    for (let i = 1; i <= 16; i++) {
      const a = (i / 16) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radius + Math.sin(a) * fillet, fillet - Math.cos(a) * fillet));
    }
    pts.push(new THREE.Vector2(radius + fillet, height));
    return new THREE.LatheGeometry(pts, 96);
  }, [radius, fillet, height]);
  return <mesh geometry={geo} material={material} receiveShadow />;
}

/** Soft key + fill + rim, like an architectural model shoot. */
export function StudioLights({ keyRef, rimRef, hemiRef, shadowSize = 90 }: { keyRef?: React.Ref<THREE.DirectionalLight>; rimRef?: React.Ref<THREE.SpotLight>; hemiRef?: React.Ref<THREE.HemisphereLight>; shadowSize?: number }) {
  return (
    <>
      <hemisphereLight ref={hemiRef} args={["#f4efe6", "#5b5146", 0.55]} />
      <directionalLight
        ref={keyRef}
        position={[110, 150, 90]}
        intensity={2.4}
        color="#fff3e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
        shadow-camera-far={600}
        shadow-bias={-0.0002}
        shadow-normalBias={0.06}
      />
      <spotLight ref={rimRef} position={[-140, 120, -150]} angle={0.5} penumbra={0.9} decay={1.1} distance={700} intensity={900} color="#ffd9a8" />
    </>
  );
}

/** Canvas texture helper. */
export function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, srgb = true) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Architectural drawing sheet: grid, a floor plan and a title block. `blue`: blueprint (white on navy) vs pencil on cream. */
export function drawingTex(blue: boolean, seed = 1) {
  return canvasTex(2048, 2048, (x) => {
    const bg = blue ? "#123156" : "#efe8d8";
    const ink = blue ? "rgba(215,235,255," : "rgba(40,52,70,";
    x.fillStyle = bg;
    x.fillRect(0, 0, 2048, 2048);
    for (let i = 0; i <= 2048; i += 32) {
      x.strokeStyle = ink + (i % 256 === 0 ? "0.32)" : "0.1)");
      x.lineWidth = i % 256 === 0 ? 2 : 1;
      x.beginPath();
      x.moveTo(i, 0);
      x.lineTo(i, 2048);
      x.moveTo(0, i);
      x.lineTo(2048, i);
      x.stroke();
    }
    // floor plan
    x.strokeStyle = ink + "0.9)";
    x.lineWidth = 6;
    const o = 520 + (seed % 3) * 40;
    x.strokeRect(o, o, 1000, 760);
    x.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      x.beginPath();
      x.moveTo(o + i * 250, o);
      x.lineTo(o + i * 250, o + 760);
      x.stroke();
    }
    x.beginPath();
    x.moveTo(o, o + 380);
    x.lineTo(o + 1000, o + 380);
    x.stroke();
    x.strokeRect(o + 400, o + 280, 200, 200); // core
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) x.fillRect(o - 8 + i * 250, o - 8 + j * 253, 16, 16); // columns
    // dimension lines
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(o, o - 90);
    x.lineTo(o + 1000, o - 90);
    x.moveTo(o, o - 110);
    x.lineTo(o, o - 70);
    x.moveTo(o + 1000, o - 110);
    x.lineTo(o + 1000, o - 70);
    x.stroke();
    x.fillStyle = ink + "0.9)";
    x.font = "600 34px Arial";
    x.fillText("32 400", o + 440, o - 105);
    // title block
    x.strokeRect(1460, 1700, 520, 280);
    x.font = "bold 46px Arial";
    x.fillText("LEGEND INFRA", 1490, 1770);
    x.font = "28px Arial";
    x.fillText("TOWER A · GROUND FLOOR PLAN", 1490, 1830);
    x.fillText(`SHEET A-${100 + seed}   SCALE 1:100`, 1490, 1880);
    x.fillText("ISSUED FOR CONSTRUCTION", 1490, 1930);
  });
}
