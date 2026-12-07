import { NextResponse } from "next/server";
import { makeReference, validateContact } from "@/lib/validation";
import { siteConfig } from "@/lib/site-config";

/**
 * Réception du formulaire de contact.
 * Validation côté serveur, puis génération d'un numéro de suivi.
 *
 * Pour une mise en production : brancher ici l'envoi d'e-mail (Resend,
 * SMTP…) ou l'enregistrement dans le CRM du concessionnaire.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Requête invalide." }, { status: 400 });
  }

  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const reference = makeReference("CT");
  if (!siteConfig.demoMode) {
    // TODO production : transmettre `data` à l'équipe commerciale.
  }
  console.info(`[contact] ${reference} reçu (${data.subject})`);

  return NextResponse.json({ ok: true, reference });
}
