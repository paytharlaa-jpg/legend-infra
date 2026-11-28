"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { newProgress, map, useSectionProgress } from "@/components/three/core";
import { SceneView } from "@/components/three/stage";
import { waLink } from "@/lib/site";
import s from "./home.module.css";
import { HandoffFrame } from "./GridZoom";

const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

// one day on site — captions follow the 3D story beats
const CHAPTERS = [
  { at: [0.05, 0.13], n: "05:40", title: ["It starts with", "a plot."], body: "Dawn over an empty site. Survey done, soil tested, plan locked." },
  { at: [0.15, 0.31], n: "07:15", title: ["Ground", "breaks."], body: "The excavator digs, the trucks haul — the foundation takes shape below the surface." },
  { at: [0.33, 0.5], n: "10:30", title: ["Foundation", "poured."], body: "The raft is cast, compacted and levelled — the base every floor will stand on." },
  { at: [0.52, 0.7], n: "13:00", title: ["Frame", "rises."], body: "Columns, beams and slabs climb floor by floor inside the scaffold." },
  { at: [0.72, 0.87], n: "17:45", title: ["Finished", "in gold."], body: "Stone and glass close in as the sun goes down on another day's work." },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const prog = useMemo(() => newProgress(), []);
  const intro = useRef<HTMLDivElement>(null);
  const outro = useRef<HTMLDivElement>(null);
  const chs = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const handoff = useRef<HTMLDivElement>(null);
  useSectionProgress(root, prog);

  useEffect(() => {
    const tick = () => {
      const p = prog.p;
      const set = (el: HTMLElement | null, o: number, y: number) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.visibility = o < 0.002 ? "hidden" : "visible";
        el.style.transform = `translate3d(0,${y}px,0)`;
      };
      const io = 1 - map(p, 0.01, 0.045);
      set(intro.current, io, -p * 1400);
      chs.current.forEach((el, i) => {
        const [a, b] = CHAPTERS[i].at;
        const fi = map(p, a, a + 0.03);
        const fo = 1 - map(p, b - 0.03, b);
        set(el, Math.min(fi, fo), (1 - fi) * 70 - (1 - fo) * 70);
      });
      const oo = Math.min(map(p, 0.9, 0.95), 1 - map(p, 0.965, 0.985));
      // last stretch: dissolve into the next section’s opening frame (seamless hand-off)
      const ho = map(p, 0.965, 0.998);
      if (handoff.current) {
        handoff.current.style.opacity = String(ho);
        handoff.current.style.visibility = ho < 0.002 ? "hidden" : "visible";
      }
      set(outro.current, oo, (1 - oo) * 60);
      if (outro.current) outro.current.style.pointerEvents = oo > 0.5 ? "auto" : "none";
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [prog]);

  return (
    <section ref={root} className={s.hero} data-3d>
      <div className={s.sticky} data-sticky>
        <SceneView prog={prog} camera={{ position: [150, 72, 175], fov: 34 }} hdriBackground={false}>
          <StoryScene prog={prog} />
        </SceneView>
        <div className={s.heroShade} />
        <div className={s.dim} data-dim />

        <div ref={intro} className={s.heroIntro}>
          <p className={s.kicker}>Legend Infra · One day on site</p>
          <h1 className={s.heroTitle}>
            <span>We build</span>
            <span className={s.gold}>legends</span>
          </h1>
          <div className={s.cue}>
            <i />
            Scroll through the day
          </div>
        </div>

        {CHAPTERS.map((c, i) => (
          <div key={c.n} ref={(el) => void (chs.current[i] = el)} className={s.chapter} style={{ opacity: 0, visibility: "hidden" }}>
            <span className={s.chNum}>{c.n}</span>
            <h2 className={s.chTitle}>
              {c.title[0]} <span className={s.gold}>{c.title[1]}</span>
            </h2>
            <p className={s.chBody}>{c.body}</p>
          </div>
        ))}

        <div ref={outro} className={s.heroOutro} style={{ opacity: 0, visibility: "hidden" }}>
          <span className={s.chNum}>21:00</span>
          <h2 className={s.outroTitle}>
            A legend <span className={s.gold}>stands.</span>
          </h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
            <Link href="/gallery" className="btn btn-gold">
              See our work <span className="arrow">→</span>
            </Link>
            <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-line" style={{ color: "var(--ivory)" }}>
              Start your project
            </a>
          </div>
        </div>

        <HandoffFrame frameRef={handoff} style={{ opacity: 0, visibility: "hidden", zIndex: 7 }} />

        <div className={s.progress}>
          <div ref={bar} />
        </div>
      </div>
    </section>
  );
}
