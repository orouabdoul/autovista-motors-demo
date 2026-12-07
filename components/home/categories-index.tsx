"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";

export interface CategoryEntry {
  value: string;
  label: string;
  href: string;
  count: number;
  image?: { src: string; alt: string };
}

/**
 * Index des carrosseries, traité comme un sommaire de magazine :
 * grandes lignes typographiques, aperçu photo au survol (desktop),
 * vignettes intégrées sur mobile.
 */
export function CategoriesIndex({ categories }: { categories: CategoryEntry[] }) {
  const firstWithImage = categories.find((c) => c.image) ?? categories[0];
  const [active, setActive] = useState(firstWithImage.value);
  const current = categories.find((c) => c.value === active) ?? firstWithImage;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <ul className="border-t border-line lg:col-span-7" onMouseLeave={() => setActive(firstWithImage.value)}>
        {categories.map((c) => {
          const empty = c.count === 0;
          return (
            <li key={c.value} className="border-b border-line">
              <Link
                href={c.href}
                onMouseEnter={() => c.image && setActive(c.value)}
                onFocus={() => c.image && setActive(c.value)}
                className="group flex items-center gap-4 py-4 md:gap-6 md:py-5"
              >
                <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded bg-anthracite md:hidden">
                  {c.image ? (
                    <Image src={c.image.src} alt="" fill sizes="80px" quality={70} className="object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-[10px] text-mist">Sur demande</span>
                  )}
                </span>
                <span
                  className={`flex-1 text-[clamp(1.6rem,4vw,3rem)] leading-none font-semibold tracking-tight [font-stretch:122%] transition-colors duration-300 ${
                    active === c.value ? "text-graphite" : "text-graphite/45 group-hover:text-graphite"
                  }`}
                >
                  {c.label}
                </span>
                <span className="num hidden text-sm text-steel sm:block">
                  {empty ? "Recherche sur demande" : `${c.count} véhicule${c.count > 1 ? "s" : ""}`}
                </span>
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                    active === c.value
                      ? "border-copper bg-copper text-graphite"
                      : "border-line text-steel group-hover:border-graphite group-hover:text-graphite"
                  }`}
                  aria-hidden
                >
                  <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
                <span className="sr-only">
                  {empty ? ", aucun véhicule en ligne, recherche sur demande" : `, ${c.count} véhicules`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="relative hidden lg:col-span-5 lg:block">
        <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-lg bg-anthracite">
          <AnimatePresence initial={false}>
            {current.image && (
              <motion.div
                key={current.value}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Image src={current.image.src} alt={current.image.alt} fill sizes="40vw" quality={70} className="object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-graphite/85 to-transparent p-6 pt-20 text-ivory">
            <p className="text-2xl font-semibold [font-stretch:118%]">{current.label}</p>
            <p className="num mt-1 text-sm text-ivory/75">
              {current.count} véhicule{current.count > 1 ? "s" : ""} en ligne
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
