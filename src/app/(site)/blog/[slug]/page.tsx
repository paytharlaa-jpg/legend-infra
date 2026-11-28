import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "@/lib/data";
import s from "../../pages.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  return { title: p?.title ?? "Journal", description: p?.excerpt, openGraph: p ? { images: [p.cover_url] } : undefined };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="pageHero" style={{ paddingBottom: "clamp(90px,14vh,180px)" }}>
      <div className={`container ${s.article}`}>
        <Link href="/blog" className={s.back}>
          ← Journal
        </Link>
        <p className="eyebrow">{new Date(post.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
        <h1 className="display-l" data-split style={{ margin: "24px 0 50px" }}>
          {post.title}
        </h1>
      </div>
      <div className="container">
        <div className="pageHeroImg" data-img-reveal style={{ height: "min(70vh,720px)" }}>
          <Image src={post.cover_url} alt="" fill priority sizes="100vw" />
        </div>
      </div>
      <div className={`container ${s.article}`} style={{ marginTop: 70 }}>
        <div className="prose" data-reveal>
          {post.body.split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
