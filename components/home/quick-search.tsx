"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getAllVehicles, BODY_TYPES, catalogueHref, EMPTY_FILTERS, filterVehicles, getFilterOptions } from "@/lib/vehicles";
import { formatNumber } from "@/lib/format";
import type { Condition } from "@/lib/types";

const BUDGETS = [
  { value: "", label: "Sans limite" },
  { value: "10000000", label: "10 000 000 FCFA" },
  { value: "15000000", label: "15 000 000 FCFA" },
  { value: "20000000", label: "20 000 000 FCFA" },
  { value: "30000000", label: "30 000 000 FCFA" },
  { value: "50000000", label: "50 000 000 FCFA" },
];

export function QuickSearch({ total }: { total: number }) {
  const router = useRouter();
  const all = getAllVehicles();
  const options = useMemo(() => getFilterOptions(all), [all]);
  const [brand, setBrand] = useState("");
  const [body, setBody] = useState("");
  const [budget, setBudget] = useState("");
  const [condition, setCondition] = useState<"" | Condition>("");

  const filters = {
    ...EMPTY_FILTERS,
    brand,
    body,
    condition,
    priceMax: budget ? Number(budget) : null,
  };
  const count = filterVehicles(all, filters).length;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push(catalogueHref(filters));
  }

  const label = "mb-1.5 block text-[12.5px] font-medium text-steel";

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Rechercher un véhicule"
      className="rounded-xl bg-ivory p-4 text-graphite shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] ring-1 ring-black/5 md:p-5"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end">
        <div>
          <label htmlFor="qs-brand" className={label}>
            Marque
          </label>
          <select id="qs-brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="field select-chevron">
            <option value="">Toutes les marques</option>
            {options.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qs-body" className={label}>
            Carrosserie
          </label>
          <select id="qs-body" value={body} onChange={(e) => setBody(e.target.value)} className="field select-chevron">
            <option value="">Toutes</option>
            {BODY_TYPES.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qs-budget" className={label}>
            Budget maximum
          </label>
          <select id="qs-budget" value={budget} onChange={(e) => setBudget(e.target.value)} className="field select-chevron">
            {BUDGETS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="col-span-2 min-w-0 lg:col-span-1">
          <legend className={label}>État</legend>
          <div className="flex h-[50px] rounded-md bg-ivory-deep p-1" role="radiogroup">
            {(
              [
                ["", "Tous"],
                ["neuf", "Neuf"],
                ["occasion", "Occasion"],
              ] as const
            ).map(([value, text]) => (
              <label
                key={value || "all"}
                className={`relative flex flex-1 cursor-pointer items-center justify-center rounded px-3 text-[13.5px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper ${
                  condition === value ? "text-ivory" : "text-steel hover:text-graphite"
                }`}
              >
                <input
                  type="radio"
                  name="qs-condition"
                  value={value}
                  checked={condition === value}
                  onChange={() => setCondition(value)}
                  className="sr-only"
                />
                {condition === value && (
                  <motion.span
                    layoutId="qs-condition-pill"
                    className="absolute inset-0 rounded bg-graphite"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">{text}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          className="col-span-2 inline-flex h-[50px] items-center justify-center gap-2 rounded-md bg-copper px-6 text-[15px] font-semibold text-graphite transition-colors hover:bg-copper-strong lg:col-span-1"
        >
          <Search size={18} aria-hidden />
          <span className="num" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="inline-block"
              >
                {count === 0 ? "Aucun véhicule" : `Voir ${formatNumber(count)} véhicule${count > 1 ? "s" : ""}`}
              </motion.span>
            </AnimatePresence>
          </span>
        </button>
      </div>
      <p className="mt-3 text-[12.5px] text-steel">
        {count === 0
          ? "Aucun véhicule ne correspond. Élargissez le budget ou confiez-nous une recherche sur demande."
          : `${formatNumber(total)} véhicules en ligne. Affinez ensuite par modèle, année, kilométrage ou boîte dans le catalogue.`}
      </p>
    </form>
  );
}
