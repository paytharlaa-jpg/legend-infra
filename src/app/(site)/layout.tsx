import SmoothScroll from "@/components/motion/SmoothScroll";
import Motion from "@/components/motion/Motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/Extras";
import { SITE } from "@/lib/site";

const ld = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  telephone: SITE.phoneLink,
  email: SITE.email,
  image: `${SITE.url}/logos/legend-infra.webp`,
  logo: `${SITE.url}/logos/legend-infra.webp`,
  parentOrganization: { "@type": "Organization", name: SITE.group },
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.locality,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    name: SITE.contactLabel,
    telephone: SITE.phoneLink,
    email: SITE.email,
  },
  areaServed: "Hyderabad, Telangana",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SmoothScroll />
      <Motion />
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
