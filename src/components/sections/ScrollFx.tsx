"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project, Service } from "@/lib/types";
import s from "./sections.module.css";

gsap.registerPlugin(ScrollTrigger);

/** Image grows from a small framed window to full-bleed while text cross-fades. */
export function ExpandImage({ src, kicker, title, sub }: { src: string; kicker: string; title: React.ReactNode; sub: string }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
      });
      tl.fromTo(
        "[data-frame]",
        { clipPath: "inset(22% 30% 22% 30% round 24px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }
      )
        .fromTo("[data-frame] img", { scale: 1.45 }, { scale: 1, ease: "none" }, 0)
        .fromTo("[data-before]", { opacity: 1, y: 0 }, { opacity: 0, y: -60, ease: "none", duration: 0.3 }, 0)
        .fromTo("[data-after]", { opacity: 0, y: 80 }, { opacity: 1, y: 0, ease: "none", duration: 0.35 }, 0.62);
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className={s.expand}>
      <div className={s.expandSticky}>
        <div className={s.expandBefore} data-before>
          <p className="eyebrow">{kicker}</p>
        </div>
        <div className={s.expandFrame} data-frame>
          <Image src={src} alt="" fill sizes="100vw" priority={false} />
          <div className={s.expandShade} />
        </div>
        <div className={s.expandAfter} data-after>
          <h2 className="display-l">{title}</h2>
          <p className="lead">{sub}</p>
        </div>
      </div>
    </section>
  );
}

/** Pinned horizontal rail of projects driven by vertical scroll. */
export function HorizontalProjects({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 821px)", () => {
        const dist = () => track.current!.scrollWidth - window.innerWidth;
        el.style.height = `${dist() + window.innerHeight}px`;
        gsap.to(track.current, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-hcard] img").forEach((img) => {
          gsap.fromTo(img, { xPercent: -8 }, {
            xPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
          });
        });
        return () => {
          el.style.height = "";
        };
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={root} className={s.hwrap}>
      <div className={s.hsticky}>
        <div ref={track} className={s.htrack}>
          <div className={s.hintro}>
            <p className="eyebrow">Selected work</p>
            <h2 className="display-l">
              Proof, <em>built.</em>
            </h2>
            <p className="lead">Homes, towers and campuses we have taken from bare earth to handover.</p>
            <Link href="/gallery" className="btn btn-line">
              Full portfolio <span className="arrow">→</span>
            </Link>
          </div>
          {projects.map((p, i) => (
            <Link href="/gallery" key={p.id} className={s.hcard} data-hcard>
              <div className={s.hcardImg}>
                <Image src={p.cover_url} alt={p.title} fill sizes="(max-width: 820px) 90vw, 46vw" />
              </div>
              <div className={s.hcardMeta}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.title}</h3>
                <p>
                  {p.category} · {p.location} · {p.year}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Service cards that stick and stack, scaling back as the next arrives. */
export function StackCards({ services }: { services: Service[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack]");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.to(card.querySelector("[data-stack-inner]"), {
          scale: 0.9,
          opacity: 0.35,
          filter: "blur(2px)",
          ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 12%", scrub: true },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={root} className={s.stack}>
      {services.map((sv, i) => (
        <div key={sv.id} className={s.stackItem} data-stack style={{ top: `calc(11vh + ${i * 22}px)` }}>
          <Link href={`/services/${sv.slug}`} className={s.stackCard} data-stack-inner>
            <div className={s.stackText}>
              <span className={s.stackNum}>0{i + 1}</span>
              <h3>{sv.title}</h3>
              <p>{sv.summary}</p>
              <ul>
                {sv.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <span className="btn btn-line">
                Explore <span className="arrow">→</span>
              </span>
            </div>
            <div className={s.stackImg}>
              <Image src={sv.cover_url} alt={sv.title} fill sizes="(max-width: 820px) 90vw, 45vw" />
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}
