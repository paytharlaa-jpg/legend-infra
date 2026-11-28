import type { Metadata } from "next";
import Image from "next/image";
import { PageHero, BigWords } from "@/components/sections/Static";
import { ExpandImage } from "@/components/sections/ScrollFx";
import s from "../pages.module.css";
import sx from "@/components/sections/sections.module.css";

export const metadata: Metadata = { title: "About", description: "The story and standards behind Legend Infra." };

const STEPS = [
  ["01", "Listen", "Your plot, your plan, your budget. We study the site before we quote."],
  ["02", "Plan", "Drawings, BOQ, schedule and approvals locked before ground-breaking."],
  ["03", "Build", "Structure, services and finishes run by one accountable team."],
  ["04", "Handover", "Snag-free inspection, documentation and the keys in your hand."],
];

export default function About() {
  return (
    <>
      <PageHero
        kicker="About Legend Infra"
        title={
          <>
            Builders of <em>lasting</em> things.
          </>
        }
        sub="We construct residential and commercial buildings end to end. Quietly, carefully, and to last."
        image="/images/glass-commercial.webp"
      />

      <section className="section-pad">
        <div className={`container ${sx.statementRow}`}>
          <p className="eyebrow">Our story</p>
          <p className={sx.statement} data-scrub-words>
            A building outlives the people who build it. That is why we pour every foundation, tie every bar and set every stone as if our name will be read on it for fifty years. Because it will.
          </p>
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className={`container ${s.split}`}>
          <div className={s.splitImg} data-img-reveal>
            <Image src="/images/tower-structure.webp" alt="Tower under construction" fill sizes="(max-width: 820px) 100vw, 45vw" />
          </div>
          <div className={s.stackText}>
            <p className="eyebrow" data-reveal>
              One team. One promise.
            </p>
            <h2 className="display-m" data-split>
              No hand-offs. <em>No excuses.</em>
            </h2>
            <p className="lead" data-reveal>
              Most delays happen between contractors. We remove the gaps: survey, structure, MEP, facade and finishing are all ours — and so is the responsibility.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad dark">
        <div className="container">
          <p className="eyebrow">How we work</p>
          <h2 className="display-l" data-split style={{ marginTop: 20 }}>
            Four steps to <em>legend.</em>
          </h2>
          <div className={s.steps} data-reveal="stagger">
            {STEPS.map(([n, t, d]) => (
              <div key={n} className={s.step}>
                <span>{n}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className={s.values} data-reveal="stagger">
            {[
              ["Honest numbers", "Transparent BOQs and milestone billing. No surprise invoices."],
              ["Engineered quality", "Tested concrete, certified steel, documented pours."],
              ["Safety first", "Helmets, harnesses and a clean site — every single day."],
            ].map(([t, d]) => (
              <div className={s.value} key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BigWords words={["Integrity", "Precision", "Safety", "Craft"]} />

      <ExpandImage
        src="/images/night-commercial.webp"
        kicker="Built to be remembered"
        title={
          <>
            Every project, <em>a landmark.</em>
          </>
        }
        sub="Residential or commercial — we build it like it carries our name. Because it does."
      />
    </>
  );
}
