"use client";

import type { VehicleFilters, Vehicle } from "@/lib/types";
import { BODY_TYPES, filterVehicles, getFilterOptions } from "@/lib/vehicles";
import { formatNumber } from "@/lib/format";

export const PRICE_STEPS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80].map((m) => m * 1_000_000);
export const MILEAGE_STEPS = [0, 10_000, 30_000, 50_000, 80_000, 100_000, 150_000];

type Patch = (patch: Partial<VehicleFilters>) => void;

function Group({ title, children, htmlFor }: { title: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="border-b border-line py-5 first:pt-0 last:border-b-0">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mb-2.5 block text-[13px] font-semibold">
          {title}
        </label>
      ) : (
        <p className="mb-2.5 text-[13px] font-semibold">{title}</p>
      )}
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex rounded-md bg-ivory-deep p-1">
      {options.map((o) => (
        <label
          key={o.value || "all"}
          className={`flex flex-1 cursor-pointer items-center justify-center rounded px-2 py-2 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper ${
            value === o.value ? "bg-graphite text-ivory shadow-sm" : "text-steel hover:text-graphite"
          }`}
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

/** Panneau de filtres partagé entre la colonne desktop et le tiroir mobile */
export function FilterPanel({
  idPrefix,
  all,
  filters,
  onChange,
}: {
  idPrefix: string;
  all: Vehicle[];
  filters: VehicleFilters;
  onChange: Patch;
}) {
  const options = getFilterOptions(all);
  const id = (k: string) => `${idPrefix}-${k}`;
  const models = filters.brand
    ? (options.modelsByBrand[filters.brand] ?? [])
    : Object.entries(options.modelsByBrand).flatMap(([, ms]) => ms);

  // Compteurs par carrosserie en tenant compte des autres filtres
  const bodyCounts = BODY_TYPES.map((b) => ({
    ...b,
    count: filterVehicles(all, { ...filters, body: b.value }).length,
  }));

  return (
    <div>
      <Group title="État">
        <Segmented
          name={`${idPrefix}-etat`}
          value={filters.condition}
          onChange={(v) => onChange({ condition: v })}
          options={[
            { value: "", label: "Tous" },
            { value: "neuf", label: "Neuf" },
            { value: "occasion", label: "Occasion" },
          ]}
        />
      </Group>

      <Group title="Type de carrosserie">
        <div className="flex flex-wrap gap-2">
          {bodyCounts.map((b) => {
            const active = filters.body === b.value;
            const disabled = !active && b.count === 0;
            return (
              <button
                key={b.value}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onChange({ body: active ? "" : b.value })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-graphite bg-graphite text-ivory"
                    : "border-line bg-white text-graphite hover:border-graphite"
                }`}
              >
                {b.label}
                <span className={`num text-[11.5px] ${active ? "text-mist" : "text-steel"}`}>{b.count}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Marque" htmlFor={id("brand")}>
        <select
          id={id("brand")}
          className="field select-chevron"
          value={filters.brand}
          onChange={(e) => onChange({ brand: e.target.value, model: "" })}
        >
          <option value="">Toutes les marques</option>
          {options.brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Modèle" htmlFor={id("model")}>
        <select
          id={id("model")}
          className="field select-chevron"
          value={filters.model}
          onChange={(e) => {
            const model = e.target.value;
            const brand = filters.brand || all.find((v) => v.model === model)?.brand || "";
            onChange({ model, brand });
          }}
        >
          <option value="">{filters.brand ? `Tous les modèles ${filters.brand}` : "Tous les modèles"}</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Prix (FCFA)">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={id("pmin")} className="sr-only">
              Prix minimum
            </label>
            <select
              id={id("pmin")}
              className="field select-chevron num text-[14px]"
              value={filters.priceMin ?? ""}
              onChange={(e) => onChange({ priceMin: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Minimum</option>
              {PRICE_STEPS.filter((p) => filters.priceMax == null || p < filters.priceMax).map((p) => (
                <option key={p} value={p}>
                  {formatNumber(p / 1_000_000)} M
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={id("pmax")} className="sr-only">
              Prix maximum
            </label>
            <select
              id={id("pmax")}
              className="field select-chevron num text-[14px]"
              value={filters.priceMax ?? ""}
              onChange={(e) => onChange({ priceMax: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Maximum</option>
              {PRICE_STEPS.filter((p) => filters.priceMin == null || p > filters.priceMin).map((p) => (
                <option key={p} value={p}>
                  {formatNumber(p / 1_000_000)} M
                </option>
              ))}
            </select>
          </div>
        </div>
      </Group>

      <Group title="Année minimum" htmlFor={id("year")}>
        <select
          id={id("year")}
          className="field select-chevron num"
          value={filters.yearMin ?? ""}
          onChange={(e) => onChange({ yearMin: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Toutes les années</option>
          {options.years.map((y) => (
            <option key={y} value={y}>
              {y} et plus récent
            </option>
          ))}
        </select>
      </Group>

      <Group title="Kilométrage maximum" htmlFor={id("km")}>
        <select
          id={id("km")}
          className="field select-chevron num"
          value={filters.mileageMax ?? ""}
          onChange={(e) => onChange({ mileageMax: e.target.value === "" ? null : Number(e.target.value) })}
        >
          <option value="">Sans limite</option>
          {MILEAGE_STEPS.map((k) => (
            <option key={k} value={k}>
              {k === 0 ? "0 km (neuf)" : `${formatNumber(k)} km`}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Carburant" htmlFor={id("fuel")}>
        <select id={id("fuel")} className="field select-chevron" value={filters.fuel} onChange={(e) => onChange({ fuel: e.target.value })}>
          <option value="">Tous</option>
          {options.fuels.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </Group>

      <Group title="Transmission">
        <Segmented
          name={`${idPrefix}-boite`}
          value={filters.transmission}
          onChange={(v) => onChange({ transmission: v })}
          options={[{ value: "", label: "Toutes" }, ...options.transmissions.map((t) => ({ value: t, label: t }))]}
        />
      </Group>

      <Group title="Localisation du véhicule" htmlFor={id("loc")}>
        <select id={id("loc")} className="field select-chevron" value={filters.location} onChange={(e) => onChange({ location: e.target.value })}>
          <option value="">Toutes</option>
          {options.locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </Group>
    </div>
  );
}
