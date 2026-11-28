import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPosts } from "@/lib/data";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Journal", description: "Notes from the site — construction insights from Legend Infra." };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function Blog() {
  const posts = await getPosts();
  return (
    <section className="pageHero" style={{ paddingBottom: "clamp(90px,14vh,180px)" }}>
      <div className="container pageHeroText">
        <p className="eyebrow" data-reveal>
          Journal
        </p>
        <h1 className="display-xl" data-split>
          Notes from <em>site.</em>
        </h1>
      </div>
      <div className={`container ${s.posts}`}>
        {posts.map((p) => (
          <Link key={p.id} href={`/blog/${p.slug}`} className={s.post} data-reveal>
            <div className={s.postImg}>
              <Image src={p.cover_url} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
            <div>
              <time>{fmt(p.published_at)}</time>
              <h3>{p.title}</h3>
              <p>{p.excerpt}</p>
            </div>
          </Link>
        ))}
        {posts.length === 0 && <p className="lead">New stories coming soon.</p>}
      </div>
    </section>
  );
}
