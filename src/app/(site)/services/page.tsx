import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/sections/Static";
import { StackCards } from "@/components/sections/ScrollFx";
import { getServices } from "@/lib/data";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Services", description: "Residential, commercial, structural and turnkey construction." };

export default async function Services() {
  const services = await getServices();
  return (
    <>
      <PageHero
        kicker="Services"
        title={
          <>
            Everything it takes to <em>build.</em>
          </>
        }
        sub="From the first survey peg to the final key."
        image="/images/crane-site.jpg"
      />
      <section className="section-pad">
        <div className="container">
          <div className={s.svcList}>
            {services.map((sv, i) => (
              <Link key={sv.id} href={`/services/${sv.slug}`} className={s.svcRow} data-reveal>
                <span>0{i + 1}</span>
                <h3>{sv.title}</h3>
                <p>{sv.tagline}</p>
                <div className={s.svcThumb}>
                  <Image src={sv.cover_url} alt="" fill sizes="220px" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="container">
          <StackCards services={services} />
        </div>
      </section>
    </>
  );
}
