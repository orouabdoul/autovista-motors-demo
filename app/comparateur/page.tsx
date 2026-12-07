import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Comparator } from "@/components/compare/comparator";
import { DemoNotice } from "@/components/ui/demo-notice";
import { getAllVehicles } from "@/lib/vehicles";

export const metadata: Metadata = {
  title: "Comparateur de véhicules",
  description: "Comparez jusqu'à trois véhicules : prix, année, kilométrage, carburant, transmission, puissance et équipements.",
  alternates: { canonical: "/comparateur" },
};

export default function ComparePage() {
  return (
    <>
      <PageHeader
        title="Comparateur"
        intro="Jusqu'à trois véhicules côte à côte. Les différences sont signalées, les meilleures valeurs mises en avant."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Comparateur" }]}
      />
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-site">
          <Comparator vehicles={getAllVehicles()} />
          <DemoNotice className="mt-10" />
        </div>
      </section>
    </>
  );
}
