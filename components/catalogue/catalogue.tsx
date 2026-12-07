"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownUp, Loader2, Search, SlidersHorizontal, X, SearchX, RotateCcw } from "lucide-react";
import type { SortKey, Vehicle, VehicleFilters } from "@/lib/types";
import {
  BODY_TYPES,
  EMPTY_FILTERS,
  SORT_OPTIONS,
  countActiveFilters,
  filterVehicles,
  filtersFromParams,
  filtersToParams,
  sortFromParams,
  sortVehicles,
} from "@/lib/vehicles";
import { formatMileage, formatNumber } from "@/lib/format";
import { FilterPanel } from "@/components/catalogue/filter-panel";
import { VehicleCard, VehicleCardSkeleton } from "@/components/vehicles/vehicle-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";

const PAGE_SIZE = 9;

function chipLabel(key: keyof VehicleFilters, f: VehicleFilters): string {
  switch (key) {
    case "condition":
      return f.condition === "neuf" ? "Neuf" : "Occasion";
    case "priceMin":
      return `Dès ${formatNumber((f.priceMin ?? 0) / 1_000_000)} M FCFA`;
    case "priceMax":
      return `Jusqu'à ${formatNumber((f.priceMax ?? 0) / 1_000_000)} M FCFA`;
    case "yearMin":
      return `${f.yearMin} et plus`;
    case "mileageMax":
      return f.mileageMax === 0 ? "0 km" : `≤ ${formatMileage(f.mileageMax ?? 0)}`;
    case "body":
      return BODY_TYPES.find((b) => b.value === f.body)?.plural ?? f.body;
    case "q":
      return `« ${f.q} »`;
    default:
      return String(f[key]);
  }
}

