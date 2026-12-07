import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { FavoritesList } from "@/components/vehicles/favorites-list";
import { getAllVehicles } from "@/lib/vehicles";

export const metadata: Metadata = {
  title: "Mes favoris",
  description: "Les véhicules que vous avez enregistrés, conservés dans ce navigateur.",
  alternates: { canonical: "/favoris" },
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <>
      <PageHeader
        title="Mes favoris"
        intro="Vos véhicules enregistrés sont conservés dans ce navigateur, sans création de compte."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Mes favoris" }]}
      />
      <section className="bg-ivory py-12 md:py-16">
        <div className="container-site">
          <FavoritesList vehicles={getAllVehicles()} />
        </div>
      </section>
    </>
  );
}
