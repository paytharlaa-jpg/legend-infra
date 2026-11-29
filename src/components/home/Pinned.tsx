"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { map, newProgress, useSectionProgress, type Progress } from "@/components/three/core";
import { SceneView } from "@/components/three/stage";
import s from "./home.module.css";

const SCENES = {
  dump: dynamic(() => import("@/components/three/DumpScene"), { ssr: false }),
  crane: dynamic(() => import("@/components/three/CraneScene"), { ssr: false }),
  rise: dynamic(() => import("@/components/three/RiseScene"), { ssr: false }),
  timelapse: dynamic(() => import("@/components/three/concepts/TimelapseScene"), { ssr: false }),
};

// same day/night curve as the time-lapse scene (kept here so the HUD needs no 3D import)
const TL_DAYS = 4;
const tlDaylight = (p: number) => (p > 0.9 ? 0.85 - (p - 0.9) * 8 : 0.5 - 0.5 * Math.cos(p * TL_DAYS * Math.PI * 2));

/**
 * A tall section whose sticky viewport hosts a 3D scene driven by scroll.
 * Any child with data-range="a,b" fades/slides in at a and out at b (section progress 0..1).
 */
export default function Pinned({
  scene,
  height = "400vh",
  camera,
  children,
  toggle,
}: {
  scene: keyof typeof SCENES;
  height?: string;
  camera?: { position: [number, number, number]; fov: number };
  children?: ReactNode;
  toggle?: { labels: [string, string]; at: number };
}) {
  const root = useRef<HTMLElement>(null);
  const prog = useMemo<Progress>(() => newProgress(), []);
  const [second, setSecond] = useState(false);
  useSectionProgress(root, prog);
  const Scene = SCENES[scene];
  const month = useRef<HTMLElement>(null);
  const sun = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const els = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-range]"));
    const ranges = els.map((el) => el.dataset.range!.split(",").map(Number));
    let lastSecond = false;
    const tick = () => {
      const p = prog.p;
      els.forEach((el, i) => {
        const [a, b] = ranges[i];
        const fi = map(p, a, a + 0.05);
        const fo = b >= 1 ? 1 : 1 - map(p, b - 0.05, b);
        const o = Math.min(fi, fo);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.002 ? "hidden" : "visible";
        el.style.transform = `translate3d(0,${(1 - fi) * 70 - (1 - fo) * 70}px,0)`;
      });
      if (month.current) month.current.textContent = String(Math.max(1, Math.min(24, Math.ceil(p * 24)))).padStart(2, "0");
      if (sun.current) sun.current.textContent = tlDaylight(p) > 0.35 ? "DAY" : "NIGHT";
      if (toggle) {
        const sec = p >= toggle.at;
        if (sec !== lastSecond) {
          lastSecond = sec;
          setSecond(sec);
        }
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [prog, toggle]);

  return (
    <section ref={root} className={s.pinned} style={{ ["--h" as string]: height }} data-3d>
      <div className={s.sticky} data-sticky>
        <SceneView prog={prog} camera={camera ?? { position: [20, 10, 30], fov: 35 }}>
          <Scene prog={prog} />
        </SceneView>
        <div className={s.shadeBottom} />
        <div className={s.dim} data-dim />
        {children}
        {scene === "timelapse" && (
          <div className={s.tlHud} aria-hidden>
            <span className={s.tlRec}>
              <b /> TIME-LAPSE
            </span>
            <span>
              MONTH <strong ref={month}>01</strong> / 24
            </span>
            <span ref={sun}>DAY</span>
          </div>
        )}
        {toggle && (
          <div className={s.toggle} aria-hidden>
            <span className={!second ? s.on : ""}>{toggle.labels[0]}</span>
            <span className={second ? s.on : ""}>{toggle.labels[1]}</span>
          </div>
        )}
      </div>
    </section>
  );
}
