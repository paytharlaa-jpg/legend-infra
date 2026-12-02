"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoadPercent } from "@/components/three/stage";
import { getLenis } from "@/components/motion/SmoothScroll";
import s from "./loader.module.css";

const SceneCanvas = dynamic(() => import("@/components/three/stage").then((m) => m.SceneCanvas), { ssr: false });

/** Shared 3D canvas + a loading screen that waits for models, textures and shader compilation. */
export default function HomeShell() {
  const { pct, done } = useLoadPercent();
  const [gone, setGone] = useState(false);
  const [timeout, setTimedOut] = useState(false);
  const shown = useRef(0);
  const el = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // never block the visitor for more than 20s
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 20000);
    window.scrollTo(0, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    getLenis()?.stop();
    const o = { v: shown.current };
    const tw = gsap.to(o, {
      v: pct,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        shown.current = o.v;
        if (num.current) num.current.textContent = String(Math.round(o.v));
        if (bar.current) bar.current.style.transform = `scaleX(${o.v / 100})`;
      },
    });
    return () => void tw.kill();
  }, [pct]);

  useEffect(() => {
    if (!(done || timeout) || gone || !el.current) return;
    const tl = gsap.timeline({
      delay: 0.25,
      onComplete: () => {
        setGone(true);
        getLenis()?.start();
        ScrollTrigger.refresh();
      },
    });
    tl.to(el.current.querySelectorAll("[data-l]"), { yPercent: -110, duration: 0.7, ease: "expo.in", stagger: 0.04 })
      .to(el.current, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, "-=0.2");
    return () => void tl.kill();
  }, [done, timeout, gone]);

  return (
    <>
      <SceneCanvas />
      {!gone && (
        <div ref={el} className={s.loader} aria-live="polite">
          <div className={s.inner}>
            <Image src="/logos/mark.webp" alt="" aria-hidden width={512} height={213} className={s.mark} data-l priority />
            <div className={s.word}>
              <span data-l>Legend</span>
              <span data-l className={s.gold}>
                Infra
              </span>
            </div>
            <div className={s.line}>
              <div ref={bar} />
            </div>
            <p className={s.meta} data-l>
              <span>Preparing the site</span>
              <span>
                <span ref={num}>0</span>%
              </span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
