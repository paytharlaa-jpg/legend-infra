"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import s from "./gridzoom.module.css";

const IMGS = [
  "/images/crane-site.jpg", "/images/villa-elevation.jpg", "/images/glass-commercial.webp", "/images/tower-structure.webp", "/images/residence-facade.jpg",
  "/images/corporate-dusk.webp", "/images/crane-formwork.jpg", "/images/night-commercial.webp", "/images/campus-rising.webp", "/images/og-image.jpg",
  "/images/site-industry.jpg", "/images/office-complex.webp", "/images/site-busy.avif", "/images/project-a.avif", "/images/site-8.jpg",
];
const CENTER = 7; // index of the middle cell in a 5×3 grid

/**
 * The opening frame of this section: full-screen night photo + headline.
 * The hero dissolves into exactly this frame, so the hand-off between them is seamless.
 */
export function HandoffFrame({ cover, style, frameRef }: { cover?: boolean; style?: React.CSSProperties; frameRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={frameRef} className={s.handoff} style={style}>
      <div className={s.cover} data-cover={cover ? "" : undefined}>
        <Image src="/images/night-commercial.webp" alt="" fill sizes="100vw" />
      </div>
      <div className={s.intro} data-intro={cover ? "" : undefined}>
        <span className={s.index}>[02]</span>
        <h2>
          Ten years. <span className={s.gold}>One standard.</span>
        </h2>
      </div>
    </div>
  );
}

/**
 * Walton-style "zoom out to grid": a full-screen photo shrinks into the centre cell
 * while the rest of the grid flies in around it.
 */
export default function GridZoom() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const hero = root.current!.querySelector<HTMLElement>("[data-center]")!;
      const cells = gsap.utils.toArray<HTMLElement>("[data-cell]");
      const cover = () => {
        const r = hero.getBoundingClientRect();
        return Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02;
      };
      // Seamless hand-off: this section overlaps the hero's last screen while hidden, then appears
      // on top exactly when the hero has dissolved into the identical opening frame.
      const show = (on: boolean) => {
        if (root.current) root.current.style.visibility = on ? "visible" : "hidden";
      };
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        onEnter: () => show(true),
        onLeaveBack: () => show(false),
        onRefresh: (st) => show(st.scroll() >= st.start),
      });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
      });
      tl.fromTo(hero, { scaleX: cover, scaleY: cover }, { scaleX: 1, scaleY: 1, ease: "power2.inOut", duration: 0.55 }, 0.05);
      tl.fromTo(hero.querySelector("img"), { scale: 1 }, { scale: 1.15, ease: "none", duration: 0.6 }, 0.05);
      // the full-bleed opening frame (shared with the hero's last frame) gives way to the shrinking photo
      tl.to("[data-cover]", { opacity: 0, ease: "none", duration: 0.12 }, 0.04);
      tl.to("[data-intro]", { opacity: 0, yPercent: -40, ease: "power1.in", duration: 0.2 }, 0.08);
      cells.forEach((c) => {
        const i = Number(c.dataset.cell);
        const col = (i % 5) - 2,
          row = Math.floor(i / 5) - 1;
        const dist = Math.hypot(col, row);
        tl.fromTo(
          c,
          { xPercent: col * 90, yPercent: row * 120, scale: 0.55, opacity: 0, rotate: col * 4 },
          { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, rotate: 0, ease: "power3.out", duration: 0.4 },
          0.2 + dist * 0.06
        );
        const img = c.querySelector("img");
        if (img) tl.fromTo(img, { scale: 1.4 }, { scale: 1, ease: "none", duration: 0.6 }, 0.2);
      });
      tl.fromTo(Array.from(root.current!.querySelectorAll("[data-outro] p")), { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.04, duration: 0.16 }, 0.74);
      tl.to("[data-grid]", { scale: 0.92, ease: "none", duration: 0.25 }, 0.75);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.wrap} data-seamless>
      <div className={s.sticky}>
        <div className={s.grid} data-grid>
          {IMGS.map((src, i) =>
            i === CENTER ? (
              <div key={i} className={`${s.cell} ${s.center}`} data-center>
                <Image src="/images/night-commercial.webp" alt="Completed commercial building" fill sizes="100vw" priority={false} />
              </div>
            ) : (
              <div key={i} className={s.cell} data-cell={i}>
                <Image src={src} alt="" fill sizes="20vw" />
              </div>
            )
          )}
        </div>
        <HandoffFrame cover />
        <div className={s.outro} data-outro>
          <p>10+ years</p>
          <p className={s.gold}>10+ projects</p>
          <p>100L sq.ft</p>
        </div>
      </div>
    </section>
  );
}
