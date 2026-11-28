"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/lib/types";
import { getLenis } from "@/components/motion/SmoothScroll";
import s from "../pages.module.css";

export default function GalleryGrid({ projects }: { projects: Project[] }) {
  const cats = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<Project | null>(null);
  const [img, setImg] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const list = cat === "All" ? projects : projects.filter((p) => p.category === cat);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 80, opacity: 0, clipPath: "inset(12% 0 0 0)" },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0% 0 0 0)",
            duration: 1.3,
            delay: (i % 3) * 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 92%" },
          }
        );
      });
    }, grid);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [cat]);

  useEffect(() => {
    const lenis = getLenis();
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const images = open ? (open.images?.length ? open.images : [open.cover_url]) : [];

  return (
    <>
      <div className={s.filters}>
        {cats.map((c) => (
          <button key={c} className={`${s.filter} ${c === cat ? s.on : ""}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div ref={grid} className={s.grid} key={cat}>
        {list.map((p) => (
          <button
            key={p.id}
            className={s.tile}
            data-tile
            onClick={() => {
              setOpen(p);
              setImg(0);
            }}
          >
            <div className={s.tileImg}>
              <Image src={p.cover_url} alt={p.title} width={1200} height={900} sizes="(max-width: 820px) 100vw, 33vw" style={{ height: "auto" }} />
              <div className={s.tileOverlay}>
                <span>View project →</span>
              </div>
            </div>
            <div className={s.tileMeta}>
              <h3>{p.title}</h3>
              <span>
                {p.category} · {p.year}
              </span>
            </div>
          </button>
        ))}
      </div>

      {open && (
        <div className={s.lightbox} role="dialog" aria-modal="true" aria-label={open.title} data-lenis-prevent>
          <button className={s.lbClose} onClick={() => setOpen(null)} aria-label="Close">
            ×
          </button>
          <div className={s.lbImg}>
            <Image key={images[img]} src={images[img]} alt={open.title} fill sizes="70vw" />
          </div>
          <div className={s.lbSide}>
            <p className="eyebrow">{open.category}</p>
            <h2>{open.title}</h2>
            <p style={{ color: "rgba(251,248,241,.7)" }}>{open.summary}</p>
            <dl>
              <dt>Location</dt>
              <dd>{open.location}</dd>
              <dt>Year</dt>
              <dd>{open.year}</dd>
              <dt>Area</dt>
              <dd>{open.area}</dd>
            </dl>
            {images.length > 1 && (
              <div className={s.lbThumbs}>
                {images.map((src, i) => (
                  <button key={src + i} className={i === img ? s.on : ""} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}>
                    <Image src={src} alt="" fill sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
