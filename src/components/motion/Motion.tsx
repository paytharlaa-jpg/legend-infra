"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Declarative scroll animations. Add attributes in any server component:
 *  data-split           headline words rise from a mask
 *  data-reveal          fade + rise on enter (data-reveal="stagger" animates children)
 *  data-parallax="0.2"  vertical parallax (fraction of viewport)
 *  data-img-reveal      clip-path wipe + inner image de-zoom
 *  data-scrub-words     words light up as you scroll (statement paragraphs)
 *  data-count="120"     number counts up on enter
 *  data-zoom            inner image scales while passing through the viewport
 */
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return el.querySelectorAll<HTMLElement>(".w > span");
  const walk = (node: Node) => {
    const kids = Array.from(node.childNodes);
    for (const k of kids) {
      if (k.nodeType === 3) {
        const parts = (k.textContent || "").split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
          else {
            const w = document.createElement("span");
            w.className = "w";
            w.style.cssText = "display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em";
            const inner = document.createElement("span");
            inner.style.display = "inline-block";
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          }
        }
        node.replaceChild(frag, k);
      } else if (k.nodeType === 1 && (k as HTMLElement).tagName !== "BR") walk(k);
    }
  };
  walk(el);
  el.dataset.splitDone = "1";
  return el.querySelectorAll<HTMLElement>(".w > span");
}

function wordsOnly(el: HTMLElement) {
  if (el.dataset.scrubDone) return el.querySelectorAll<HTMLElement>(".sw");
  const text = el.textContent || "";
  el.innerHTML = text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => `<span class="sw">${w}</span>`)
    .join(" ");
  el.dataset.scrubDone = "1";
  return el.querySelectorAll<HTMLElement>(".sw");
}

export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    let ctx: gsap.Context | null = null;

    const id = requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const q = <T extends HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
        // scroll-linked motion only moves when the visitor scrolls, so it stays on for everyone

        /* ── Section-to-section transitions: simple cross-fades ──
         * 3D scenes fade up from black as they arrive and fade to black as they leave
         * (via the dark layer inside their sticky viewport); other sections fade in. */
        const sections = q<HTMLElement>("main > section");
        sections.forEach((sec, i) => {
          const dim = sec.querySelector<HTMLElement>("[data-dim]");
          const nextSeamless = sections[i + 1]?.hasAttribute("data-seamless");
          if (sec.hasAttribute("data-seamless")) return; // starts on the previous section’s last frame
          if (sec.hasAttribute("data-3d") && dim) {
            if (i > 0)
              gsap.fromTo(dim, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: sec, start: "top 90%", end: "top 15%", scrub: true } });
            if (!nextSeamless)
              gsap.fromTo(dim, { opacity: 0 }, { opacity: 1, ease: "none", immediateRender: false, scrollTrigger: { trigger: sec, start: "bottom 85%", end: "bottom 10%", scrub: true } });
          } else if (i > 0) {
            gsap.fromTo(sec, { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: { trigger: sec, start: "top 95%", end: "top 35%", scrub: true } });
          }
        });

        q("[data-split]").forEach((el) => {
          const words = splitWords(el);
          gsap.fromTo(
            words,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: 1.3,
              ease: "expo.out",
              stagger: 0.045,
              scrollTrigger: { trigger: el, start: "top 88%" },
            }
          );
        });

        q("[data-reveal]").forEach((el) => {
          const targets = el.dataset.reveal === "stagger" ? Array.from(el.children) : el;
          gsap.fromTo(
            targets,
            { y: 60, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.2,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 90%" },
            }
          );
        });

        q("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax || "0.15");
          gsap.fromTo(
            el,
            { yPercent: -amt * 100 },
            {
              yPercent: amt * 100,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });

        q("[data-img-reveal]").forEach((el) => {
          const img = el.querySelector("img");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%" } });
          tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" });
          if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.2);
        });

        q("[data-zoom]").forEach((el) => {
          const img = el.querySelector("img");
          if (!img) return;
          gsap.fromTo(
            img,
            { scale: 1.25 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
          );
        });

        q("[data-scrub-words]").forEach((el) => {
          const words = wordsOnly(el);
          gsap.fromTo(
            words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
            }
          );
        });

        q("[data-count]").forEach((el) => {
          const end = parseFloat(el.dataset.count || "0");
          const obj = { v: 0 };
          gsap.to(obj, {
            v: end,
            duration: 2.2,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString("en-IN")),
          });
        });
      });
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(id);
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
