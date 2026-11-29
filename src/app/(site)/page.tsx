import Link from "next/link";
import BlueprintHero from "@/components/home/BlueprintHero";
import HomeShell from "@/components/home/HomeShell";
import GridZoom from "@/components/home/GridZoom";
import { DumpSection, CraneSection, RiseSection, TimelapseSection } from "@/components/home/Sections";
import { ImageStory, Duo } from "@/components/home/Gallery";
import { ImageRows, DriftQuote } from "@/components/home/Extra";
import { Marquee } from "@/components/sections/Static";
import { getReviews } from "@/lib/data";
import s from "@/components/home/home.module.css";
import sx from "@/components/sections/sections.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  const reviews = await getReviews();
  return (
    <>
      <HomeShell />
      <BlueprintHero />
      <GridZoom />
      <DumpSection />
      <ImageStory />
      <CraneSection />
      <ImageRows />
      <section className={s.statement}>
        <p data-scrub-words>
          One company. Every trade. From the first survey peg to the final key in your hand.
        </p>
        <div className={s.stats}>
          {[
            [10, "+", "Years building"],
            [10, "+", "Projects delivered"],
            [100, "L", "Sq.ft constructed"],
          ].map(([n, sup, label]) => (
            <div className={s.statBox} key={label as string} data-reveal>
              <div className={s.statNum}>
                <span data-count={n}>0</span>
                <sup>{sup}</sup>
              </div>
              <p className={s.statLabel}>{label}</p>
            </div>
          ))}
        </div>
      </section>
      <TimelapseSection />
      <RiseSection />
      <DriftQuote />
      <Duo />
      <section className={sx.section} style={{ background: "var(--cream)" }}>
        <div className="container">
          <div className={sx.headRow}>
            <div>
              <p className="eyebrow">In their words</p>
              <h2 className="display-l" data-split>
                Trust, <em>earned.</em>
              </h2>
            </div>
            <Link href="/reviews" className="btn btn-line">
              All reviews <span className="arrow">→</span>
            </Link>
          </div>
        </div>
        <Marquee reviews={reviews} />
      </section>
    </>
  );
}
