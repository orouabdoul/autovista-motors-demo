export type Condition = "neuf" | "occasion";

export type Fuel = "Essence" | "Diesel" | "Hybride" | "Électrique";

export type Transmission = "Automatique" | "Manuelle";

export type BodyType =
  | "SUV"
  | "Berline"
  | "Citadine"
  | "Pick-up"
  | "Coupé"
  | "Utilitaire";

export interface VehicleImage {
  src: string;
  alt: string;
}

export interface Dimensions {
  /** millimètres */
  length: number;
  width: number;
  height: number;
}

export interface Vehicle {
  id: string;
  /** Référence affichée au client et utilisée dans les messages */
  reference: string;
  slug: string;
  brand: string;
  model: string;
  version: string;
  /** Prix en FCFA (XOF) — donnée fictive de démonstration */
  price: number;
  year: number;
  /** Kilométrage en km — donnée fictive de démonstration */
  mileage: number;
  condition: Condition;
  fuel: Fuel;
  transmission: Transmission;
  /** Précision facultative (ex. « boîte DCT 7 rapports ») */
  transmissionDetail?: string;
  body: BodyType;
  location: string;
  color: string;
  seats: number;
  /** Cylindrée en cm³, uniquement si connue */
  engineCc?: number;
  /** Puissance telle que communiquée par le constructeur, uniquement si connue */
  power?: string;
  /** Consommation mixte, uniquement si renseignée */
  consumption?: string;
  dimensions?: Dimensions;
  description: string;
  equipment: string[];
  images: VehicleImage[];
  featured?: boolean;
  /** Date de mise en ligne (ISO) — sert au tri « nouveautés » */
  listedAt: string;
}

export type SortKey = "recent" | "price-asc" | "price-desc" | "year-desc";

export interface VehicleFilters {
  q: string;
  brand: string;
  model: string;
  condition: "" | Condition;
  priceMin: number | null;
  priceMax: number | null;
  yearMin: number | null;
  mileageMax: number | null;
  fuel: string;
  transmission: string;
  body: string;
  location: string;
}
