"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, GitCompareArrows, Minus, Plus, Trash2, X } from "lucide-react";
import { useGarage } from "@/components/providers/garage-provider";
import { ButtonLink } from "@/components/ui/button";
import { formatDimensions, formatMileage, formatNumber, formatPrice } from "@/lib/format";
import { COMPARE_LIMIT } from "@/lib/storage";
import type { Vehicle } from "@/lib/types";

type Best = "min" | "max";

interface Row {
  label: string;
  value: (v: Vehicle) => string | null;
  numeric?: (v: Vehicle) => number | null;
  best?: Best;
}

const ROWS: Row[] = [
  { label: "Prix", value: (v) => formatPrice(v.price), numeric: (v) => v.price, best: "min" },
  { label: "Année", value: (v) => String(v.year), numeric: (v) => v.year, best: "max" },
  { label: "Kilométrage", value: (v) => formatMileage(v.mileage), numeric: (v) => v.mileage, best: "min" },
  { label: "État", value: (v) => (v.condition === "neuf" ? "Neuf" : "Occasion") },
  { label: "Carrosserie", value: (v) => v.body },
  { label: "Carburant", value: (v) => v.fuel },
  { label: "Transmission", value: (v) => v.transmission },
  { label: "Puissance", value: (v) => v.power ?? null },
  { label: "Cylindrée", value: (v) => (v.engineCc ? `${formatNumber(v.engineCc)} cm³` : null) },
  { label: "Consommation mixte", value: (v) => v.consumption ?? null },
  { label: "Dimensions (L × l × h)", value: (v) => formatDimensions(v.dimensions) },
  { label: "Places", value: (v) => String(v.seats), numeric: (v) => v.seats, best: "max" },
  { label: "Couleur", value: (v) => v.color },
  { label: "Localisation", value: (v) => v.location },
];

function VehiclePicker({
  vehicles,
  exclude,
  onPick,
  label,
  id,
}: {
  vehicles: Vehicle[];
  exclude: string[];
  onPick: (id: string) => void;
  label: string;
  id: string;
}) {
  const options = vehicles.filter((v) => !exclude.includes(v.id));
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value=""
        onChange={(e) => e.target.value && onPick(e.target.value)}
        className="field select-chevron h-10 py-0 text-[13.5px]"
      >
        <option value="">{label}</option>
        {options.map((v) => (
          <option key={v.id} value={v.id}>
            {v.brand} {v.model} {v.version} ({v.year})
          </option>
        ))}
      </select>
    </>
  );
}

