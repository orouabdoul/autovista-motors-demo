"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { QuickSearch } from "@/components/home/quick-search";
import { formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Hero : composition éditoriale en deux temps. Le titre en chasse élargie
 * occupe la gauche, la photographie verticale descend jusqu'au bord droit.
 * Une seule séquence d'animation au chargement.
 */
export function Hero({ spotlight, total }: { spotlight: Vehicle; total: number }) {
  const lines = ["Votre prochain", "véhicule", "commence ici."];

  return (
    <section className="grain relative bg-graphite text-ivory" aria-labelledby="hero-title">
      {/* Photographie */}
      <div className="absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[52%]">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease }}
      >
        <Image
          src="/images/site/hero-m4.jpg"
          alt="BMW M4 Competition grise au crépuscule (photo d'illustration)"
          fill
          preload
          quality={80}
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover object-[50%_60%] lg:object-center"
        />
        {/* Fondus vers le graphite pour la lisibilité */}
        <div className="absolute inset-0 bg-gradient-to-t from-graphite via-graphite/55 to-graphite/20 lg:bg-gradient-to-r lg:from-graphite lg:via-graphite/25 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-graphite to-transparent" />
      </motion.div>
      </div>

      <div className="container-site relative flex min-h-[100svh] flex-col justify-end pt-28 pb-10 lg:min-h-[max(calc(100svh-90px),700px)] lg:justify-center lg:pb-44">
        <div className="max-w-[52rem]">
          <h1 id="hero-title" className="display text-[clamp(2.7rem,6vw,5.3rem)]">
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.25 + i * 0.1, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease }}
          >
            <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-ivory/80 md:text-lg">
              Neufs ou d'occasion, nos véhicules sont présentés sans détour : prix affiché, kilométrage, équipements.
              Un conseiller vous accompagne de l'essai jusqu'à l'immatriculation.
            </p>
            <div className="mt-9 flex flex-col gap-3 xs:flex-row">
              <ButtonLink href="/vehicules" size="lg" iconRight={<ArrowUpRight size={18} />}>
                Explorer notre catalogue
              </ButtonLink>
              <ButtonLink href="/contact" size="lg" variant="outline-light">
                Nous contacter
              </ButtonLink>
            </div>
          </motion.div>
        </div>

        {/* Légende de la photo : le véhicule présenté est au catalogue */}
        <motion.div
          className="absolute top-28 right-5 hidden text-right lg:block xl:right-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
        >
          <Link
            href={`/vehicules/${spotlight.slug}`}
            className="group inline-flex flex-col items-end rounded-md bg-graphite/40 px-4 py-3 backdrop-blur-md transition-colors hover:bg-graphite/70"
          >
            <span className="text-[12px] text-mist">En photo, au catalogue</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[15px] font-semibold">
              {spotlight.brand} {spotlight.model} {spotlight.version}
              <ArrowUpRight size={16} className="text-copper transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="num text-[13px] text-ivory/75">
              {spotlight.year}, {formatPrice(spotlight.price)}
            </span>
          </Link>
        </motion.div>
      </div>

      {/* Moteur de recherche, à cheval entre le hero et la section suivante */}
      <div className="relative z-10 lg:-mt-36">
        <div className="container-site">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
            className="translate-y-0 pb-10 lg:translate-y-1/2 lg:pb-0"
          >
            <QuickSearch total={total} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
