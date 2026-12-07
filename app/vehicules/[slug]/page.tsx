import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calculator, Check, FileText, MapPin, RefreshCcw, ShieldCheck } from "lucide-react";
import { isServiceEnabled } from "@/lib/services";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Gallery } from "@/components/vehicles/gallery";
import { VehicleActions } from "@/components/vehicles/vehicle-actions";
import { FinancingSimulator } from "@/components/vehicles/financing-simulator";
import { ConditionBadge, VehicleCard } from "@/components/vehicles/vehicle-card";
import { DemoNotice } from "@/components/ui/demo-notice";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAllVehicles, getSimilarVehicles, getVehicleBySlug, catalogueHref, BODY_TYPES } from "@/lib/vehicles";
import { formatDimensions, formatMileage, formatNumber, formatPrice } from "@/lib/format";
import { vehicleJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export function generateStaticParams() {
  return getAllVehicles().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/vehicules/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) return { title: "Véhicule introuvable" };
  const title = `${v.brand} ${v.model} ${v.version} ${v.year}`;
  const description = `${v.brand} ${v.model} ${v.version}, ${v.condition === "neuf" ? "neuf" : `occasion, ${formatMileage(v.mileage)}`}, ${v.fuel.toLowerCase()}, boîte ${v.transmission.toLowerCase()}. ${formatPrice(v.price)}. À voir à ${v.location}.`;
  return {
    title,
    description,
    alternates: { canonical: `/vehicules/${v.slug}` },
    openGraph: {
      type: "website",
      url: `/vehicules/${v.slug}`,
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [{ url: v.images[0].src, width: 1600, height: 1067, alt: v.images[0].alt }],
    },
  };
}

function NotProvided() {
  return <span className="font-normal text-steel">Non renseigné</span>;
}

