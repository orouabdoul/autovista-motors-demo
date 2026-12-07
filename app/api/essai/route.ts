import { NextResponse } from "next/server";
import { makeReference, validateTestDrive } from "@/lib/validation";
import { getAllVehicles } from "@/lib/vehicles";
import { siteConfig } from "@/lib/site-config";

/**
 * Réception des demandes d'essai.
 * Le véhicule doit exister au catalogue et la date respecter les règles
 * d'ouverture (à partir de demain, pas le dimanche, 90 jours maximum).
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Requête invalide." }, { status: 400 });
  }

  const slugs = getAllVehicles().map((v) => v.slug);
  const { data, errors } = validateTestDrive(body, slugs);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 400 });
  }

  const reference = makeReference("ES");
  if (!siteConfig.demoMode) {
    // TODO production : créer le rendez-vous dans l'agenda ou le CRM.
  }
  console.info(`[essai] ${reference} : ${data.vehicle} le ${data.date}`);

  return NextResponse.json({ ok: true, reference });
}
