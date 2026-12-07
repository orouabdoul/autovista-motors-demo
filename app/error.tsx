"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="grain flex min-h-[80vh] items-center bg-graphite pt-28 pb-20 text-ivory">
      <div className="container-site max-w-2xl">
        <AlertTriangle size={36} strokeWidth={1.5} className="text-copper" aria-hidden />
        <h1 className="display-md mt-6 text-[clamp(2rem,5vw,3.4rem)]">Cette page n'a pas pu s'afficher.</h1>
        <p className="mt-4 text-lg text-mist">
          Une erreur technique a interrompu le chargement. Réessayez ; si le problème persiste, revenez au catalogue ou
          contactez la concession.
        </p>
        {error.digest && <p className="num mt-3 text-[13px] text-mist">Code de l'erreur : {error.digest}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset} icon={<RotateCcw size={17} />}>
            Réessayer
          </Button>
          <ButtonLink href="/vehicules" variant="outline-light">
            Retour au catalogue
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
