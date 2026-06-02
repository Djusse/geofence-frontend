import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/objects/", "/alerts/", "/profil/", "/api/"],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
