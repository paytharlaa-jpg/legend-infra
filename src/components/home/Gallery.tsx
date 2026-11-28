"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./home.module.css";

// [src, left%, top%, width vw, depth] — depth drives speed/scale (parallax)
const FLOAT: [string, number, number, number, number][] = [
  ["/images/villa-elevation.jpg", 4, 58, 17, 1.3],
  ["/images/crane-formwork.jpg", 70, 8, 14, 0.8],
  ["/images/residence-facade.jpg", 78, 62, 18, 1.5],
  ["/images/tower-structure.webp", 14, 4, 11, 0.7],
  ["/images/glass-commercial.webp", 40, 74, 15, 1.1],
  ["/images/crane-site.jpg", 56, 34, 9, 0.6],
  ["/images/corporate-dusk.webp", 26, 30, 8, 0.5],
];

export function ImageStory() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1 } });
      // Phase A: photos float up through the headline at different speeds
      gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el) => {
        const d = parseFloat(el.dataset.float || "1");
        tl.fromTo(el, { yPercent: 160 * d, scale: 0.75 }, { yPercent: -260 * d, scale: 1 + d * 0.15, ease: "none", duration: 0.55 }, 0);
      });
      tl.fromTo("[data-word] span", { yPercent: 0 }, { yPercent: -18, ease: "none", stagger: 0.04, duration: 0.5 }, 0);
      tl.fromTo("[data-word]", { scale: 0.92 }, { scale: 1.08, ease: "none", duration: 0.55 }, 0);
      // Phase B: centre photo opens to full-bleed
      tl.fromTo(
        "[data-open]",
        { clipPath: "inset(50% 50% 50% 50% round 8px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 0.32 },
        0.33
      );
      tl.fromTo("[data-open] img", { scale: 1.6 }, { scale: 1.05, ease: "power2.out", duration: 0.4 }, 0.35);
      tl.to("[data-word]", { opacity: 0, duration: 0.1 }, 0.5);
      tl.fromTo("[data-open-text] > *", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.12 }, 0.58);
      // Phase C: second photo slides over
      tl.fromTo("[data-stack]", { yPercent: 100 }, { yPercent: 0, ease: "power2.inOut", duration: 0.22 }, 0.76);
      tl.fromTo("[data-stack] img", { scale: 1.3 }, { scale: 1, ease: "none", duration: 0.24 }, 0.76);
      tl.fromTo("[data-stack-text] > *", { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.1 }, 0.9);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.gallery}>
      <div className={s.galSticky}>
        <div className={s.galWord} data-word>
          <h2>
            <span style={{ display: "block" }}>Built to</span>
            <span style={{ display: "block", color: "var(--gold)" }}>outlast</span>
          </h2>
        </div>
        {FLOAT.map(([src, l, t, w, d], i) => (
          <div key={i} className={s.floatImg} data-float={d} style={{ left: `${l}%`, top: `${t}%`, ["--w" as string]: `${w}vw`, aspectRatio: i % 2 ? "3/4" : "4/3" }}>
            <Image src={src} alt="" fill sizes="20vw" />
          </div>
        ))}
        <div className={s.galHero} data-open style={{ clipPath: "inset(50% 50% 50% 50% round 8px)" }}>
          <Image src="/images/night-commercial.webp" alt="Commercial building by night" fill sizes="100vw" />
          <div className={s.galHeroText} data-open-text style={{ overflow: "hidden" }}>
            <h3>
              Homes. Towers. <span style={{ color: "var(--gold)" }}>Landmarks.</span>
            </h3>
            <p>Residential and commercial buildings — engineered, built and finished by one team.</p>
          </div>
        </div>
        <div className={s.galHero} data-stack style={{ transform: "translateY(100%)", zIndex: 5 }}>
          <Image src="/images/campus-rising.webp" alt="Campus under construction" fill sizes="100vw" />
          <div className={s.galHeroText} data-stack-text style={{ overflow: "hidden" }}>
            <h3>
              One team. <span style={{ color: "var(--gold)" }}>Zero excuses.</span>
            </h3>
            <p>From soil test to key handover, every trade answers to us.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const DUO = [
  { label: "Residential", src: "/images/villa-elevation.jpg" },
  { label: "Commercial", src: "/images/glass-commercial.webp" },
  { label: "Structural", src: "/images/crane-formwork.jpg" },
  { label: "Turnkey", src: "/images/campus-rising.webp" },
];

export function Duo() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-duo]").forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 40%", onToggle: (st) => st.isActive && setOn(i) });
        const img = el.querySelector("img");
        gsap.fromTo(el, { clipPath: "inset(18% 10% 18% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: true } });
        if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className={s.duo}>
      <div className={s.duoText}>
        <p className={s.kicker}>What we build</p>
        <h2>
          End to end. <span className={s.gold}>Every time.</span>
        </h2>
        <ul className={s.duoList}>
          {DUO.map((d, i) => (
            <li key={d.label} className={i === on ? s.on : ""}>
              {d.label}
            </li>
          ))}
        </ul>
      </div>
      <div className={s.duoImgs}>
        {DUO.map((d) => (
          <div key={d.label} className={s.duoImg} data-duo>
            <Image src={d.src} alt={d.label} fill sizes="(max-width: 820px) 100vw, 45vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
