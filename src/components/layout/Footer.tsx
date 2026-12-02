import Link from "next/link";
import { NAV, SITE, waLink } from "@/lib/site";
import { MODEL_CREDITS } from "@/lib/credits";
import { LogoStack } from "./Logo";
import s from "./layout.module.css";

export default function Footer() {
  return (
    <footer className={`${s.footer} dark`}>
      <div className="container">
        <div className={s.footCta}>
          <p className="eyebrow">Have a plot? Have a plan?</p>
          <h2 className="display-l" data-split>
            Let&apos;s build your <em>legend.</em>
          </h2>
          <div className={s.footBtns} data-reveal>
            <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-gold">
              WhatsApp us <span className="arrow">→</span>
            </a>
            <a href={`mailto:${SITE.email}`} className="btn btn-line">
              {SITE.email}
            </a>
          </div>
        </div>
        <div className={s.footGrid}>
          <div>
            <LogoStack width={190} />
            <p className={s.footNote}>{SITE.description}</p>
            <div className={s.groupMark}>
              <LogoStack group width={104} />
              <span>A {SITE.group} company</span>
            </div>
          </div>
          <div>
            <p className="eyebrow">Explore</p>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Contact</p>
            <ul>
              <li>{SITE.contactPerson}</li>
              <li>
                <a href={`tel:${SITE.phoneLink}`}>{SITE.phoneDisplay}</a>
              </li>
              <li>
                <a href={waLink()} target="_blank" rel="noreferrer">WhatsApp</a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
            </ul>
            <p className="eyebrow" style={{ marginTop: 28 }}>Office</p>
            <address className={s.address}>
              <a href={SITE.mapsUrl} target="_blank" rel="noreferrer">
                {SITE.address.lines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </a>
            </address>
          </div>
        </div>
      </div>
      <div className={s.wordmark} aria-hidden>
        <span data-parallax="0.08">Legend Infra</span>
      </div>
      <div className={`container ${s.legal}`}>
        <span>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</span>
        <span>Residential · Commercial · Turnkey</span>
      </div>
      <details className={`container ${s.legal}`} style={{ display: "block", paddingTop: 0 }}>
        <summary style={{ cursor: "pointer" }}>3D model credits (CC BY 4.0)</summary>
        <p style={{ marginTop: 10, lineHeight: 1.8 }}>
          {MODEL_CREDITS.map((c, i) => (
            <span key={c.uid}>
              <a href={`https://sketchfab.com/3d-models/${c.uid}`} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                {c.name}
              </a>{" "}
              by {c.author}
              {i < MODEL_CREDITS.length - 1 ? " · " : ""}
            </span>
          ))}
          {" "}— licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
            CC BY 4.0
          </a>
          , optimised for the web. Skies: Poly Haven (CC0).
        </p>
      </details>
    </footer>
  );
}
