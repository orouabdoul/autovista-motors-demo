import { siteConfig } from "@/lib/site-config";

const { contact } = siteConfig;
const coords = contact.mapQuery
  ? encodeURIComponent(contact.mapQuery)
  : `${contact.coordinates.lat},${contact.coordinates.lng}`;

export function fullAddress(): string {
  return `${contact.addressLine}, ${contact.city}, ${contact.country}`;
}

/** Carte intégrée Google Maps (aucune clé d'API requise) */
export function mapEmbedUrl(zoom = 16): string {
  return `https://maps.google.com/maps?q=${coords}&z=${zoom}&hl=fr&output=embed`;
}

/** Ouvre la concession dans Google Maps (fiche Google Business si renseignée) */
export function mapsUrl(): string {
  return contact.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${coords}`;
}

/** Itinéraire depuis la position du visiteur */
export function directionsUrl(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${coords}`;
}

export function wazeUrl(): string {
  return contact.mapQuery
    ? `https://waze.com/ul?q=${coords}&navigate=yes`
    : `https://waze.com/ul?ll=${coords}&navigate=yes`;
}

/* -------- Ouvert / fermé en temps réel, dans le fuseau de la concession -------- */

const DAY_NAMES = ["", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":");
  return `${Number(h)} h ${m}`;
}

function nowInDealerZone(date: Date): { isoDay: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: siteConfig.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const isoDay = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday")) + 1;
  return { isoDay, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

function slotFor(isoDay: number) {
  return siteConfig.openingHours.find((s) => (s.days as readonly number[]).includes(isoDay));
}

export interface OpenStatus {
  open: boolean;
  label: string;
}

export function getOpenStatus(date = new Date()): OpenStatus {
  const { isoDay, minutes } = nowInDealerZone(date);
  const today = slotFor(isoDay);

  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, label: `Ouvert, ferme à ${formatTime(today.close)}` };
  }
  if (today && minutes < toMinutes(today.open)) {
    return { open: false, label: `Fermé, ouvre à ${formatTime(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const day = ((isoDay - 1 + i) % 7) + 1;
    const slot = slotFor(day);
    if (slot) {
      const when = i === 1 ? "demain" : DAY_NAMES[day];
      return { open: false, label: `Fermé, ouvre ${when} à ${formatTime(slot.open)}` };
    }
  }
  return { open: false, label: "Fermé" };
}
