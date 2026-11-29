"use client";
/**
 * The bare concrete frame of a building, cut from the real (finished) model itself so the
 * before and after always match. It arrives in horizontal bands that either fly in and lock,
 * or are cast in place growing upward; gold slices trace the real outline at the working edge.
 */
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { clamp, map, smooth, useModel, type Progress } from "./core";

const BANDS = 12; // the frame arrives in 12 bands of ~2 floors
const BASE_Y = 0.2;

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}


/* ───────── bare concrete, cut from the real tower ───────── */
const OPEN = /glass|interior|emm?issive/i; // facade glass → open floors with slab edges

type BandUniforms = { off: { value: THREE.Vector3 }; wet: { value: number } };

/** Concrete in band-local space, so the texture travels with the flying band instead of sliding. */
function bandMaterial(tex: THREE.Texture, open: boolean, planes: THREE.Plane[], u: BandUniforms, map: THREE.Texture | null) {
  const m = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.93,
    metalness: 0,
    clippingPlanes: planes,
    clipShadows: true,
    side: THREE.DoubleSide,
  });
  // The building's own facade texture tells us where its structure is: light mullions, slab edges
  // and stone become concrete, dark/blue glass becomes an open, unglazed floor — so the bare
  // frame has exactly the lines of the finished tower.
  const openCode = `vec3 src = diffuseColor.rgb;
        float lum = dot(src, vec3(0.3, 0.59, 0.11));
        float glass = max(smoothstep(0.015, 0.09, src.b - src.r), 1.0 - smoothstep(0.06, 0.3, lum));
        float fy = fract(lp.y / 3.6);
        vec3 dark = vec3(0.13, 0.12, 0.11) * mix(vec3(1.0), tri, 0.5) * (0.55 + 0.45 * fy);
        diffuseColor.rgb = mix(conc * (0.75 + 0.25 * smoothstep(0.2, 0.7, lum)), dark, glass ${open ? "" : "* 0.85"});`;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTex = { value: tex };
    sh.uniforms.uOff = u.off;
    sh.uniforms.uWet = u.wet;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWN = mat3(modelMatrix) * objectNormal;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;\nuniform sampler2D uTex;\nuniform vec3 uOff;\nuniform float uWet;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 lp = vWPos - uOff;
        vec3 tN = abs(normalize(vWN)); tN = pow(tN, vec3(4.0));
        vec3 tA = texture2D(uTex, lp.zy * 0.12).rgb;
        vec3 tB = texture2D(uTex, lp.xz * 0.12).rgb;
        vec3 tC = texture2D(uTex, lp.xy * 0.12).rgb;
        vec3 tri = (tA * tN.x + tB * tN.y + tC * tN.z) / max(tN.x + tN.y + tN.z, 0.001);
        tri = pow(tri / 0.093, vec3(1.3));
        vec3 conc = vec3(0.56, 0.53, 0.49) * mix(vec3(1.0), tri, 0.9);
        // board-formed lines and grime under every slab
        conc *= 1.0 - 0.1 * (1.0 - smoothstep(0.0, 0.05, abs(fract(lp.y / 1.2) - 0.5) - 0.45));
        conc *= 0.86 + 0.14 * smoothstep(0.0, 1.0, fract(lp.y / 3.6));
        ${map ? openCode : "diffuseColor.rgb = conc;"}
        // fresh concrete is dark and wet, it cures lighter as the next bands go up
        diffuseColor.rgb *= mix(1.0, 0.55, uWet);`
      );
  };
  // both variants share one shader program per kind
  m.customProgramCacheKey = () => `band-${open ? "o" : "s"}${map ? "m" : ""}`;
  return m;
}

/**
 * The bare concrete frame, cut from the real tower into bands that fly in and lock.
 * `start`/`end`: progress window for the bands; `cover`: 0..1 height the finished facade has reached.
 */
export function Frame({
  prog,
  height,
  start = 0.07,
  end = 0.5,
  cover,
  baseY = BASE_Y,
  fly = true,
}: {
  prog: Progress;
  height: number;
  start?: number;
  end?: number;
  cover: (p: number) => number;
  baseY?: number;
  /** false: bands are cast in place, growing upward instead of flying in */
  fly?: boolean;
}) {
  const { object } = useModel("skyscraper", { height });
  const tex = useTexture("/textures/concrete_floor_worn_001_diff.webp");
  const HB = height / BANDS;

  const { bands, seams } = useMemo(() => {
    const t = tex.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    const rnd = seeded(31);
    const bands = Array.from({ length: BANDS }, (_, i) => {
      const bot = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // keep y > bottom
      const top = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // keep y < top
      const u: BandUniforms = { off: { value: new THREE.Vector3() }, wet: { value: 1 } };
      const cache = new Map<THREE.Material, THREE.Material>();
      const group = object.clone(true);
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const orig = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
        if (!cache.has(orig)) cache.set(orig, bandMaterial(t, OPEN.test(orig?.name ?? ""), [bot, top], u, orig?.map ?? null));
        m.material = cache.get(orig)!;
        m.castShadow = m.receiveShadow = true;
      });
      const a = rnd() * Math.PI * 2;
      const from = new THREE.Vector3(Math.cos(a) * (50 + rnd() * 25), 22 + rnd() * 22, Math.sin(a) * (50 + rnd() * 25));
      const home = group.position.clone();
      return { group, home, bot, top, u, from, y0: i * HB };
    });
    // thin glowing gold slices that trace the tower's real outline:
    // [0] where a band locks in, [1] the finishing edge as the facade climbs
    const seams = [0, 1].map(() => {
      const planes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)];
      const mat = new THREE.MeshStandardMaterial({ color: "#e6c77e", emissive: new THREE.Color("#ffbf4d"), emissiveIntensity: 0, toneMapped: false, clippingPlanes: planes, side: THREE.DoubleSide });
      const obj = object.clone(true);
      obj.scale.multiply(new THREE.Vector3(1.012, 1, 1.012));
      obj.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.material = mat;
        m.castShadow = false;
        m.receiveShadow = false;
      });
      const set = (y: number, a: number) => {
        obj.visible = a > 0.02;
        mat.emissiveIntensity = 2.4 * a;
        planes[0].constant = -(y - 0.12);
        planes[1].constant = y + 0.12;
      };
      return { obj, set };
    });
    return { bands, seams };
  }, [object, tex, HB]);

  useFrame(() => {
    const p = prog.p;
    const b = map(p, start, end) * BANDS;
    const bRaw = ((p - start) / (end - start)) * BANDS; // keeps counting past the last band so its seam fades
    const covered = baseY + cover(p) * height; // below this, the finished facade has taken over
    let seamY = -1,
      seamA = 0;
    bands.forEach((band, i) => {
      const t = clamp(b - i);
      const yBot = baseY + band.y0;
      const yTop = yBot + HB + 0.02;
      if (t <= 0.001 || yTop < covered) {
        band.group.visible = false;
        return;
      }
      band.group.visible = true;
      // fly in on an ease-out curve, then settle with a small drop
      const k = 1 - Math.pow(1 - t, 3);
      const drop = Math.sin(clamp((t - 0.75) / 0.25) * Math.PI) * 0.6;
      if (fly) band.u.off.value.set(band.from.x * (1 - k), band.from.y * (1 - k) + drop, band.from.z * (1 - k));
      else band.u.off.value.set(0, 0, 0);
      band.group.position.copy(band.home).add(band.u.off.value);
      band.u.wet.value = 1 - smooth(clamp((b - i - 0.8) / 3));
      const oy = band.u.off.value.y;
      band.bot.constant = -(Math.max(yBot, covered) + oy);
      band.top.constant = (fly ? yTop : yBot + (yTop - yBot) * t) + oy;
      // gold seam while this band locks onto the one below
      if (!fly && t < 1) {
        // cast in place: the gold line rides the wet edge
        seamA = 1;
        seamY = yBot + HB * t;
      } else if (fly && t > 0.85) {
        const a = clamp(1 - Math.max(0, bRaw - i - 1) * 1.4);
        if (a > seamA) {
          seamA = a;
          seamY = yBot;
        }
      }
    });
    seams[0].set(seamY, seamY > baseY + 0.5 && seamY > covered ? seamA : 0);
    const f = cover(p);
    seams[1].set(covered, f > 0.003 && f < 0.995 ? 1 : 0);
  });

  return (
    <group position={[0, baseY, 0]}>
      {bands.map((b, i) => (
        <primitive key={i} object={b.group} />
      ))}
      {seams.map((sm, i) => (
        <primitive key={`seam${i}`} object={sm.obj} />
      ))}
    </group>
  );
}