export default async function VehiclePage({ params }: PageProps<"/vehicules/[slug]">) {
  const { slug } = await params;
  const v = getVehicleBySlug(slug);
  if (!v) notFound();

  const similar = getSimilarVehicles(v, 3);
  const options = getAllVehicles().map((x) => ({ slug: x.slug, label: `${x.brand} ${x.model} ${x.version} (${x.year})` }));
  const bodyMeta = BODY_TYPES.find((b) => b.value === v.body);

  // Réassurance : uniquement les services activés dans la configuration
  const reassurance = [
    { icon: Calculator, title: "Financement indicatif", text: "Simulez votre mensualité", href: "#finance-title", on: true },
    { icon: RefreshCcw, title: "Reprise possible", text: "Votre véhicule estimé sur place", href: "/services#reprise", on: isServiceEnabled("tradeIn") },
    { icon: FileText, title: "Démarches accompagnées", text: "Immatriculation et dossier", href: "/services#accompagnement-administratif", on: isServiceEnabled("paperwork") },
    { icon: ShieldCheck, title: "Essai sur rendez-vous", text: "Véhicule préparé à votre arrivée", href: "/contact#essai", on: true },
  ].filter((r) => r.on);

  const keySpecs = [
    { k: "Année", v: String(v.year) },
    { k: "Kilométrage", v: formatMileage(v.mileage) },
    { k: "Carburant", v: v.fuel },
    { k: "Transmission", v: v.transmission },
    { k: "Places", v: String(v.seats) },
    { k: "Couleur", v: v.color },
  ];

  const technical: { k: string; v: React.ReactNode }[] = [
    { k: "Marque", v: v.brand },
    { k: "Modèle", v: v.model },
    { k: "Version", v: v.version },
    { k: "État", v: v.condition === "neuf" ? "Neuf" : "Occasion" },
    { k: "Année", v: v.year },
    { k: "Kilométrage", v: formatMileage(v.mileage) },
    { k: "Carrosserie", v: v.body },
    { k: "Carburant", v: v.fuel },
    { k: "Transmission", v: v.transmissionDetail ? `${v.transmission} (${v.transmissionDetail})` : v.transmission },
    { k: "Cylindrée", v: v.engineCc ? `${formatNumber(v.engineCc)} cm³` : <NotProvided /> },
    { k: "Puissance", v: v.power ?? <NotProvided /> },
    { k: "Consommation mixte", v: v.consumption ?? <NotProvided /> },
    { k: "Dimensions (L × l × h)", v: formatDimensions(v.dimensions) ?? <NotProvided /> },
    { k: "Nombre de places", v: v.seats },
    { k: "Couleur", v: v.color },
    { k: "Localisation", v: v.location },
    { k: "Référence", v: v.reference },
  ];

  return (
    <>
      <div className="grain bg-graphite pt-24 pb-5">
        <div className="container-site">
          <Breadcrumbs
            tone="light"
            items={[
              { label: "Accueil", href: "/" },
              { label: "Nos véhicules", href: "/vehicules" },
              ...(bodyMeta ? [{ label: bodyMeta.plural, href: catalogueHref({ body: v.body }) }] : []),
              { label: `${v.brand} ${v.model}` },
            ]}
          />
        </div>
      </div>

      <div className="bg-ivory pb-24 md:pb-32">
        <div className="container-site grid gap-10 pt-8 lg:grid-cols-12 lg:gap-12 lg:pt-10">
          <div className="lg:col-span-7">
            <Gallery
              images={v.images}
              title={`${v.brand} ${v.model} ${v.version}`}
              badge={<ConditionBadge condition={v.condition} />}
            />
          </div>

          <aside className="lg:col-span-5" aria-labelledby="vehicle-title">
            <div className="lg:sticky lg:top-24">
              <p className="text-[15px] font-medium text-steel">{v.brand}</p>
              <h1 id="vehicle-title" className="display mt-1 text-[clamp(2.4rem,5vw,3.8rem)]">
                {v.model}
              </h1>
              <p className="mt-2 text-lg text-steel">{v.version}</p>
              <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-6">
                <div>
                  <p className="text-[13px] text-steel">Prix affiché</p>
                  <p className="num text-[clamp(1.9rem,3.4vw,2.5rem)] leading-tight font-bold [font-stretch:110%]">{formatPrice(v.price)}</p>
                </div>
                <p className="num text-[13px] text-steel">Réf. {v.reference}</p>
              </div>

              <dl className="mt-6 grid grid-cols-3 border-t border-l border-line text-[13.5px]">
                {keySpecs.map((s) => (
                  <div key={s.k} className="border-r border-b border-line px-3 py-3">
                    <dt className="text-steel">{s.k}</dt>
                    <dd className="num mt-0.5 font-semibold">{s.v}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-5 inline-flex items-center gap-1.5 text-sm text-steel">
                <MapPin size={15} aria-hidden /> Véhicule visible à {v.location}, sur rendez-vous
              </p>

              <div className="mt-6">
                <VehicleActions vehicle={v} options={options} />
              </div>

              {reassurance.length > 0 && (
                <ul className="mt-6 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
                  {reassurance.map((r) => (
                    <li key={r.title} className="flex gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-graphite text-copper">
                        <r.icon size={17} strokeWidth={1.8} aria-hidden />
                      </span>
                      <span className="text-[13.5px] leading-snug">
                        <a href={r.href} className="font-semibold hover:text-copper-ink">
                          {r.title}
                        </a>
                        <span className="block text-steel">{r.text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <DemoNotice className="mt-6">
                Annonce fictive de démonstration : prix, kilométrage et équipements sont inventés ; ce véhicule n'est pas
                disponible à la vente. Les caractéristiques techniques indiquées proviennent des données constructeur.
              </DemoNotice>
            </div>
          </aside>
        </div>

        {/* Description et équipements */}
        <section className="container-site mt-20 grid gap-12 lg:mt-28 lg:grid-cols-12" aria-labelledby="desc-title">
          <div className="lg:col-span-5">
            <h2 id="desc-title" className="display-md text-[clamp(1.7rem,3vw,2.4rem)]">
              Description
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-graphite/85">{v.description}</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h2 className="display-md text-[clamp(1.7rem,3vw,2.4rem)]">Équipements</h2>
            <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
              {v.equipment.map((e) => (
                <li key={e} className="flex items-start gap-2.5 border-b border-line py-3 text-[15px]">
                  <Check size={17} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                  {e}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Caractéristiques techniques */}
        <section className="container-site mt-20 lg:mt-28" aria-labelledby="tech-title">
          <SectionHeading
            id="tech-title"
            title="Caractéristiques techniques"
            intro="Une donnée non confirmée est indiquée « Non renseigné » plutôt qu'estimée."
          />
          <dl className="mt-8 grid overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8 sm:grid-cols-2">
            {technical.map((t) => (
              <div key={t.k} className="-mb-px flex justify-between gap-6 border-b border-line px-5 py-3.5 text-[15px] sm:odd:border-r">
                <dt className="text-steel">{t.k}</dt>
                <dd className="num text-right font-semibold">{t.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Financement */}
        <section className="container-site mt-20 lg:mt-28" aria-labelledby="finance-title">
          <SectionHeading
            id="finance-title"
            title="Simulation de financement"
            intro="Ajustez l'apport, la durée et le taux pour estimer une mensualité. Le résultat est indicatif."
          />
          <div className="mt-8">
            <FinancingSimulator price={v.price} />
          </div>
        </section>

        {/* Similaires */}
        {similar.length > 0 && (
          <section className="container-site mt-20 lg:mt-28" aria-labelledby="similar-title">
            <SectionHeading id="similar-title" title="Véhicules similaires" intro="Même catégorie ou gamme de prix proche." />
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {similar.map((s) => (
                <li key={s.id}>
                  <VehicleCard vehicle={s} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(vehicleJsonLd(v)) }} />
    </>
  );
}
