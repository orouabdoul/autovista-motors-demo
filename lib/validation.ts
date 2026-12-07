/**
 * Validation partagée entre le navigateur (retour immédiat) et les
 * Route Handlers (contrôle serveur). Aucune dépendance externe.
 */

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Accepte les formats internationaux courants : +229 01 23 45 67 89, 0123456789…
const PHONE_RE = /^\+?[0-9][0-9\s.\-()]{6,19}$/;

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export interface ContactPayload {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

export const CONTACT_SUBJECTS = [
  "Achat d'un véhicule",
  "Vente ou reprise de mon véhicule",
  "Importation",
  "Recherche sur demande",
  "Démarches administratives",
  "Autre demande",
] as const;

export function validateContact(input: Record<string, unknown>): {
  data: ContactPayload;
  errors: FieldErrors<keyof ContactPayload>;
} {
  const data: ContactPayload = {
    name: clean(input.name, 120),
    phone: clean(input.phone, 30),
    email: clean(input.email, 160),
    subject: clean(input.subject, 120),
    message: clean(input.message, 2000),
  };
  const errors: FieldErrors<keyof ContactPayload> = {};
  if (data.name.length < 2) errors.name = "Indiquez votre nom complet.";
  if (!PHONE_RE.test(data.phone)) errors.phone = "Indiquez un numéro de téléphone valide, par exemple +229 01 23 45 67 89.";
  if (data.email && !EMAIL_RE.test(data.email)) errors.email = "Cette adresse e-mail n'est pas valide.";
  if (!data.subject) errors.subject = "Choisissez l'objet de votre demande.";
  if (data.message.length < 10) errors.message = "Décrivez votre demande en quelques mots (10 caractères minimum).";
  return { data, errors };
}

export interface TestDrivePayload {
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  date: string;
  message: string;
}

/** Date locale du jour au format AAAA-MM-JJ */
export function todayISO(now = new Date()): string {
  const tz = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - tz).toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function validateTestDrive(
  input: Record<string, unknown>,
  vehicleSlugs: string[],
  today = todayISO(),
): { data: TestDrivePayload; errors: FieldErrors<keyof TestDrivePayload> } {
  const data: TestDrivePayload = {
    name: clean(input.name, 120),
    phone: clean(input.phone, 30),
    email: clean(input.email, 160),
    vehicle: clean(input.vehicle, 120),
    date: clean(input.date, 10),
    message: clean(input.message, 2000),
  };
  const errors: FieldErrors<keyof TestDrivePayload> = {};
  if (data.name.length < 2) errors.name = "Indiquez votre nom complet.";
  if (!PHONE_RE.test(data.phone)) errors.phone = "Indiquez un numéro de téléphone valide, par exemple +229 01 23 45 67 89.";
  if (!EMAIL_RE.test(data.email)) errors.email = "Indiquez une adresse e-mail valide pour recevoir la confirmation.";
  if (!vehicleSlugs.includes(data.vehicle)) errors.vehicle = "Choisissez le véhicule à essayer.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    errors.date = "Choisissez une date.";
  } else if (data.date <= today) {
    errors.date = "Choisissez une date à partir de demain.";
  } else if (data.date > addDaysISO(today, 90)) {
    errors.date = "Les essais se réservent au maximum 90 jours à l'avance.";
  } else if (new Date(`${data.date}T12:00:00`).getDay() === 0) {
    errors.date = "La concession est fermée le dimanche. Choisissez un autre jour.";
  }
  return { data, errors };
}

export function makeReference(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, "0");
  return `${prefix}-${stamp}${rand}`;
}
