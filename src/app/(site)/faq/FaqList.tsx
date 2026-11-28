"use client";
import { useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Faq } from "@/lib/types";
import s from "../pages.module.css";

export default function FaqList({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <div className={s.faq} data-reveal="stagger">
      {faqs.map((f) => (
        <div key={f.id} className={`${s.faqItem} ${open === f.id ? s.open : ""}`}>
          <button
            className={s.faqQ}
            aria-expanded={open === f.id}
            onClick={() => {
              setOpen(open === f.id ? null : f.id);
              setTimeout(() => ScrollTrigger.refresh(), 750);
            }}
          >
            {f.question}
            <span className={s.faqIcon} aria-hidden />
          </button>
          <div className={s.faqA}>
            <div>
              <p>{f.answer}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
