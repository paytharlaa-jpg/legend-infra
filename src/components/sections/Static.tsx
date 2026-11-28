import Image from "next/image";
import type { Review } from "@/lib/types";
import s from "./sections.module.css";

export function Marquee({ reviews }: { reviews: Review[] }) {
  const track = (hidden?: boolean) => (
    <div className={s.marqueeTrack} aria-hidden={hidden}>
      {reviews.map((r) => (
        <figure key={r.id} className={s.review}>
          <span className={s.stars}>{"★".repeat(r.rating)}</span>
          <blockquote>“{r.quote}”</blockquote>
          <footer>
            <strong>{r.name}</strong>
            <span>{r.role}</span>
          </footer>
        </figure>
      ))}
    </div>
  );
  return (
    <div className={s.marquee}>
      {track()}
      {track(true)}
    </div>
  );
}

export function BigWords({ words }: { words: string[] }) {
  const row = (hidden?: boolean) => (
    <div aria-hidden={hidden}>
      {words.map((w, i) => (
        <span key={w}>
          {i % 2 ? <em>{w}</em> : w} <span style={{ color: "var(--gold)" }}>✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={s.bigWords}>
      {row()}
      {row(true)}
    </div>
  );
}

/** Inner-page hero: masked image reveal with large title. */
export function PageHero({ kicker, title, sub, image }: { kicker: string; title: React.ReactNode; sub?: string; image: string }) {
  return (
    <section className="pageHero">
      <div className="container pageHeroText">
        <p className="eyebrow" data-reveal>
          {kicker}
        </p>
        <h1 className="display-xl" data-split>
          {title}
        </h1>
        {sub && (
          <p className="lead" data-reveal>
            {sub}
          </p>
        )}
      </div>
      <div className="container">
        <div className="pageHeroImg" data-img-reveal>
          <div data-parallax="0.08" style={{ position: "absolute", inset: "-10% 0" }}>
            <Image src={image} alt="" fill priority sizes="100vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
