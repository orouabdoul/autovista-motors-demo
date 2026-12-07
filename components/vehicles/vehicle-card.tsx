import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Vehicle } from "@/lib/types";
import { formatMileage, formatPrice } from "@/lib/format";
import { FavoriteButton } from "@/components/vehicles/favorite-button";
import { CompareToggle } from "@/components/vehicles/compare-toggle";
import { DemoCaption } from "@/components/ui/demo-notice";

export function ConditionBadge({ condition }: { condition: Vehicle["condition"] }) {
  return condition === "neuf" ? (
    <span className="inline-flex items-center rounded-full bg-copper px-2.5 py-1 text-[11.5px] font-bold text-graphite">Neuf</span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-ivory px-2.5 py-1 text-[11.5px] font-bold text-graphite">Occasion</span>
  );
}

/**
 * Carte véhicule « fiche vitrine » : la photo, puis une grille de
 * caractéristiques séparées par des filets, comme une étiquette de vitrine.
 */
export function VehicleCard({
  vehicle: v,
  priority = false,
  sizes = "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw",
}: {
  vehicle: Vehicle;
  priority?: boolean;
  sizes?: string;
}) {
  const label = `${v.brand} ${v.model}`;
  const href = `/vehicules/${v.slug}`;
  const specs = [
    { k: "Année", v: String(v.year) },
    { k: "Kilométrage", v: formatMileage(v.mileage) },
    { k: "Carburant", v: v.fuel },
    { k: "Boîte", v: v.transmission },
  ];

  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8 transition-shadow duration-300 hover:shadow-[0_24px_48px_-24px_rgb(17_19_21/0.45)]">
      <div className="relative aspect-[3/2] overflow-hidden bg-anthracite">
        <Image
          src={v.images[0].src}
          alt={v.images[0].alt}
          fill
          sizes={sizes}
          preload={priority}
          quality={70}
          className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-drive)] group-hover/card:scale-[1.045]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-graphite/45 to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <ConditionBadge condition={v.condition} />
        </div>
        <div className="absolute top-3 right-3 z-10">
          <FavoriteButton id={v.id} label={label} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] font-medium text-steel">{v.brand}</p>
        <h3 className="mt-0.5 text-[21px] leading-tight font-semibold [font-stretch:112%]">
          <Link href={href} className="outline-none after:absolute after:inset-0 after:z-0 focus-visible:underline">
            {v.model}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-steel">{v.version}</p>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <p className="num text-[22px] font-bold tracking-tight [font-stretch:108%]">{formatPrice(v.price)}</p>
          <DemoCaption />
        </div>

        <dl className="mt-4 grid grid-cols-2 border-t border-line text-[13px]">
          {specs.map((s, i) => (
            <div
              key={s.k}
              className={`py-2.5 ${i % 2 === 0 ? "border-r border-line pr-3" : "pl-3"} ${i < 2 ? "border-b border-line" : ""}`}
            >
              <dt className="text-steel">{s.k}</dt>
              <dd className="num mt-0.5 font-semibold text-graphite">{s.v}</dd>
            </div>
          ))}
        </dl>

        <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="inline-flex items-center gap-1 text-[13px] text-steel">
            <MapPin size={14} aria-hidden /> {v.location}
          </span>
          <div className="flex items-center gap-1">
            <CompareToggle id={v.id} label={label} />
            <Link
              href={href}
              className="inline-flex h-9 items-center rounded-md bg-graphite px-3.5 text-[13px] font-semibold text-ivory transition-colors hover:bg-copper hover:text-graphite"
            >
              Voir le véhicule
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function VehicleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8" aria-hidden>
      <div className="skeleton aspect-[3/2]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-6 w-40 rounded" />
        <div className="skeleton h-3 w-32 rounded" />
        <div className="skeleton mt-4 h-7 w-44 rounded" />
        <div className="skeleton mt-4 h-24 w-full rounded" />
      </div>
    </div>
  );
}
