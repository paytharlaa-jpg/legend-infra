export const SITE = {
  name: "Legend Infra",
  group: "Legend Group",
  tagline: "We build legends. End to end.",
  description:
    "Legend Infra constructs residential and commercial buildings end to end — from the first survey peg to the final key handover.",
  contactLabel: "Customer care",
  founded: "2010",
  whatsapp: "919100001975",
  phoneDisplay: "+91 91000 01975",
  phoneLink: "+919100001975",
  email: "info@legendinfra.com",
  address: {
    lines: ["Building #10, Sky View, 2nd Floor", "Raidurgam, Hi Tec City, Gachibowli", "Hyderabad, Telangana 500081", "India"],
    locality: "Hyderabad",
    region: "Telangana",
    postalCode: "500081",
    country: "IN",
    street: "Building #10, Sky View, 2nd Floor, Raidurgam, Hi Tec City, Gachibowli",
  },
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Sky View, Raidurgam, HITEC City, Gachibowli, Hyderabad, Telangana 500081"),
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

/** The office address on one line, for meta tags and plain-text use. */
export const addressOneLine = SITE.address.lines.join(", ");

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/reviews", label: "Reviews" },
  { href: "/blog", label: "Journal" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function waLink(message = "Hello Legend Infra, I'd like to discuss a construction project.") {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
