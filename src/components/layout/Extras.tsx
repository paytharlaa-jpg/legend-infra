"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { waLink } from "@/lib/site";
import { getLenis } from "@/components/motion/SmoothScroll";
import s from "./layout.module.css";

export function WhatsAppFloat() {
  return (
    <a href={waLink()} target="_blank" rel="noreferrer" className={s.wa} aria-label="Chat on WhatsApp">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.7 0-3.4-.5-4.9-1.3l-.4-.2-3.6.9 1-3.5-.2-.4C3 15.7 2.5 13.9 2.5 12 2.5 6.8 6.8 2.5 12 2.5S21.5 6.8 21.5 12 17.2 21.8 12 21.8zM12 .5C5.7.5.5 5.7.5 12c0 2 .5 4 1.5 5.7L.4 23.5l6-1.6c1.7.9 3.6 1.4 5.6 1.4 6.3 0 11.5-5.2 11.5-11.5S18.3.5 12 .5z" />
      </svg>
    </a>
  );
}

/** Brand intro shown once per visit. */
export function Preloader() {
  const pathname = usePathname();
  const [done, setDone] = useState(true);
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem("li-intro")) return;
    sessionStorage.setItem("li-intro", "1");
    setDone(false);
  }, []);

  useEffect(() => {
    if (done || !el.current) return;
    const root = el.current;
    getLenis()?.stop();
    const count = root.querySelector("[data-count-loader]")!;
    const obj = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        getLenis()?.start();
        setDone(true);
      },
    });
    tl.fromTo(root.querySelectorAll("[data-l]"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.05 })
      .fromTo(root.querySelector("[data-line]"), { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power3.inOut" }, 0.2)
      .to(obj, { v: 100, duration: 1.6, ease: "power3.inOut", onUpdate: () => (count.textContent = String(Math.round(obj.v)).padStart(3, "0")) }, 0.2)
      .to(root.querySelectorAll("[data-l]"), { yPercent: -110, duration: 0.8, ease: "expo.in", stagger: 0.03 }, "+=0.15")
      .to(root, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "-=0.3");
    return () => {
      tl.kill();
    };
  }, [done]);

  if (done || pathname.startsWith("/admin")) return null;
  const word = "Legend".split("");
  return (
    <div ref={el} className={s.loader}>
      <div className={s.loaderInner}>
        <div className={s.loaderWord}>
          {word.map((c, i) => (
            <span key={i} data-l>
              {c}
            </span>
          ))}
          <span data-l>&nbsp;</span>
          {"Infra".split("").map((c, i) => (
            <span key={`i${i}`} data-l>
              <em>{c}</em>
            </span>
          ))}
        </div>
        <p className={s.loaderSub}>Building legends</p>
        <div className={s.loaderLine}>
          <i data-line />
        </div>
        <p className={s.loaderCount} data-count-loader>
          000
        </p>
      </div>
    </div>
  );
}
