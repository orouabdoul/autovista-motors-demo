import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  // En mode démonstration, les annonces fictives ne doivent pas être indexées.
  // Passer `demoMode` à false dans lib/site-config.ts pour ouvrir l'indexation.
  if (siteConfig.demoMode) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
      sitemap: `${siteConfig.url}/sitemap.xml`,
    };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/favoris"] }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
