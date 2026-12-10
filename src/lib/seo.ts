import type { Metadata } from "next";
import { brand, company, socials } from "@/lib/site";

// Public site address. Set NEXT_PUBLIC_SITE_URL on Vercel when a custom domain is added.
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.mtuk.in").replace(/\/$/, "");

export const keywords = [
  "MTUK",
  "M-TUK",
  "MTUK Nagar Ride",
  "M-TUK Innovations",
  "e-rickshaw booking",
  "e rickshaw booking app",
  "book e-rickshaw online",
  "e-rickshaw near me",
  "auto rickshaw booking",
  "toto booking",
  "local ride app",
  "nagar ride",
  "city ride app India",
  "cheap ride booking",
  "e-rickshaw driver job",
  "e-rickshaw partner",
  "become e-rickshaw driver",
  "Muzaffarnagar e-rickshaw",
  "Muzaffarnagar ride app",
  "Tier 2 city mobility",
  "local mobility India",
];

// A page that sets openGraph replaces the root one, so the share image is repeated here.
const shareImage = { url: "/opengraph-image.png", width: 1200, height: 630, alt: `${brand.name}: live e-rickshaw booking app` };

type PageSeo = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
};

// Per-page metadata: canonical URL, Open Graph and Twitter cards stay in step with the page.
export function pageMetadata({ title, description, path, keywords: extra = [] }: PageSeo): Metadata {
  return {
    title,
    description,
    keywords: [...extra, ...keywords],
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: brand.name, type: "website", locale: "en_IN", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: brand.name,
        alternateName: [company, "MTUK", "M-TUK"],
        url: siteUrl,
        logo: `${siteUrl}${brand.logo}`,
        email: brand.email,
        telephone: brand.phoneIntl,
        slogan: brand.tagline,
        description: brand.description,
        sameAs: socials.map((s) => s.href),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: brand.phoneIntl,
          email: brand.email,
          contactType: "customer support",
          areaServed: "IN",
          availableLanguage: ["en", "hi"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: brand.name,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };
}
