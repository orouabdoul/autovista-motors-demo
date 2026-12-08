import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

const [firstWord, ...otherWords] = siteConfig.name.split(/\s+/);

/** Monogramme : un « A » réduit à deux traits et une ligne d'horizon cuivrée */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable="false">
      <rect width="32" height="32" rx="6" fill="currentColor" />
      <path d="M8.5 24 15.2 7.5h1.6L23.5 24" fill="none" stroke="var(--color-graphite)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M5 18.5h22" stroke="var(--color-copper)" strokeWidth="2.6" />
    </svg>
  );
}

export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const text = tone === "light" ? "text-ivory" : "text-graphite";
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label={`${siteConfig.name}, retour à l'accueil`}>
      <LogoMark className={`h-8 w-8 ${tone === "light" ? "text-ivory" : "text-graphite"} transition-transform duration-300 group-hover:-rotate-3`} />
      <span className={`flex flex-col leading-none ${text}`}>
        <span className="text-[15px] font-extrabold tracking-[0.06em] [font-stretch:125%]">{firstWord}</span>
        {otherWords.length > 0 && (
          <span className="mt-0.5 text-[9.5px] font-semibold tracking-[0.42em] opacity-70 [font-stretch:110%]">
            {otherWords.join(" ")}
          </span>
        )}
      </span>
    </Link>
  );
}
