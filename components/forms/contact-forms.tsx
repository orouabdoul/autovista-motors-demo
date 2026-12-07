"use client";

import { useSearchParams } from "next/navigation";
import { ContactForm } from "@/components/forms/contact-form";
import { TestDriveForm, type VehicleOption } from "@/components/forms/test-drive-form";
import { CONTACT_SUBJECTS } from "@/lib/validation";

const SUBJECT_BY_PARAM: Record<string, (typeof CONTACT_SUBJECTS)[number]> = {
  achat: "Achat d'un véhicule",
  reprise: "Vente ou reprise de mon véhicule",
  vente: "Vente ou reprise de mon véhicule",
  importation: "Importation",
  recherche: "Recherche sur demande",
  administratif: "Démarches administratives",
  conseil: "Achat d'un véhicule",
};

/** Lit les paramètres d'URL (?objet=…, ?vehicule=…) pour préremplir les formulaires */
export function ContactForms({ vehicles, which }: { vehicles: VehicleOption[]; which: "contact" | "essai" }) {
  const params = useSearchParams();
  if (which === "essai") {
    const v = params.get("vehicule") ?? "";
    return <TestDriveForm vehicles={vehicles} defaultVehicle={vehicles.some((x) => x.slug === v) ? v : ""} />;
  }
  const objet = params.get("objet") ?? "";
  const subject = SUBJECT_BY_PARAM[objet] ?? "";
  const message = objet === "conseil" ? "Je souhaite être conseillé(e) pour choisir mon prochain véhicule." : "";
  return <ContactForm defaultSubject={subject} defaultMessage={message} />;
}
