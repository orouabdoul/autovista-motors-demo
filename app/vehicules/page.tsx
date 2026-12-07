import { Suspense } from "react";
import type { Metadata } from "next";
import { Catalogue, CatalogueSkeleton } from "@/components/catalogue/catalogue";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getAllVehicles } from "@/lib/vehicles";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Nos véhicules neufs et d'occasion",
  description: `Catalogue ${siteConfig.name} : SUV, berlines, citadines, pick-up et coupés, neufs et d'occasion. Filtres par marque, prix, année, kilométrage et carburant. Prix en FCFA.`,
  alternates: { canonical: "/vehicules" },
  openGraph: { url: "/vehicules" },
};

export default function VehiclesPage() {
  const vehicles = getAllVehicles();
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Catalogue ${siteConfig.name}`,
    numberOfItems: vehicles.length,
    itemListElement: vehicles.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteConfig.url}/vehicules/${v.slug}`,
      name: `${v.brand} ${v.model} ${v.version}`,
    })),
  };

  return (
    <>
      <section className="grain bg-graphite pt-28 pb-10 text-ivory md:pt-32 md:pb-14">
        <div className="container-site flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Breadcrumbs tone="light" items={[{ label: "Accueil", href: "/" }, { label: "Nos véhicules" }]} />
            <h1 className="display mt-5 text-[clamp(2.4rem,6vw,4.4rem)]">Nos véhicules</h1>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-mist md:text-right">
            Neufs et d'occasion, tous les prix sont affichés en FCFA. Combinez les filtres librement : la sélection se
            met à jour instantanément.
          </p>
        </div>
      </section>
      <div className="bg-ivory pt-6 lg:pt-10">
        <Suspense fallback={<CatalogueSkeleton />}>
          <Catalogue vehicles={vehicles} />
        </Suspense>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
    </>
  );
}
