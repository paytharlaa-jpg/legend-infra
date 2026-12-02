"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { NAV, SITE, waLink } from "@/lib/site";
import { getLenis } from "@/components/motion/SmoothScroll";
import { Logo } from "./Logo";
import s from "./layout.module.css";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 300 && y > last.current);
      last.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      gsap.set(el, { visibility: "visible" });
      const tl = gsap.timeline();
      tl.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.inOut" });
      tl.fromTo(el.querySelectorAll("[data-m]"), { yPercent: 120 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.05 }, 0.35);
      tl.fromTo(el.querySelectorAll("[data-mf]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.05 }, 0.6);
    } else {
      lenis?.start();
      gsap.to(el, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.7,
        ease: "expo.inOut",
        onComplete: () => void gsap.set(el, { visibility: "hidden" }),
      });
    }
  }, [open]);

  return (
    <>
      <header className={`${s.header} ${hidden && !open ? s.hide : ""} ${scrolled ? s.scrolled : ""} ${open ? s.isOpen : ""}`}>
        <Link href="/" className={s.brand} aria-label={`${SITE.name} home`}>
          <Logo />
        </Link>
        <nav className={s.navInline} aria-label="Primary">
          {NAV.slice(1, 5).map((n) => (
            <Link key={n.href} href={n.href} className={pathname.startsWith(n.href) ? s.active : ""}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className={s.actions}>
          <a href={waLink()} target="_blank" rel="noreferrer" className={`btn btn-gold ${s.talk}`}>
            Let&apos;s talk <span className="arrow">→</span>
          </a>
          <button className={s.burger} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu">
            <span />
            <span />
          </button>
        </div>
      </header>

      <div ref={menu} className={s.menu} style={{ visibility: "hidden" }}>
        <div className={s.menuInner}>
          <nav className={s.menuNav}>
            {NAV.map((n, i) => (
              <Link key={n.href} href={n.href} className={s.menuLink}>
                <span data-m>
                  <small>0{i + 1}</small>
                  {n.label}
                </span>
              </Link>
            ))}
          </nav>
          <div className={s.menuSide}>
            <div data-mf>
              <p className="eyebrow">Call or WhatsApp</p>
              <a href={waLink()} target="_blank" rel="noreferrer">{SITE.phoneDisplay}</a>
              <p style={{ opacity: 0.6 }}>{SITE.contactPerson}</p>
            </div>
            <div data-mf>
              <p className="eyebrow">Email</p>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </div>
            <div data-mf>
              <p className="eyebrow">Office</p>
              <address style={{ fontStyle: "normal", lineHeight: 1.7 }}>
                <a href={SITE.mapsUrl} target="_blank" rel="noreferrer">
                  {SITE.address.lines.map((l) => (
                    <span key={l} style={{ display: "block" }}>
                      {l}
                    </span>
                  ))}
                </a>
              </address>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
