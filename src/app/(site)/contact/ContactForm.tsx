"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase";
import { waLink } from "@/lib/site";
import s from "../pages.module.css";

export default function ContactForm({ services }: { services: string[] }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const data = {
      name: String(f.get("name") || "").trim(),
      phone: String(f.get("phone") || "").trim(),
      email: String(f.get("email") || "").trim(),
      service: String(f.get("service") || ""),
      message: String(f.get("message") || "").trim(),
    };
    setState("sending");
    // Save to the admin inbox when Supabase is connected (non-blocking for the visitor)
    try {
      await browserClient()?.from("enquiries").insert(data);
    } catch {}
    const msg = `Hello Legend Infra,\n\nName: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`;
    window.open(waLink(msg), "_blank", "noopener");
    setState("done");
    form.reset();
  }

  return (
    <form className={s.form} onSubmit={submit}>
      <div className={s.field}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required autoComplete="name" />
      </div>
      <div className={s.field}>
        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" required type="tel" autoComplete="tel" />
      </div>
      <div className={s.field}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" />
      </div>
      <div className={s.field}>
        <label htmlFor="service">Project type</label>
        <select id="service" name="service" defaultValue={services[0]}>
          {services.map((x) => (
            <option key={x}>{x}</option>
          ))}
          <option>Other</option>
        </select>
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label htmlFor="message">Tell us about your project</label>
        <textarea id="message" name="message" placeholder="Plot size, location, floors, timeline…" />
      </div>
      <div className={s.formFoot}>
        <button className="btn btn-gold" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send via WhatsApp"} <span className="arrow">→</span>
        </button>
        <span className={s.formNote}>{state === "done" ? "Thank you — we'll be in touch shortly." : "Opens WhatsApp with your details filled in."}</span>
      </div>
    </form>
  );
}
