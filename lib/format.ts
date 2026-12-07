import { siteConfig } from "@/lib/site-config";

const numberFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 18500000 → « 18 500 000 FCFA » */
export function formatPrice(value: number): string {
  return `${numberFormatter.format(Math.round(value))} ${siteConfig.currencyLabel}`;
}

/** Version compacte pour les petits espaces : « 18,5 M FCFA » */
export function formatPriceShort(value: number): string {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    const str = m % 1 === 0 ? m.toFixed(0) : m.toFixed(1).replace(".", ",");
    return `${str} M ${siteConfig.currencyLabel}`;
  }
  return formatPrice(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatMileage(km: number): string {
  if (km === 0) return "0 km";
  return `${numberFormatter.format(km)} km`;
}

export function formatDimensions(d?: { length: number; width: number; height: number }): string | null {
  if (!d) return null;
  return `${formatNumber(d.length)} × ${formatNumber(d.width)} × ${formatNumber(d.height)} mm`;
}

export function vehicleTitle(v: { brand: string; model: string }): string {
  return `${v.brand} ${v.model}`;
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${formatNumber(count)} ${count > 1 ? (plural ?? `${singular}s`) : singular}`;
}
