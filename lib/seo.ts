import { siteConfig } from "@/lib/site-config";
import { mapsUrl } from "@/lib/location";
import type { Vehicle } from "@/lib/types";

export function organizationJsonLd() {
  const { contact } = siteConfig;
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: siteConfig.name,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: siteConfig.url,
    image: `${siteConfig.url}/og-image.jpg`,
    telephone: contact.phoneHref,
    ...(contact.email ? { email: contact.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.addressLine,
      addressLocality: contact.city,
      addressCountry: "BJ",
    },
    geo: { "@type": "GeoCoordinates", latitude: contact.coordinates.lat, longitude: contact.coordinates.lng },
    hasMap: mapsUrl(),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:30",
      },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "16:00" },
    ],
    currenciesAccepted: siteConfig.currency,
  };
}

/**
 * Données structurées d'un véhicule. Seules les informations présentes dans
 * la fiche sont déclarées ; la disponibilité n'est pas annoncée en mode
 * démonstration puisque les annonces sont fictives.
 */
export function vehicleJsonLd(v: Vehicle) {
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: `${v.brand} ${v.model} ${v.version}`,
    brand: { "@type": "Brand", name: v.brand },
    model: v.model,
    vehicleConfiguration: v.version,
    productionDate: String(v.year),
    modelDate: String(v.year),
    sku: v.reference,
    color: v.color,
    bodyType: v.body,
    fuelType: v.fuel,
    vehicleTransmission: v.transmission,
    seatingCapacity: v.seats,
    itemCondition: v.condition === "neuf" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    mileageFromOdometer: { "@type": "QuantitativeValue", value: v.mileage, unitCode: "KMT" },
    ...(v.engineCc
      ? { vehicleEngine: { "@type": "EngineSpecification", engineDisplacement: { "@type": "QuantitativeValue", value: v.engineCc, unitCode: "CMQ" } } }
      : {}),
    image: v.images.map((i) => `${siteConfig.url}${i.src}`),
    description: v.description,
    url: `${siteConfig.url}/vehicules/${v.slug}`,
    offers: {
      "@type": "Offer",
      price: v.price,
      priceCurrency: siteConfig.currency,
      url: `${siteConfig.url}/vehicules/${v.slug}`,
      seller: { "@type": "AutoDealer", name: siteConfig.name },
      ...(siteConfig.demoMode ? {} : { availability: "https://schema.org/InStock" }),
    },
  };
}
