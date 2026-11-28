export const SITE = {
  name: "Legend Infra",
  tagline: "We build legends. End to end.",
  description:
    "Legend Infra constructs residential and commercial buildings end to end — from the first survey peg to the final key handover.",
  whatsapp: "919849401100",
  phoneDisplay: "+91 98494 01100",
  email: "mmdecorsolutions@gmail.com",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
};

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
