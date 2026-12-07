import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { enabledServices } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Nos services",
  description: `Vente de véhicules neufs et d'occasion, importation, recherche sur demande, reprise, accompagnement administratif et conseil à l'achat chez ${siteConfig.name}.`,
  alternates: { canonical: "/services" },
};

const STEPS = [
  { title: "Premier échange", text: "Par téléphone, WhatsApp ou en concession : votre usage, votre budget, vos délais." },
  { title: "Sélection et essai", text: "Nous vous proposons des véhicules adaptés et organisons l'essai sur rendez-vous." },
  { title: "Proposition écrite", text: "Prix, reprise éventuelle, frais et documents : tout figure sur un devis détaillé." },
  { title: "Remise des clés", text: "Véhicule préparé, dossier administratif prêt, explications sur place." },
];

export default function ServicesPage() {
  const services = enabledServices();

  return (
    <>
      <PageHeader
        title="Nos services"
        intro="De la recherche du véhicule à son immatriculation, chaque étape est prise en charge par la concession."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Nos services" }]}
      >
        <nav aria-label="Services" className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {services.map((s) => (
              <li key={s.key}>
                <a
                  href={`#${s.anchor}`}
                  className="inline-flex rounded-full border border-anthracite-line px-3.5 py-1.5 text-[13.5px] text-ivory/85 transition-colors hover:border-copper hover:text-ivory"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="bg-ivory">
        {services.map((s, i) => {
          const reversed = i % 2 === 1;
          return (
            <section
              key={s.key}
              id={s.anchor}
              aria-labelledby={`${s.anchor}-title`}
              className="scroll-mt-24 border-b border-line py-20 last:border-b-0 md:py-28"
            >
              <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={`relative aspect-[4/3] overflow-hidden rounded-lg lg:col-span-6 ${reversed ? "lg:order-2 lg:col-start-7" : ""}`}>
                  <Image src={s.image} alt={s.imageAlt} fill sizes="(min-width: 1024px) 45vw, 100vw" quality={70} className="object-cover" />
                </div>
                <Reveal className={`lg:col-span-5 ${reversed ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                  <span className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-graphite text-copper">
                    <s.icon size={22} strokeWidth={1.8} aria-hidden />
                  </span>
                  <h2 id={`${s.anchor}-title`} className="display-md text-[clamp(1.9rem,3.4vw,2.9rem)]">
                    {s.title}
                  </h2>
                  <p className="mt-5 text-[17px] leading-relaxed text-steel">{s.summary}</p>
                  <ul className="mt-7 border-t border-line">
                    {s.details.map((d) => (
                      <li key={d} className="flex items-start gap-3 border-b border-line py-3.5 text-[15px]">
                        <Check size={18} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink href={s.cta.href} variant="secondary" className="mt-8" iconRight={<ArrowRight size={17} />}>
                    {s.cta.label}
                  </ButtonLink>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      {/* Déroulé : une vraie séquence, d'où la numérotation */}
      <section aria-labelledby="steps-title" className="grain bg-graphite py-24 text-ivory md:py-32">
        <div className="container-site">
          <h2 id="steps-title" className="display-md max-w-2xl text-[clamp(2rem,3.8vw,3.2rem)]">
            Comment se déroule un achat
          </h2>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-lg bg-anthracite-line md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="bg-graphite p-7">
                <span className="num text-[40px] leading-none font-bold text-copper [font-stretch:125%]">{i + 1}</span>
                <h3 className="mt-6 text-lg font-semibold [font-stretch:112%]">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mist">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/contact" size="lg">
              Parler à un conseiller
            </ButtonLink>
            <ButtonLink href="/vehicules" size="lg" variant="outline-light">
              Voir les véhicules
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
