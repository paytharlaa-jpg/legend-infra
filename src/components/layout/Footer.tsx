import Link from "next/link";
import { NAV, SITE, waLink } from "@/lib/site";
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
            <p className="eyebrow">{SITE.contactLabel}</p>
            <ul>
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
        <span>© {SITE.founded} {SITE.name}. All rights reserved.</span>
        <span>Residential · Commercial · Turnkey</span>
      </div>
    </footer>
  );
}
