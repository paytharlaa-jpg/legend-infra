import type { Metadata } from "next";
import { SITE, waLink } from "@/lib/site";
import { getServices } from "@/lib/data";
import ContactForm from "./ContactForm";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact", description: "Start your construction project with Legend Infra." };

export default async function Contact() {
  const services = await getServices();
  return (
    <section className="pageHero" style={{ paddingBottom: "clamp(90px,14vh,180px)" }}>
      <div className="container pageHeroText">
        <p className="eyebrow" data-reveal>
          Contact
        </p>
        <h1 className="display-xl" data-split>
          Let&apos;s <em>build.</em>
        </h1>
      </div>
      <div className={`container ${s.contactGrid}`}>
        <div className={s.channels} data-reveal="stagger">
          <a className={s.channel} href={`tel:${SITE.phoneLink}`}>
            <span className="eyebrow">Call {SITE.contactPerson}</span>
            <strong>{SITE.phoneDisplay}</strong>
          </a>
          <a className={s.channel} href={waLink()} target="_blank" rel="noreferrer">
            <span className="eyebrow">WhatsApp</span>
            <strong>{SITE.phoneDisplay}</strong>
          </a>
          <a className={s.channel} href={`mailto:${SITE.email}`}>
            <span className="eyebrow">Email</span>
            <strong>{SITE.email}</strong>
          </a>
          <a className={s.channel} href={SITE.mapsUrl} target="_blank" rel="noreferrer">
            <span className="eyebrow">Office</span>
            <address style={{ fontStyle: "normal", lineHeight: 1.7 }}>
              {SITE.address.lines.map((l) => (
                <span key={l} style={{ display: "block" }}>
                  {l}
                </span>
              ))}
            </address>
          </a>
          <div className={s.channel}>
            <span className="eyebrow">Response</span>
            <strong>Within one working day</strong>
          </div>
        </div>
        <div data-reveal>
          <ContactForm services={services.map((x) => x.title)} />
        </div>
      </div>
    </section>
  );
}
