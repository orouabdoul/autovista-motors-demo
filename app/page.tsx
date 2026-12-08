import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Eye, FileCheck2, Handshake, MapPin, Navigation, Phone, Wrench } from "lucide-react";
import { MapFrame, OpenStatusBadge } from "@/components/location/location-map";
import { directionsUrl } from "@/lib/location";
import { Hero } from "@/components/home/hero";
import { CategoriesIndex } from "@/components/home/categories-index";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { DemoNotice } from "@/components/ui/demo-notice";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { BODY_TYPES, catalogueHref, countByBody, getAllVehicles, getFeaturedVehicles, getVehicleBySlug } from "@/lib/vehicles";
import { enabledServices } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";
import { genericWhatsappMessage, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} | Véhicules neufs et d'occasion à ${siteConfig.contact.city}` },
  description: `${siteConfig.tagline} Véhicules neufs et d'occasion, importation, reprise et accompagnement administratif à ${siteConfig.contact.city}.`,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const all = getAllVehicles();
  const featured = getFeaturedVehicles().slice(0, 6);
  const spotlight = getVehicleBySlug("bmw-m4-competition-2019") ?? all[0];
  const counts = countByBody(all);
  const categories = BODY_TYPES.map((b) => {
    const sample = all.find((v) => v.body === b.value && v.featured) ?? all.find((v) => v.body === b.value);
    return {
      value: b.value,
      label: b.plural,
      href: counts[b.value] ? catalogueHref({ body: b.value }) : "/contact?objet=recherche",
      count: counts[b.value] ?? 0,
      image: sample ? { src: sample.images[0].src, alt: sample.images[0].alt } : undefined,
    };
  });
  const services = enabledServices();
  const brands = Object.entries(
    all.reduce<Record<string, number>>((acc, v) => ({ ...acc, [v.brand]: (acc[v.brand] ?? 0) + 1 }), {}),
  )
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));

  const advantages = [
    {
      icon: BadgeCheck,
      title: "Une sélection, pas un stock",
      text: "Chaque véhicule est choisi pour sa fiabilité, son état et sa cote. Ce qui ne passe pas notre inspection ne rejoint pas le catalogue.",
    },
    {
      icon: Handshake,
      title: "Un conseiller du premier contact à la remise des clés",
      text: "Le même interlocuteur répond à vos questions, organise l'essai, prépare les documents et vous remet le véhicule.",
    },
    {
      icon: Eye,
      title: "Tout est écrit, rien n'est sous-entendu",
      text: "Prix affiché, kilométrage, équipements et points d'attention figurent sur chaque fiche. Une donnée inconnue est signalée comme telle.",
    },
    ...(siteConfig.services.afterSales
      ? [
          {
            icon: Wrench,
            title: "Service après-vente",
            text: "Entretien et suivi de votre véhicule après l'achat, dans notre atelier.",
          },
        ]
      : []),
  ];

  return (
    <>
      <Hero spotlight={spotlight} total={all.length} />

      {/* Catégories */}
      <section aria-labelledby="categories-title" className="bg-ivory pt-16 pb-20 lg:pt-40 lg:pb-24">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              id="categories-title"
              title="Par type de carrosserie"
              intro="Choisissez une silhouette, le catalogue s'ouvre déjà filtré."
              action={
                <ButtonLink href="/vehicules" variant="outline-dark" iconRight={<ArrowRight size={17} />}>
                  Tout le catalogue
                </ButtonLink>
              }
            />
          </Reveal>
          <div className="mt-12">
            <CategoriesIndex categories={categories} />
          </div>
        </div>
      </section>

      {/* Marques au catalogue */}
      <section aria-labelledby="brands-title" className="border-y border-line bg-ivory">
        <div className="container-site flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:gap-14">
          <h2 id="brands-title" className="shrink-0 text-[15px] font-semibold text-steel">
            Marques au catalogue
          </h2>
          <ul className="flex flex-wrap items-baseline gap-x-9 gap-y-4">
            {brands.map((b) => (
              <li key={b.name}>
                <Link
                  href={catalogueHref({ brand: b.name })}
                  className="group inline-flex items-baseline gap-1.5 text-[clamp(1.25rem,2vw,1.6rem)] font-bold tracking-tight text-graphite/35 transition-colors duration-300 [font-stretch:125%] hover:text-graphite"
                >
                  {b.name}
                  <span className="num text-[12px] font-semibold text-steel transition-colors group-hover:text-copper-ink [font-stretch:100%]">{b.count}</span>
                  <span className="sr-only"> véhicules</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Véhicules à la une */}
      <section aria-labelledby="featured-title" className="bg-ivory-deep py-24 lg:py-32">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              id="featured-title"
              title="À la une cette semaine"
              intro="Les véhicules qui retiennent notre attention, du citadin économique au coupé d'exception."
              action={
                <ButtonLink href="/vehicules" variant="secondary" iconRight={<ArrowRight size={17} />}>
                  Voir les {all.length} véhicules
                </ButtonLink>
              }
            />
          </Reveal>
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((v) => (
              <li key={v.id}>
                <VehicleCard vehicle={v} />
              </li>
            ))}
          </ul>
          <DemoNotice className="mt-8" />
        </div>
      </section>

      {/* Avantages */}
      <section aria-labelledby="advantages-title" className="grain bg-graphite py-24 text-ivory lg:py-32">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <h2 id="advantages-title" className="display-md text-[clamp(2rem,4vw,3.4rem)]">
                  Acheter une voiture devrait être simple et clair.
                </h2>
                <p className="mt-5 max-w-md text-[17px] leading-relaxed text-mist">
                  Notre méthode tient en trois engagements, appliqués à chaque véhicule et à chaque client.
                </p>
              </Reveal>
              <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-lg lg:block">
                <Image
                  src="/images/site/handshake.jpg"
                  alt="Poignée de main entre un conseiller et un client"
                  fill
                  sizes="40vw"
                  quality={70}
                  className="object-cover grayscale-[35%]"
                />
              </div>
            </div>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7">
            {advantages.map((a) => (
              <Reveal as="li" key={a.title} className="border-t border-anthracite-line py-10 first:border-t-0 first:pt-0 lg:first:pt-2">
                <a.icon size={26} strokeWidth={1.6} className="text-copper" aria-hidden />
                <h3 className="mt-5 text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight font-semibold [font-stretch:115%]">{a.title}</h3>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-mist">{a.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Services */}
      <section aria-labelledby="services-title" className="bg-ivory py-24 lg:py-32">
        <div className="container-site">
          <Reveal>
            <SectionHeading
              id="services-title"
              title="Un seul interlocuteur pour tout le parcours"
              intro="Achat, vente, importation, reprise, démarches : chaque étape est prise en charge par la concession."
              action={
                <ButtonLink href="/services" variant="outline-dark" iconRight={<ArrowRight size={17} />}>
                  Détail des services
                </ButtonLink>
              }
            />
          </Reveal>
          <ul className="mt-14 grid gap-px overflow-hidden rounded-lg bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.key} className="bg-ivory">
                <Link href={`/services#${s.anchor}`} className="group flex h-full flex-col p-7 transition-colors hover:bg-white md:p-8">
                  <span className="mb-6 grid h-11 w-11 place-items-center rounded-full bg-graphite text-copper transition-colors duration-300 group-hover:bg-copper group-hover:text-graphite">
                    <s.icon size={20} strokeWidth={1.8} aria-hidden />
                  </span>
                  <h3 className="text-[20px] leading-snug font-semibold [font-stretch:112%]">{s.title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-steel">{s.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-copper-ink">
                    En savoir plus
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
            {services.length % 3 !== 0 && (
              <li className="hidden bg-graphite text-ivory lg:block" style={{ gridColumn: `span ${3 - (services.length % 3)}` }}>
                <div className="flex h-full flex-col justify-between p-8">
                  <FileCheck2 size={26} strokeWidth={1.6} className="text-copper" aria-hidden />
                  <div>
                    <p className="text-[20px] font-semibold [font-stretch:112%]">Un projet particulier ?</p>
                    <p className="mt-2 text-[15px] text-mist">Décrivez-le, nous vous répondons avec une proposition écrite.</p>
                    <Link href="/contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-copper">
                      Écrire à la concession <ArrowRight size={15} aria-hidden />
                    </Link>
                  </div>
                </div>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* Présentation de la concession */}
      <section aria-labelledby="dealer-title" className="bg-ivory pb-24 lg:pb-32">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12">
          <div className="relative grid grid-cols-5 gap-3 lg:col-span-7">
            <div className="relative col-span-3 aspect-[4/5] overflow-hidden rounded-lg">
              <Image src="/images/site/parking.jpg" alt="Vue aérienne d'un parc de véhicules" fill sizes="(min-width:1024px) 34vw, 60vw" quality={70} className="object-cover" />
            </div>
            <div className="col-span-2 flex flex-col gap-3">
              <div className="relative aspect-square overflow-hidden rounded-lg">
                <Image src="/images/site/interior.jpg" alt="Conducteur au volant" fill sizes="(min-width:1024px) 22vw, 40vw" quality={70} className="object-cover" />
              </div>
              <div className="relative flex-1 overflow-hidden rounded-lg">
                <Image src="/images/site/meeting.jpg" alt="Conseillère échangeant avec un client" fill sizes="(min-width:1024px) 22vw, 40vw" quality={70} className="object-cover" />
              </div>
            </div>
          </div>
          <Reveal className="lg:col-span-5">
            <h2 id="dealer-title" className="display-md text-[clamp(2rem,3.6vw,3.1rem)]">
              La concession {siteConfig.name}
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-steel">
              Nous réunissons sur un même site la vente de véhicules neufs et d'occasion, l'importation sur demande et
              la reprise de votre véhicule actuel. Notre rôle : vous aider à choisir le bon véhicule, au bon prix, avec
              des documents en règle.
            </p>
            <dl className="mt-8 grid grid-cols-2 border-t border-line">
              <div className="border-r border-b border-line py-5 pr-4">
                <dt className="text-[13px] text-steel">Adresse</dt>
                <dd className="mt-1 font-semibold">
                  {siteConfig.contact.addressLine}, {siteConfig.contact.city}
                </dd>
              </div>
              <div className="border-b border-line py-5 pl-4">
                <dt className="text-[13px] text-steel">En semaine</dt>
                <dd className="mt-1 font-semibold">{siteConfig.hours[0].time}</dd>
              </div>
              <div className="border-r border-line py-5 pr-4">
                <dt className="text-[13px] text-steel">Véhicules en ligne</dt>
                <dd className="num mt-1 font-semibold">{all.length}</dd>
              </div>
              <div className="py-5 pl-4">
                <dt className="text-[13px] text-steel">Services proposés</dt>
                <dd className="num mt-1 font-semibold">{services.length}</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/a-propos" variant="secondary">
                Découvrir la concession
              </ButtonLink>
              <ButtonLink href="#nous-trouver" variant="outline-dark" icon={<MapPin size={17} />}>
                Venir nous voir
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Localisation */}
      <section id="nous-trouver" aria-labelledby="map-home-title" className="scroll-mt-20 bg-ivory pb-24 lg:pb-32">
        <div className="container-site">
          <div className="grid overflow-hidden rounded-xl bg-graphite ring-1 ring-black/5 lg:grid-cols-12">
            <div className="grain flex flex-col justify-between gap-8 p-7 text-ivory md:p-10 lg:col-span-5">
              <div>
                <h2 id="map-home-title" className="display-md text-[clamp(1.8rem,3.2vw,2.7rem)]">
                  Nous trouver
                </h2>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-mist">
                  Le showroom vous accueille du lundi au samedi. Les essais se font sur rendez-vous pour que le véhicule
                  soit prêt à votre arrivée.
                </p>
              </div>
              <div className="space-y-6">
                <OpenStatusBadge tone="dark" />
                <address className="text-[17px] leading-snug not-italic">
                  {siteConfig.contact.addressLine}
                  <br />
                  {siteConfig.contact.city}, {siteConfig.contact.country}
                </address>
                <div className="flex flex-wrap gap-3">
                  <ExternalButtonLink href={directionsUrl()} target="_blank" rel="noopener noreferrer" icon={<Navigation size={17} />}>
                    Itinéraire
                  </ExternalButtonLink>
                  <ButtonLink href="/contact#essai" variant="outline-light">
                    Réserver un essai
                  </ButtonLink>
                </div>
              </div>
            </div>
            <MapFrame className="aspect-[4/3] lg:col-span-7 lg:aspect-auto lg:min-h-[30rem]" />
          </div>
        </div>
      </section>

      {/* Appel à l'action */}
      <section aria-labelledby="cta-title" className="grain overflow-hidden bg-graphite text-ivory">
        <div className="grid lg:grid-cols-2">
          <div className="relative order-2 aspect-[4/3] lg:order-2 lg:aspect-auto lg:min-h-[40rem]">
            <Image
              src="/images/site/cta-amg.jpg"
              alt="Mercedes-AMG GT R noir mat sur un quai (photo d'illustration)"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              quality={80}
              className="object-cover object-[50%_60%]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-graphite via-transparent to-transparent lg:bg-gradient-to-r lg:from-graphite lg:via-graphite/10 lg:to-transparent" />
          </div>
          <div className="order-1 flex items-center">
            <Reveal className="w-full px-5 py-20 md:px-8 lg:py-28 lg:pr-12 lg:pl-[max(3rem,calc((100vw-88rem)/2+3rem))]">
              <h2 id="cta-title" className="display text-[clamp(2.4rem,5vw,4.4rem)]">
                Un modèle en tête ? <span className="whitespace-nowrap">Parlons-en.</span>
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/80">
                Un conseiller vous répond, vérifie la disponibilité et organise un essai. Si le véhicule n'est pas au
                catalogue, nous le cherchons pour vous.
              </p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ExternalButtonLink
                  href={whatsappLink(genericWhatsappMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="whatsapp"
                  size="lg"
                  icon={<WhatsAppIcon className="h-5 w-5" />}
                >
                  Écrire sur WhatsApp
                </ExternalButtonLink>
                <ButtonLink href="/contact" size="lg">
                  Contacter l'équipe
                </ButtonLink>
              </div>
              <a href={`tel:${siteConfig.contact.phoneHref}`} className="mt-6 inline-flex items-center gap-2 text-[15px] text-ivory/80 hover:text-ivory">
                <Phone size={17} className="text-copper" aria-hidden />
                Ou appelez le <span className="num font-semibold text-ivory">{siteConfig.contact.phoneDisplay}</span>
              </a>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
