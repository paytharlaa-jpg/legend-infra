"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useModel, type Progress } from "./core";
import { ScaffoldBand } from "./parts";

/** Injects world-space triplanar sampling of `tex` (as `tri`) into a standard material, then runs `body`. */
function triplanar(sh: THREE.WebGLProgramParametersWithUniforms, tex: THREE.Texture, body: string) {
  sh.uniforms.uConcrete = { value: tex };
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNormal;")
    .replace(
      "#include <worldpos_vertex>",
      "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWNormal = mat3(modelMatrix) * objectNormal;"
    );
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNormal;\nuniform sampler2D uConcrete;")
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      vec3 tN = abs(normalize(vWNormal));
      vec3 tA = texture2D(uConcrete, vWPos.zy * 0.18).rgb;
      vec3 tB = texture2D(uConcrete, vWPos.xz * 0.18).rgb;
      vec3 tC = texture2D(uConcrete, vWPos.xy * 0.18).rgb;
      vec3 tri = (tA * tN.x + tB * tN.y + tC * tN.z) / max(tN.x + tN.y + tN.z, 0.001);
      tri /= 0.093; // normalise: average texel ≈ 1.0 so only the variation shows
      ${body}`
    );
}

/**
 * A real building model that "constructs" itself:
 *  - below `finished(p)` it shows the real textured model
 *  - between finished and `frame(p)` it shows a bare concrete version
 *  - a glowing gold line marks the finishing edge, scaffolding wraps the band
 * Heights are fractions (0..1) of the model height.
 */
export function RisingBuilding({
  name,
  height,
  prog,
  frame,
  finished,
  position = [0, 0, 0],
  rotation = 0,
  scaffold = true,
  outlier,
  glow,
  edge = true,
}: {
  /** false hides the rectangular gold finishing line (when the scene draws its own) */
  edge?: boolean;
  /** 0..1 night glow of the finished facade (windows light up) */
  glow?: (p: number) => number;
  name: string;
  height: number;
  prog: Progress;
  frame: (p: number) => number;
  finished: (p: number) => number;
  position?: [number, number, number];
  rotation?: number;
  scaffold?: boolean;
  outlier?: number;
}) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const { object, size } = useModel(name, { height, outlier });
  const concreteTex = useTexture("/textures/concrete_floor_worn_001_diff.webp");

  const built = useMemo(() => {
    // Idempotent: React may run this memo twice in dev; reuse the first build.
    if (object.userData.__rb) return object.userData.__rb as ReturnType<typeof build>;
    const r = build();
    object.userData.__rb = r;
    return r;
    function build() {
    const tex = concreteTex.clone();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    const finishPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // keep y < finished
    const frameTop = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // keep y < frame
    const frameBottom = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // keep y > finished

    // finished copy
    const fin = object;
    const matCache = new Map<THREE.Material, THREE.Material>();
    const glowMats: THREE.MeshStandardMaterial[] = [];
    fin.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const conv = (mat: THREE.Material) => {
        if (!matCache.has(mat)) {
          const c = mat.clone() as THREE.MeshStandardMaterial;
          c.clippingPlanes = [finishPlane];
          c.clipShadows = true;
          if (c.isMeshStandardMaterial && c.map) {
            c.emissiveMap = c.map;
            c.emissive = new THREE.Color("#ffb85c");
            c.emissiveIntensity = 0;
            glowMats.push(c);
          }
          if (!c.map && c.isMeshStandardMaterial) {
            // plain-colour finishes (e.g. the villa) get a subtle plaster grain
            c.onBeforeCompile = (sh) => triplanar(sh, tex, "diffuseColor.rgb *= mix(vec3(1.0), tri, 0.35);");
          }
          matCache.set(mat, c);
        }
        return matCache.get(mat)!;
      };
      m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material);
    });

    // concrete skeleton copy
    const concrete = new THREE.MeshStandardMaterial({
      color: "#c4beb3",
      roughness: 0.95,
      metalness: 0,
      clippingPlanes: [frameTop, frameBottom],
      clipShadows: true,
      side: THREE.DoubleSide,
    });
    // Paint a concrete frame in world space: light slabs + columns over dark open floors.
    concrete.onBeforeCompile = (sh) =>
      triplanar(
        sh,
        tex,
        `float fy = fract(vWPos.y / 3.6);
        float slab = 1.0 - step(0.16, fy);
        float cx = fract(vWPos.x / 6.0);
        float cz = fract(vWPos.z / 6.0);
        float col = 1.0 - step(0.1, min(cx, cz));
        float solid = max(slab, col);
        diffuseColor.rgb = mix(vec3(0.16, 0.15, 0.14) * tri, diffuseColor.rgb * mix(vec3(1.0), tri, 0.7), solid);`
      );
    const skel = object.clone(true);
    skel.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.material = concrete;
    });

    // gold finishing line
    // thin glowing gold outline (not a solid plate) tracing the finishing edge
    const goldMat = new THREE.MeshStandardMaterial({ color: "#e6c77e", emissive: new THREE.Color("#ffbf4d"), emissiveIntensity: 2.2, toneMapped: false });
    const edge = new THREE.Group();
    const ex = size.x / 2 + 0.6,
      ez = size.z / 2 + 0.6,
      t = 0.22;
    [
      [0, ez, size.x + 1.2 + t, t],
      [0, -ez, size.x + 1.2 + t, t],
      [ex, 0, t, size.z + 1.2],
      [-ex, 0, t, size.z + 1.2],
    ].forEach(([x, z, w, d]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), goldMat);
      bar.position.set(x, 0, z);
      edge.add(bar);
    });
    return { fin, skel, edge, finishPlane, frameTop, frameBottom, glowMats };
    }
  }, [object, size, concreteTex]);

  useFrame(() => {
    const p = prog.p;
    if (glow) {
      const g = glow(p);
      built.glowMats.forEach((m) => (m.emissiveIntensity = g * 0.9));
    }
    // world-space heights: planes are in world space, so include the group's y offset
    const baseY = position[1];
    const hFin = finished(p) * size.y;
    const hFrame = Math.max(hFin, frame(p) * size.y);
    built.finishPlane.constant = baseY + hFin + 0.001;
    built.frameTop.constant = baseY + hFrame;
    built.frameBottom.constant = -(baseY + hFin);
    built.skel.visible = hFrame - hFin > 0.05;
    built.edge.visible = edge && hFin > 0.2 && hFin < size.y - 0.3;
    built.edge.position.y = hFin;
  });

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <primitive object={built.fin} />
      <primitive object={built.skel} />
      <primitive object={built.edge} />
      {scaffold && (
        <ScaffoldBand
          w={size.x}
          d={size.z}
          h={size.y + 2}
          prog={prog}
          band={(p) => {
            const a = finished(p) * size.y + baseOffset(position);
            const gap = Math.max(0, frame(p) - finished(p)) * size.y;
            return [a, a + gap + Math.min(2, gap * 4)];
          }}
        />
      )}
    </group>
  );
}

const baseOffset = (pos: [number, number, number]) => pos[1];
