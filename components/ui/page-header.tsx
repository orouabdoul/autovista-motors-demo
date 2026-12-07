import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";

/** En-tête des pages intérieures : bande graphite sous la navigation */
export function PageHeader({
  title,
  intro,
  crumbs,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  crumbs: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="grain bg-graphite pt-28 pb-12 text-ivory md:pt-36 md:pb-16">
      <div className="container-site">
        <Breadcrumbs items={crumbs} tone="light" />
        <h1 className="display mt-6 max-w-4xl text-[clamp(2.3rem,6vw,4.6rem)]">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-base leading-relaxed text-mist md:text-lg">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
