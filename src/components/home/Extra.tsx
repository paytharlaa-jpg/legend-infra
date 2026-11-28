"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./extra.module.css";

const ROW_A = ["/images/villa-elevation.jpg", "/images/crane-site.jpg", "/images/glass-commercial.webp", "/images/residence-facade.jpg", "/images/tower-structure.webp", "/images/corporate-dusk.webp"];
const ROW_B = ["/images/campus-rising.webp", "/images/night-commercial.webp", "/images/crane-formwork.jpg", "/images/og-image.jpg", "/images/site-industry.jpg", "/images/office-complex.webp"];

/** Two rows of photos sliding in opposite directions, scrubbed by scroll. */
export function ImageRows() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo("[data-row='a']", { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: st });
      gsap.fromTo("[data-row='b']", { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger: st });
      gsap.utils.toArray<HTMLElement>("[data-tile] img").forEach((img) => {
        gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { ...st, trigger: img } });
      });
      gsap.fromTo("[data-rows-title] span", { yPercent: 110 }, { yPercent: 0, stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className={s.rows}>
      <div className={s.rowsHead}>
        <span className={s.index}>[03]</span>
        <h2 data-rows-title>
          <span>Every site.</span> <span className={s.gold}>Every detail.</span>
        </h2>
      </div>
      {[ROW_A, ROW_B].map((row, r) => (
        <div key={r} className={s.row} data-row={r ? "b" : "a"}>
          {[...row, ...row].map((src, i) => (
            <div key={i} className={`${s.tile} ${i % 3 === 1 ? s.tall : ""}`} data-tile>
              <Image src={src} alt="" fill sizes="30vw" />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}

const DRIFT: [string, number, number, number, number][] = [
  // src, left%, top%, width(vw), speed
  ["/images/residence-facade.jpg", 6, 12, 10, 1.4],
  ["/images/crane-formwork.jpg", 78, 8, 12, 0.9],
  ["/images/villa-elevation.jpg", 84, 64, 9, 1.6],
  ["/images/glass-commercial.webp", 10, 70, 13, 1.1],
  ["/images/tower-structure.webp", 44, 82, 7, 1.9],
  ["/images/campus-rising.webp", 60, 4, 8, 1.2],
];

/** Big quote with small photos drifting through at different speeds (Walton-style). */
export function DriftQuote() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        const sp = parseFloat(el.dataset.drift || "1");
        gsap.fromTo(
          el,
          { yPercent: 120 * sp, rotate: (sp - 1.3) * 6 },
          { yPercent: -120 * sp, rotate: -(sp - 1.3) * 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });
      const words = gsap.utils.toArray<HTMLElement>("[data-q] span");
      gsap.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: "[data-q]", start: "top 75%", end: "bottom 45%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  const quote = "We don't just build structures. We build the trust that stands in them.";
  return (
    <section ref={root} className={s.quote}>
      {DRIFT.map(([src, l, t, w, sp], i) => (
        <div key={i} className={s.drift} data-drift={sp} style={{ left: `${l}%`, top: `${t}%`, width: `${w}vw` }}>
          <Image src={src} alt="" fill sizes="14vw" />
        </div>
      ))}
      <div className={s.quoteInner}>
        <span className={s.index}>[06]</span>
        <p data-q>
          {quote.split(" ").map((w, i) => (
            <span key={i}>{w} </span>
          ))}
        </p>
        <p className={s.cite}>— The Legend Infra promise</p>
      </div>
    </section>
  );
}
