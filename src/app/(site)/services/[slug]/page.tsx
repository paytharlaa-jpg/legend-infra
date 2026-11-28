import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/Static";
import { getProjects, getService, getServices } from "@/lib/data";
import { waLink } from "@/lib/site";
import s from "../../pages.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const sv = await getService((await params).slug);
  return { title: sv?.title ?? "Service", description: sv?.summary };
}

export default async function ServiceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [sv, all, projects] = await Promise.all([getService(slug), getServices(), getProjects()]);
  if (!sv) notFound();
  const idx = all.findIndex((x) => x.slug === sv.slug);
  const next = all[(idx + 1) % all.length];
  const related = projects.slice(0, 2);

  return (
    <>
      <PageHero kicker={`Service 0${idx + 1}`} title={sv.title} sub={sv.tagline} image={sv.cover_url} />

      <section className="section-pad">
        <div className={`container ${s.split}`} style={{ alignItems: "start" }}>
          <div className={s.stackText}>
            <p className="eyebrow" data-reveal>
              The approach
            </p>
            <h2 className="display-m" data-split>
              {sv.summary}
            </h2>
          </div>
          <div className="prose" data-reveal>
            {sv.body.split(/\n\n+/).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div style={{ marginTop: 36 }}>
              <a href={waLink(`Hello Legend Infra, I'm interested in ${sv.title}.`)} target="_blank" rel="noreferrer" className="btn btn-gold">
                Discuss your project <span className="arrow">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="container">
          <p className="eyebrow" style={{ marginBottom: 30 }}>
            What&apos;s included
          </p>
          <ul className={s.features} data-reveal="stagger">
            {sv.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className={`container ${s.split}`}>
          {related.map((p) => (
            <Link key={p.id} href="/gallery" style={{ display: "grid", gap: 16 }}>
              <div className={s.splitImg} style={{ aspectRatio: "4/3" }} data-img-reveal>
                <Image src={p.cover_url} alt={p.title} fill sizes="45vw" />
              </div>
              <h3 style={{ fontSize: 30 }}>{p.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-pad dark">
        <div className="container">
          <p className="eyebrow">Next service</p>
          <Link href={`/services/${next.slug}`}>
            <h2 className="display-xl" data-split style={{ marginTop: 20 }}>
              {next.title} <em>→</em>
            </h2>
          </Link>
        </div>
      </section>
    </>
  );
}
