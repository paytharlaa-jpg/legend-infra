import type { Metadata } from "next";
import { PageHero } from "@/components/sections/Static";
import GalleryGrid from "./GalleryGrid";
import { getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gallery", description: "Residential and commercial projects built by Legend Infra." };

export default async function Gallery() {
  const projects = await getProjects();
  return (
    <>
      <PageHero
        kicker="Portfolio"
        title={
          <>
            The work <em>speaks.</em>
          </>
        }
        sub="Every project here began as bare earth."
        image="/images/corporate-dusk.webp"
      />
      <section className="section-pad">
        <div className="container">
          <GalleryGrid projects={projects} />
        </div>
      </section>
    </>
  );
}
