import { NextResponse, type NextRequest } from "next/server";
import { getAllVehicles } from "@/lib/vehicles";

/**
 * Avec Cache Components, une page diffusée en streaming commence par un
 * statut 200 même si elle appelle notFound(). Pour renvoyer un vrai 404
 * aux moteurs de recherche, on vérifie le slug avant le rendu.
 */
const slugs = new Set(getAllVehicles().map((v) => v.slug));

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (slug && !slugs.has(decodeURIComponent(slug))) {
    // Réécriture vers une adresse sans route : Next.js sert la page 404 avec le bon statut.
    return NextResponse.rewrite(new URL("/_vehicule-introuvable", request.url));
  }
}

export const config = {
  matcher: "/vehicules/:slug",
};
