import type { Metadata } from "next";
import { PageHero, Marquee } from "@/components/sections/Static";
import { getReviews } from "@/lib/data";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reviews", description: "What our clients say about building with Legend Infra." };

export default async function Reviews() {
  const reviews = await getReviews();
  return (
    <>
      <PageHero
        kicker="Client reviews"
        title={
          <>
            Trust, <em>earned</em> daily.
          </>
        }
        image="/images/villa-elevation.jpg"
      />
      <section className="section-pad">
        <div className="container">
          <div className={s.reviewsGrid}>
            {reviews.map((r) => (
              <figure key={r.id} className={s.reviewCard} data-reveal>
                <span style={{ color: "var(--gold)", letterSpacing: 4 }}>{"★".repeat(r.rating)}</span>
                <blockquote>“{r.quote}”</blockquote>
                <footer>
                  <strong>{r.name}</strong>
                  <span>{r.role}</span>
                </footer>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section style={{ paddingBottom: "clamp(90px,14vh,180px)" }}>
        <Marquee reviews={reviews} />
      </section>
    </>
  );
}
