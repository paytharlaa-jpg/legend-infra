import type { Metadata, Viewport } from "next";
import { Cinzel, Jost } from "next/font/google";
import { SITE, addressOneLine } from "@/lib/site";
import "./globals.css";

// Cinzel matches the Roman serif of the Legend wordmark; Jost echoes the geometric "INFRA" label.
const display = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--f-display",
  display: "swap",
});
const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--f-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — Residential & Commercial Construction`, template: `%s — ${SITE.name}` },
  description: SITE.description,
  openGraph: {
    title: SITE.name,
    description: SITE.description,
    images: ["/images/og-image.jpg"],
    type: "website",
  },
  other: { "business:contact_data:street_address": addressOneLine, "business:contact_data:email": SITE.email, "business:contact_data:phone_number": SITE.phoneDisplay },
};

export const viewport: Viewport = {
  themeColor: "#16130e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
