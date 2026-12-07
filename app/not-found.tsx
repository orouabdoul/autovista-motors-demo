import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="grain flex min-h-[80vh] items-center bg-graphite pt-28 pb-20 text-ivory">
      <div className="container-site">
        <p className="num text-[clamp(5rem,16vw,11rem)] leading-none font-bold text-anthracite-line [font-stretch:125%]">404</p>
        <h1 className="display-md mt-4 max-w-2xl text-[clamp(2rem,5vw,3.4rem)]">Cette page n'existe pas ou plus.</h1>
        <p className="mt-4 max-w-xl text-lg text-mist">
          Le véhicule que vous cherchez a peut-être été retiré du catalogue. Les autres modèles sont toujours en ligne.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/vehicules">Voir le catalogue</ButtonLink>
          <ButtonLink href="/" variant="outline-light">
            Retour à l'accueil
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
