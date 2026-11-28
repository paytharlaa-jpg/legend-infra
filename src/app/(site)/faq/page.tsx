import type { Metadata } from "next";
import { getFaqs } from "@/lib/data";
import FaqList from "./FaqList";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "FAQ", description: "Answers to common questions about building with Legend Infra." };

export default async function Faq() {
  const faqs = await getFaqs();
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <section className="pageHero" style={{ paddingBottom: "clamp(90px,14vh,180px)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="container pageHeroText">
        <p className="eyebrow" data-reveal>
          FAQ
        </p>
        <h1 className="display-xl" data-split>
          Good <em>questions.</em>
        </h1>
      </div>
      <div className="container">
        <FaqList faqs={faqs} />
      </div>
    </section>
  );
}
