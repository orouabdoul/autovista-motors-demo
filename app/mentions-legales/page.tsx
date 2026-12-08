import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Mentions légales et crédits",
  description: `Mentions légales, données de démonstration et crédits photographiques du site ${siteConfig.name}.`,
  alternates: { canonical: "/mentions-legales" },
};

export default function LegalPage() {
  return (
    <>
      <PageHeader title="Mentions et crédits" crumbs={[{ label: "Accueil", href: "/" }, { label: "Mentions et crédits" }]} />
      <section className="bg-ivory py-16 md:py-24">
        <div className="container-site max-w-3xl space-y-12 text-[16px] leading-relaxed text-graphite/85">
          {siteConfig.demoMode && (
            <div>
              <h2 className="text-2xl font-semibold text-graphite [font-stretch:115%]">Site de démonstration</h2>
              <p className="mt-4">
                Ce site présente le savoir-faire d'une agence digitale pour les concessionnaires automobiles. Les véhicules,
                prix, kilométrages, couleurs, localisations, équipements, membres de l'équipe et coordonnées affichés sont
                fictifs. Aucune annonce ne correspond à un véhicule disponible à la vente.
              </p>
              {siteConfig.preparedFor && (
                <p className="mt-3">
                  Cette maquette a été préparée pour {siteConfig.preparedFor} par {siteConfig.credit.name} afin de lui
                  présenter un projet de site. Ce n'est pas le site officiel de {siteConfig.preparedFor}. Seules ses
                  coordonnées, reprises des annuaires publics, sont réelles.
                </p>
              )}
              <p className="mt-3">
                Les caractéristiques techniques renseignées (cylindrée, puissance, dimensions) reprennent les données
                publiées par les constructeurs pour la motorisation indiquée. Lorsqu'une donnée n'est pas confirmée, elle
                est affichée « Non renseigné ».
              </p>
              <p className="mt-3">
                Les formulaires sont validés par le serveur du site mais aucun message n'est transmis à une équipe réelle. La
                simulation de financement est indicative et ne constitue pas une offre de crédit.
              </p>
            </div>
          )}
          <div>
            <h2 className="text-2xl font-semibold text-graphite [font-stretch:115%]">Données personnelles</h2>
            <p className="mt-4">
              Les favoris et la sélection du comparateur sont enregistrés uniquement dans votre navigateur (stockage local)
              et ne sont pas transmis. Les informations saisies dans les formulaires servent exclusivement à répondre à votre
              demande.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-graphite [font-stretch:115%]">Crédits</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>Photographies : Unsplash (licence Unsplash). Les photos de véhicules sont des illustrations non contractuelles.</li>
              <li>Typographie : Archivo, Omnibus-Type (SIL Open Font License).</li>
              <li>Pictogrammes : Lucide (licence ISC).</li>
              <li>Carte de localisation : Google Maps. La carte intégrée est chargée depuis les serveurs de Google, qui peuvent déposer leurs propres cookies.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-graphite [font-stretch:115%]">Éditeur</h2>
            <p className="mt-4">
              {siteConfig.name}, {siteConfig.contact.addressLine}, {siteConfig.contact.city}, {siteConfig.contact.country}.
              Contact : {siteConfig.contact.email || siteConfig.contact.phoneDisplay}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
