import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pageHero" style={{ minHeight: "80vh", paddingBottom: 120 }}>
      <div className="container pageHeroText">
        <p className="eyebrow">404</p>
        <h1 className="display-xl">
          Still under <em>construction.</em>
        </h1>
        <Link href="/" className="btn btn-gold" style={{ justifySelf: "start" }}>
          Back home <span className="arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
