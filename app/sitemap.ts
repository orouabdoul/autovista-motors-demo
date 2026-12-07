import type { MetadataRoute } from "next";
import { getAllVehicles } from "@/lib/vehicles";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/vehicules`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/services`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/a-propos`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/comparateur`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/mentions-legales`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const vehicles: MetadataRoute.Sitemap = getAllVehicles().map((v) => ({
    url: `${base}/vehicules/${v.slug}`,
    lastModified: new Date(`${v.listedAt}T08:00:00Z`),
    changeFrequency: "weekly",
    priority: 0.8,
    images: [`${base}${v.images[0].src}`],
  }));
  return [...pages, ...vehicles];
}