export function Catalogue({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  // L'URL est la source de vérité : les filtres sont partageables et
  // le bouton « retour » du navigateur restaure la recherche.
  const filters = useMemo(() => filtersFromParams(new URLSearchParams(searchParams.toString())), [searchParams]);
  const sort = useMemo(() => sortFromParams(new URLSearchParams(searchParams.toString())), [searchParams]);

  const [query, setQuery] = useState(filters.q);
  const [lastQ, setLastQ] = useState(filters.q);
  if (filters.q !== lastQ) {
    setLastQ(filters.q);
    setQuery(filters.q);
  }

  const [visible, setVisible] = useState(PAGE_SIZE);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterKey, setFilterKey] = useState(searchParams.toString());
  if (filterKey !== searchParams.toString()) {
    setFilterKey(searchParams.toString());
    setVisible(PAGE_SIZE);
  }

  const results = useMemo(() => sortVehicles(filterVehicles(vehicles, filters), sort), [vehicles, filters, sort]);
  const activeCount = countActiveFilters(filters);

  function commit(next: VehicleFilters, nextSort: SortKey = sort) {
    const qs = filtersToParams(next, nextSort).toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  const update = (patch: Partial<VehicleFilters>) => commit({ ...filters, ...patch });
  const reset = () => {
    setQuery("");
    commit(EMPTY_FILTERS, "recent");
  };

  // Recherche textuelle : mise à jour de l'URL après une courte pause de frappe
  const debounce = useRef<number | undefined>(undefined);
  function onQueryChange(value: string) {
    setQuery(value);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => update({ q: value.trim() }), 280);
  }
  useEffect(() => () => window.clearTimeout(debounce.current), []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const chips = (Object.keys(filters) as (keyof VehicleFilters)[]).filter((k) => {
    const v = filters[k];
    return v !== "" && v != null;
  });

  // Suggestions pour l'état vide : quel filtre retirer pour obtenir des résultats
  const suggestions = results.length
    ? []
    : chips
        .map((k) => {
          const relaxed = { ...filters, [k]: EMPTY_FILTERS[k] } as VehicleFilters;
          if (k === "brand") relaxed.model = "";
          return { key: k, count: filterVehicles(vehicles, relaxed).length };
        })
        .filter((s) => s.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

  const shown = results.slice(0, visible);

  return (
    <div className="container-site pb-24">
      {/* Barre de recherche et outils */}
      <div className="sticky top-[72px] z-30 -mx-5 border-b border-line bg-ivory/95 px-5 py-3 backdrop-blur md:-mx-8 md:px-8 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-steel" aria-hidden />
            <label htmlFor="catalogue-q" className="sr-only">
              Rechercher par marque, modèle, version ou référence
            </label>
            <input
              id="catalogue-q"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Marque, modèle, version, référence…"
              className="field h-12 pl-10"
              autoComplete="off"
              enterKeyHint="search"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md border border-graphite/20 bg-white px-4 text-sm font-semibold lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={17} aria-hidden />
              Filtres
              {activeCount > 0 && (
                <span className="num grid h-5 min-w-5 place-items-center rounded-full bg-copper px-1 text-[11px] font-bold text-graphite">
                  {activeCount}
                </span>
              )}
            </button>
            <div className="relative flex-1 lg:w-60 lg:flex-none">
              <ArrowDownUp size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-steel" aria-hidden />
              <label htmlFor="catalogue-sort" className="sr-only">
                Trier les résultats
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => commit(filters, e.target.value as SortKey)}
                className="field select-chevron h-12 pl-10 text-[14px]"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-[18rem_1fr] xl:grid-cols-[19rem_1fr]">
        {/* Filtres desktop */}
        <aside aria-label="Filtres" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-lg bg-white p-5 ring-1 ring-graphite/8 [scrollbar-width:thin]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Filtres</h2>
              {activeCount > 0 && (
                <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[13px] font-medium text-copper-ink hover:underline">
                  <RotateCcw size={13} aria-hidden /> Réinitialiser
                </button>
              )}
            </div>
            <FilterPanel idPrefix="d" all={vehicles} filters={filters} onChange={update} />
          </div>
        </aside>

        <section aria-labelledby="results-title" aria-busy={isPending}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-title" className="flex items-center gap-2 text-[15px]" aria-live="polite">
              <span className="num text-[22px] font-bold [font-stretch:112%]">{formatNumber(results.length)}</span>
              <span className="text-steel">
                véhicule{results.length > 1 ? "s" : ""} {activeCount || filters.q ? "correspondant à votre recherche" : "en ligne"}
              </span>
              {isPending && <Loader2 size={16} className="animate-spin text-steel" aria-label="Mise à jour" />}
            </h2>
            {(activeCount > 0 || filters.q) && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-graphite hover:text-copper-ink">
                <RotateCcw size={14} aria-hidden /> Réinitialiser la recherche
              </button>
            )}
          </div>

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filtres actifs">
              <AnimatePresence initial={false}>
                {chips.map((k) => (
                  <motion.li key={k} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (k === "q") setQuery("");
                        update({ [k]: EMPTY_FILTERS[k], ...(k === "brand" ? { model: "" } : {}) } as Partial<VehicleFilters>);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-graphite py-1.5 pr-2 pl-3 text-[13px] font-medium text-ivory transition-colors hover:bg-anthracite"
                      aria-label={`Retirer le filtre ${chipLabel(k, filters)}`}
                    >
                      {chipLabel(k, filters)}
                      <X size={14} aria-hidden />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          <div className={`mt-6 transition-opacity duration-200 ${isPending ? "opacity-60" : "opacity-100"}`}>
            {results.length === 0 ? (
              <div className="rounded-lg border border-dashed border-graphite/25 bg-white px-6 py-14 text-center">
                <SearchX size={36} strokeWidth={1.5} className="mx-auto text-copper" aria-hidden />
                <h3 className="mt-5 text-xl font-semibold [font-stretch:112%]">Aucun véhicule ne correspond à ces critères</h3>
                <p className="mx-auto mt-2 max-w-md text-[15px] text-steel">
                  Retirez un filtre pour élargir la recherche, ou décrivez le véhicule souhaité : nous le cherchons pour vous.
                </p>
                {suggestions.length > 0 && (
                  <ul className="mt-6 flex flex-wrap justify-center gap-2">
                    {suggestions.map((s) => (
                      <li key={s.key}>
                        <button
                          type="button"
                          onClick={() => update({ [s.key]: EMPTY_FILTERS[s.key] } as Partial<VehicleFilters>)}
                          className="rounded-full border border-graphite/20 px-3.5 py-1.5 text-[13px] font-medium hover:border-graphite"
                        >
                          Sans « {chipLabel(s.key, filters)} » : <span className="num">{s.count}</span> résultat{s.count > 1 ? "s" : ""}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button onClick={reset} variant="secondary" icon={<RotateCcw size={16} />}>
                    Réinitialiser les filtres
                  </Button>
                  <ButtonLink href="/contact?objet=recherche" variant="outline-dark">
                    Demander une recherche sur mesure
                  </ButtonLink>
                </div>
              </div>
            ) : (
              <>
                <ul className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
                  {shown.map((v, i) => (
                    <motion.li
                      key={v.id}
                      layout="position"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: i >= visible - PAGE_SIZE ? (i % PAGE_SIZE) * 0.03 : 0 }}
                    >
                      <VehicleCard vehicle={v} priority={i < 2} sizes="(min-width: 1536px) 24vw, (min-width: 640px) 40vw, 100vw" />
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-col items-center gap-3">
                  <p className="num text-[13px] text-steel">
                    {formatNumber(shown.length)} sur {formatNumber(results.length)} véhicules affichés
                  </p>
                  <div className="h-1 w-48 overflow-hidden rounded-full bg-line" aria-hidden>
                    <div className="h-full bg-copper transition-[width] duration-500" style={{ width: `${(shown.length / results.length) * 100}%` }} />
                  </div>
                  {shown.length < results.length && (
                    <Button variant="secondary" className="mt-2" onClick={() => setVisible((n) => n + PAGE_SIZE)}>
                      Afficher {Math.min(PAGE_SIZE, results.length - shown.length)} véhicules de plus
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
          <DemoNotice className="mt-10" />
        </section>
      </div>

      {/* Tiroir de filtres mobile */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <motion.button
              type="button"
              aria-label="Fermer les filtres"
              className="absolute inset-0 bg-graphite/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-2xl bg-ivory"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 id="drawer-title" className="text-lg font-semibold">
                  Filtres
                </h2>
                <div className="flex items-center gap-2">
                  {activeCount > 0 && (
                    <button type="button" onClick={reset} className="text-[13px] font-medium text-copper-ink">
                      Réinitialiser
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="grid h-10 w-10 place-items-center rounded-md hover:bg-graphite/6"
                    aria-label="Fermer"
                    autoFocus
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">
                <FilterPanel idPrefix="m" all={vehicles} filters={filters} onChange={update} />
              </div>
              <div className="border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <Button size="lg" className="w-full" onClick={() => setDrawerOpen(false)}>
                  {results.length === 0 ? "Aucun résultat" : `Afficher ${results.length} véhicule${results.length > 1 ? "s" : ""}`}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CatalogueSkeleton() {
  return (
    <div className="container-site pb-24" aria-busy="true" aria-label="Chargement du catalogue">
      <div className="skeleton h-12 w-full rounded-md" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[18rem_1fr]">
        <div className="skeleton hidden h-[36rem] rounded-lg lg:block" />
        <div>
          <div className="skeleton h-7 w-56 rounded" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <VehicleCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

