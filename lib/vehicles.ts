import { vehicles } from "@/lib/data/vehicles";
import type { BodyType, SortKey, Vehicle, VehicleFilters } from "@/lib/types";

export const BODY_TYPES: { value: BodyType; label: string; plural: string; slug: string }[] = [
  { value: "SUV", label: "SUV", plural: "SUV", slug: "suv" },
  { value: "Berline", label: "Berline", plural: "Berlines", slug: "berline" },
  { value: "Citadine", label: "Citadine", plural: "Citadines", slug: "citadine" },
  { value: "Pick-up", label: "Pick-up", plural: "Pick-up", slug: "pick-up" },
  { value: "Coupé", label: "Coupé", plural: "Coupés", slug: "coupe" },
  { value: "Utilitaire", label: "Utilitaire", plural: "Utilitaires", slug: "utilitaire" },
];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Nouveautés" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
  { value: "year-desc", label: "Année, plus récente" },
];

export const EMPTY_FILTERS: VehicleFilters = {
  q: "",
  brand: "",
  model: "",
  condition: "",
  priceMin: null,
  priceMax: null,
  yearMin: null,
  mileageMax: null,
  fuel: "",
  transmission: "",
  body: "",
  location: "",
};

export function getAllVehicles(): Vehicle[] {
  return vehicles;
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return vehicles.find((v) => v.slug === slug);
}

export function getVehicleById(id: string): Vehicle | undefined {
  return vehicles.find((v) => v.id === id);
}

export function getFeaturedVehicles(): Vehicle[] {
  return sortVehicles(
    vehicles.filter((v) => v.featured),
    "recent",
  );
}

export function uniqueSorted<T extends string | number>(values: T[]): T[] {
  return Array.from(new Set(values)).sort((a, b) =>
    typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "fr"),
  );
}

export function getFilterOptions(list: Vehicle[] = vehicles) {
  return {
    brands: uniqueSorted(list.map((v) => v.brand)),
    modelsByBrand: list.reduce<Record<string, string[]>>((acc, v) => {
      acc[v.brand] = uniqueSorted([...(acc[v.brand] ?? []), v.model]);
      return acc;
    }, {}),
    years: uniqueSorted(list.map((v) => v.year)).reverse(),
    fuels: uniqueSorted(list.map((v) => v.fuel)),
    transmissions: uniqueSorted(list.map((v) => v.transmission)),
    locations: uniqueSorted(list.map((v) => v.location)),
    priceRange: [Math.min(...list.map((v) => v.price)), Math.max(...list.map((v) => v.price))] as const,
  };
}

export function countByBody(list: Vehicle[] = vehicles): Record<string, number> {
  return list.reduce<Record<string, number>>((acc, v) => {
    acc[v.body] = (acc[v.body] ?? 0) + 1;
    return acc;
  }, {});
}

/** Normalise une chaîne pour une recherche tolérante aux accents et à la casse */
export function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

function matchesQuery(v: Vehicle, q: string): boolean {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalize(
    [v.brand, v.model, v.version, v.body, v.fuel, v.transmission, v.color, v.location, v.reference, String(v.year), v.condition].join(" "),
  );
  return terms.every((t) => haystack.includes(t));
}

export function filterVehicles(list: Vehicle[], f: VehicleFilters): Vehicle[] {
  return list.filter((v) => {
    if (f.q && !matchesQuery(v, f.q)) return false;
    if (f.brand && v.brand !== f.brand) return false;
    if (f.model && v.model !== f.model) return false;
    if (f.condition && v.condition !== f.condition) return false;
    if (f.priceMin != null && v.price < f.priceMin) return false;
    if (f.priceMax != null && v.price > f.priceMax) return false;
    if (f.yearMin != null && v.year < f.yearMin) return false;
    if (f.mileageMax != null && v.mileage > f.mileageMax) return false;
    if (f.fuel && v.fuel !== f.fuel) return false;
    if (f.transmission && v.transmission !== f.transmission) return false;
    if (f.body && v.body !== f.body) return false;
    if (f.location && v.location !== f.location) return false;
    return true;
  });
}

export function sortVehicles(list: Vehicle[], sort: SortKey): Vehicle[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "year-desc":
      return copy.sort((a, b) => b.year - a.year || a.mileage - b.mileage);
    case "recent":
    default:
      return copy.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
  }
}

/** Véhicules similaires : même carrosserie, puis gamme de prix proche */
export function getSimilarVehicles(vehicle: Vehicle, limit = 3): Vehicle[] {
  return vehicles
    .filter((v) => v.id !== vehicle.id)
    .map((v) => {
      let score = 0;
      if (v.body === vehicle.body) score += 3;
      if (v.brand === vehicle.brand) score += 1;
      if (v.condition === vehicle.condition) score += 0.5;
      const priceGap = Math.abs(v.price - vehicle.price) / vehicle.price;
      score += Math.max(0, 2 - priceGap * 2);
      return { v, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.v);
}

/* -------- Synchronisation filtres ⇄ paramètres d'URL -------- */

const NUMERIC_KEYS = ["priceMin", "priceMax", "yearMin", "mileageMax"] as const;
const PARAM_NAMES: Record<keyof VehicleFilters, string> = {
  q: "q",
  brand: "marque",
  model: "modele",
  condition: "etat",
  priceMin: "prixMin",
  priceMax: "prixMax",
  yearMin: "annee",
  mileageMax: "kmMax",
  fuel: "carburant",
  transmission: "boite",
  body: "carrosserie",
  location: "lieu",
};

export function filtersFromParams(params: URLSearchParams): VehicleFilters {
  const f: VehicleFilters = { ...EMPTY_FILTERS };
  (Object.keys(PARAM_NAMES) as (keyof VehicleFilters)[]).forEach((key) => {
    const raw = params.get(PARAM_NAMES[key]);
    if (raw == null || raw === "") return;
    if ((NUMERIC_KEYS as readonly string[]).includes(key)) {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) (f as unknown as Record<string, unknown>)[key] = n;
    } else if (key === "condition") {
      if (raw === "neuf" || raw === "occasion") f.condition = raw;
    } else if (key === "body") {
      const match = BODY_TYPES.find((b) => b.slug === raw || b.value === raw);
      if (match) f.body = match.value;
    } else {
      (f as unknown as Record<string, unknown>)[key] = raw.slice(0, 80);
    }
  });
  return f;
}

export function filtersToParams(f: VehicleFilters, sort?: SortKey): URLSearchParams {
  const params = new URLSearchParams();
  (Object.keys(PARAM_NAMES) as (keyof VehicleFilters)[]).forEach((key) => {
    const value = f[key];
    if (value === "" || value == null) return;
    if (key === "body") {
      const match = BODY_TYPES.find((b) => b.value === value);
      params.set(PARAM_NAMES[key], match?.slug ?? String(value));
      return;
    }
    params.set(PARAM_NAMES[key], String(value));
  });
  if (sort && sort !== "recent") params.set("tri", sort);
  return params;
}

export function sortFromParams(params: URLSearchParams): SortKey {
  const raw = params.get("tri");
  return SORT_OPTIONS.some((o) => o.value === raw) ? (raw as SortKey) : "recent";
}

export function countActiveFilters(f: VehicleFilters): number {
  return (Object.keys(f) as (keyof VehicleFilters)[]).filter((k) => k !== "q" && f[k] !== "" && f[k] != null).length;
}

export function catalogueHref(partial: Partial<VehicleFilters>): string {
  const qs = filtersToParams({ ...EMPTY_FILTERS, ...partial }).toString();
  return qs ? `/vehicules?${qs}` : "/vehicules";
}