export function Comparator({ vehicles }: { vehicles: Vehicle[] }) {
  const { compare, ready, addToCompare, removeFromCompare, replaceCompare, clearCompare } = useGarage();
  const [onlyDiff, setOnlyDiff] = useState(false);

  const selected = useMemo(
    () => compare.map((id) => vehicles.find((v) => v.id === id)).filter((v): v is Vehicle => Boolean(v)),
    [compare, vehicles],
  );
  const slots = Array.from({ length: COMPARE_LIMIT }, (_, i) => selected[i] ?? null);

  const equipmentUnion = useMemo(() => Array.from(new Set(selected.flatMap((v) => v.equipment))).sort((a, b) => a.localeCompare(b, "fr")), [selected]);

  if (!ready) {
    return (
      <div className="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Chargement du comparateur">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-72 rounded-lg" />
        ))}
      </div>
    );
  }

  if (selected.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-graphite/25 bg-white px-6 py-16 text-center">
        <GitCompareArrows size={38} strokeWidth={1.5} className="mx-auto text-copper" aria-hidden />
        <h2 className="mt-5 text-2xl font-semibold [font-stretch:112%]">Aucun véhicule à comparer</h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-steel">
          Ajoutez jusqu'à trois véhicules avec le bouton « Comparer » du catalogue, ou choisissez-les directement ici.
        </p>
        <div className="mx-auto mt-8 flex max-w-md flex-col gap-3">
          <VehiclePicker id="cmp-empty" vehicles={vehicles} exclude={[]} onPick={addToCompare} label="Choisir un premier véhicule" />
          <ButtonLink href="/vehicules" variant="secondary">
            Parcourir le catalogue
          </ButtonLink>
        </div>
      </div>
    );
  }

  const evaluate = (row: Row) => {
    const values = selected.map((v) => row.value(v));
    const known = values.filter((x): x is string => x !== null);
    const differs = selected.length > 1 && new Set(values.map((x) => x ?? "∅")).size > 1;
    let bestIds: string[] = [];
    if (row.best && row.numeric && selected.length > 1 && differs) {
      const nums = selected.map((v) => row.numeric!(v));
      const valid = nums.filter((n): n is number => n !== null);
      if (valid.length > 1) {
        const target = row.best === "min" ? Math.min(...valid) : Math.max(...valid);
        bestIds = selected.filter((_, i) => nums[i] === target).map((v) => v.id);
        if (bestIds.length === selected.length) bestIds = [];
      }
    }
    return { values, differs, bestIds, allUnknown: known.length === 0 };
  };

  const rows = ROWS.map((r) => ({ row: r, ...evaluate(r) })).filter((r) => !r.allUnknown || !onlyDiff).filter((r) => !onlyDiff || r.differs);
  const equipRows = equipmentUnion
    .map((e) => ({ name: e, has: selected.map((v) => v.equipment.includes(e)) }))
    .filter((e) => !onlyDiff || new Set(e.has).size > 1);

  const gridCols = "grid-cols-[9.5rem_repeat(3,minmax(13rem,1fr))] md:grid-cols-[12rem_repeat(3,minmax(0,1fr))]";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="num text-[15px]">
          <strong className="text-[20px] [font-stretch:112%]">{selected.length}</strong>
          <span className="text-steel"> / {COMPARE_LIMIT} véhicules comparés</span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            <span className="relative inline-flex">
              <input type="checkbox" className="peer sr-only" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
              <span className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-graphite peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-copper" />
              <span className="absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
            </span>
            Afficher uniquement les différences
          </label>
          <button type="button" onClick={clearCompare} className="inline-flex items-center gap-1.5 text-sm font-medium text-steel hover:text-red-700">
            <Trash2 size={15} aria-hidden /> Tout retirer
          </button>
        </div>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
        <div className="min-w-[48rem] md:min-w-0" role="table" aria-label="Comparaison des véhicules">
          {/* En-têtes de colonnes */}
          <div role="row" className={`grid ${gridCols} gap-3`}>
            <div role="columnheader" className="sticky left-0 z-10 bg-ivory" aria-label="Critère" />
            {slots.map((v, i) => (
              <div role="columnheader" key={v?.id ?? `empty-${i}`} className="min-w-0">
                <AnimatePresence mode="popLayout">
                  {v ? (
                    <motion.div
                      key={v.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8"
                    >
                      <div className="relative aspect-[3/2]">
                        <Image src={v.images[0].src} alt={v.images[0].alt} fill sizes="(min-width: 768px) 25vw, 13rem" quality={70} className="object-cover" />
                        <button
                          type="button"
                          onClick={() => removeFromCompare(v.id)}
                          className="absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-graphite/70 text-ivory backdrop-blur hover:bg-graphite"
                          aria-label={`Retirer ${v.brand} ${v.model} du comparateur`}
                        >
                          <X size={17} />
                        </button>
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <p className="text-[12.5px] text-steel">{v.brand}</p>
                        <Link href={`/vehicules/${v.slug}`} className="text-[17px] leading-tight font-semibold [font-stretch:112%] hover:text-copper-ink">
                          {v.model}
                        </Link>
                        <p className="mt-0.5 line-clamp-1 text-[13px] text-steel">{v.version}</p>
                        <div className="mt-auto pt-3">
                          <VehiclePicker
                            id={`cmp-replace-${i}`}
                            vehicles={vehicles}
                            exclude={compare}
                            onPick={(nid) => replaceCompare(v.id, nid)}
                            label="Remplacer par…"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`empty-${i}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex h-full min-h-56 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-graphite/25 p-4 text-center"
                    >
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-ivory-deep text-steel">
                        <Plus size={20} aria-hidden />
                      </span>
                      <p className="text-[13.5px] text-steel">Emplacement libre</p>
                      <div className="w-full">
                        <VehiclePicker id={`cmp-add-${i}`} vehicles={vehicles} exclude={compare} onPick={addToCompare} label="Ajouter un véhicule" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          {/* Lignes de comparaison */}
          <div className="mt-6 overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8">
            {rows.length === 0 && (
              <p className="px-5 py-6 text-[15px] text-steel">Ces véhicules ont les mêmes valeurs sur tous les critères renseignés.</p>
            )}
            {rows.map(({ row, values, differs, bestIds }) => (
              <div role="row" key={row.label} className={`grid ${gridCols} gap-3 border-b border-line last:border-b-0 ${differs ? "bg-copper/[0.04]" : ""}`}>
                <div role="rowheader" className={`sticky left-0 z-10 flex items-center gap-2 py-3.5 pr-2 pl-4 text-[13.5px] font-semibold ${differs ? "bg-[#fbf6f1]" : "bg-white"}`}>
                  {differs && <span className="h-4 w-1 rounded-full bg-copper" aria-hidden />}
                  <span>
                    {row.label}
                    {differs && <span className="sr-only"> (valeurs différentes)</span>}
                  </span>
                </div>
                {slots.map((v, i) => (
                  <div role="cell" key={v?.id ?? `e-${i}`} className="num flex flex-wrap items-center gap-2 py-3.5 pr-3 text-[14.5px]">
                    {v ? (
                      values[selected.indexOf(v)] === null ? (
                        <span className="text-steel">Non renseigné</span>
                      ) : (
                        <>
                          <span className={bestIds.includes(v.id) ? "font-bold" : ""}>{values[selected.indexOf(v)]}</span>
                          {bestIds.includes(v.id) && (
                            <span className="rounded-full bg-copper px-2 py-0.5 text-[11px] font-bold text-graphite">
                              {row.label === "Prix" ? "Moins cher" : row.label === "Kilométrage" ? "Moins de km" : row.label === "Année" ? "Plus récent" : "Avantage"}
                            </span>
                          )}
                        </>
                      )
                    ) : (
                      <span className="text-line" aria-label="Emplacement libre">
                        —
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Équipements */}
          <h2 className="mt-12 mb-4 text-xl font-semibold [font-stretch:112%]">Équipements</h2>
          <div className="overflow-hidden rounded-lg bg-white ring-1 ring-graphite/8">
            {equipRows.length === 0 && <p className="px-5 py-6 text-[15px] text-steel">Les équipements listés sont identiques.</p>}
            {equipRows.map((e) => {
              const differs = selected.length > 1 && new Set(e.has).size > 1;
              return (
                <div role="row" key={e.name} className={`grid ${gridCols} gap-3 border-b border-line last:border-b-0`}>
                  <div role="rowheader" className="sticky left-0 z-10 bg-white py-3 pr-2 pl-4 text-[13.5px]">
                    {e.name}
                    {differs && <span className="sr-only"> (présent sur certains véhicules seulement)</span>}
                  </div>
                  {slots.map((v, i) => (
                    <div role="cell" key={v?.id ?? `e-${i}`} className="flex items-center py-3">
                      {v ? (
                        v.equipment.includes(e.name) ? (
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-graphite text-ivory">
                            <Check size={14} strokeWidth={3} aria-label="Présent" />
                          </span>
                        ) : (
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-ivory-deep text-steel">
                            <Minus size={14} aria-label="Non mentionné" />
                          </span>
                        )
                      ) : null}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mt-6 text-[13px] text-steel">
        Les lignes marquées d'un trait cuivré présentent des valeurs différentes. « Non renseigné » signifie que la donnée
        n'est pas confirmée : aucune caractéristique n'est estimée. Un équipement « non mentionné » n'est pas listé dans
        l'annonce.
      </p>
    </div>
  );
}
