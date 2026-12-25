import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://geofence.io";

export const siteConfig = {
  name: "Yeofencer",
  title: "Yeofencer — Plateforme de monitoring intelligent",
  description:
    "Surveillez vos objets connectés en temps réel, configurez des règles d'alerte et recevez des notifications instantanées.",
  url: SITE_URL,
  ogImage: "/og-image.png",
  locale: "fr_FR",
};

export function createPageMetadata(opts: {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
}): Metadata {
  const title = opts.title
    ? `${opts.title} | ${siteConfig.name}`
    : siteConfig.title;
  const description = opts.description ?? siteConfig.description;
  const url = opts.path ? `${siteConfig.url}${opts.path}` : siteConfig.url;

  return {
    title,
    description,
    metadataBase: new URL(siteConfig.url),
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.ogImage],
    },
    robots: opts.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function jsonLdPlateforme() {
  return {
    "@context": "https://schema.org",
    "@type": "Plateforme",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };
}

export function jsonLdSoftwareApplication() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: siteConfig.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "9.99",
      priceCurrency: "EUR",
    },
  };
}
