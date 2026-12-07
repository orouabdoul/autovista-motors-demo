import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, tone = "dark" }: { items: Crumb[]; tone?: "dark" | "light" }) {
  const muted = tone === "light" ? "text-mist hover:text-ivory" : "text-steel hover:text-graphite";
  const current = tone === "light" ? "text-ivory" : "text-graphite";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${siteConfig.url}${c.href}` } : {}),
    })),
  };
  return (
    <nav aria-label="Fil d'Ariane">
      <ol className="flex flex-wrap items-center gap-1 text-[13px]">
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1">
            {c.href && i < items.length - 1 ? (
              <Link href={c.href} className={`transition-colors ${muted}`}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={`font-medium ${current}`}>
                {c.label}
              </span>
            )}
            {i < items.length - 1 && <ChevronRight size={13} className="text-mist" aria-hidden />}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}
