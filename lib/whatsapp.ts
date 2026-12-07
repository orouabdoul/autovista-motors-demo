import { siteConfig } from "@/lib/site-config";
import { formatMileage, formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";

/**
 * Construit un lien WhatsApp « click to chat ».
 * Si aucun numéro n'est configuré, le lien ouvre WhatsApp avec le message
 * prérempli et laisse l'utilisateur choisir le destinataire.
 */
export function whatsappLink(message: string): string {
  const number = siteConfig.contact.whatsappNumber.replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function vehicleWhatsappMessage(v: Vehicle, pageUrl?: string): string {
  const lines = [
    `Bonjour ${siteConfig.name},`,
    "",
    `Je suis intéressé(e) par le véhicule suivant :`,
    `• ${v.brand} ${v.model} ${v.version} (${v.year})`,
    `• Référence : ${v.reference}`,
    `• Prix affiché : ${formatPrice(v.price)}`,
    `• ${v.condition === "neuf" ? "Neuf" : `Occasion, ${formatMileage(v.mileage)}`}`,
    "",
    "Pouvez-vous me confirmer sa disponibilité et les modalités de visite ?",
  ];
  if (pageUrl) lines.push("", pageUrl);
  return lines.join("\n");
}

export function genericWhatsappMessage(): string {
  return `Bonjour ${siteConfig.name}, je souhaite obtenir des informations sur vos véhicules.`;
}

export function testDriveWhatsappMessage(input: {
  name: string;
  vehicleLabel: string;
  date: string;
  reference: string;
}): string {
  return [
    `Bonjour ${siteConfig.name},`,
    "",
    `Je viens d'envoyer une demande d'essai (dossier ${input.reference}).`,
    `• Véhicule : ${input.vehicleLabel}`,
    `• Date souhaitée : ${input.date}`,
    `• Nom : ${input.name}`,
  ].join("\n");
}
