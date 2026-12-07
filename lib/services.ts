import type { LucideIcon } from "lucide-react";
import { CarFront, ClipboardCheck, FileText, MessagesSquare, RefreshCcw, Search, Ship } from "lucide-react";
import { siteConfig, type ServiceKey } from "@/lib/site-config";

export interface ServiceDefinition {
  key: ServiceKey;
  anchor: string;
  title: string;
  icon: LucideIcon;
  summary: string;
  details: string[];
  image: string;
  imageAlt: string;
  cta: { label: string; href: string };
}

/**
 * Description des services. Un service n'apparaît sur le site que s'il est
 * activé dans `siteConfig.services`.
 */
export const SERVICES: ServiceDefinition[] = [
  {
    key: "newVehicles",
    icon: CarFront,
    anchor: "vehicules-neufs",
    title: "Vente de véhicules neufs",
    summary: "Des modèles récents, livrés avec leur documentation et une présentation détaillée avant signature.",
    details: [
      "Présentation des versions et finitions disponibles",
      "Devis écrit, détaillé ligne par ligne",
      "Préparation et contrôle du véhicule avant livraison",
    ],
    image: "/images/vehicles/toyota-rav4-hybride-2025/1.jpg",
    imageAlt: "Toyota RAV4 neuf gris argent (photo d'illustration)",
    cta: { label: "Voir les véhicules neufs", href: "/vehicules?etat=neuf" },
  },
  {
    key: "usedVehicles",
    icon: ClipboardCheck,
    anchor: "vehicules-occasion",
    title: "Vente de véhicules d'occasion",
    summary: "Chaque occasion est inspectée et présentée avec son kilométrage, son historique connu et ses points d'attention.",
    details: [
      "Inspection visuelle et mécanique avant mise en vente",
      "Historique d'entretien communiqué quand il est disponible",
      "Essai sur rendez-vous avant toute décision",
    ],
    image: "/images/vehicles/bmw-serie-5-520d-2016/1.jpg",
    imageAlt: "BMW Série 5 d'occasion bleu nuit (photo d'illustration)",
    cta: { label: "Voir les occasions", href: "/vehicules?etat=occasion" },
  },
  {
    key: "import",
    icon: Ship,
    anchor: "importation",
    title: "Importation de véhicules",
    summary: "Nous organisons l'achat à l'étranger, le transport et le dédouanement, avec un budget établi à l'avance.",
    details: [
      "Recherche du véhicule chez des vendeurs vérifiés",
      "Estimation du coût total rendu : achat, transport, droits",
      "Suivi de l'expédition jusqu'à la remise des clés",
    ],
    image: "/images/site/parking-wide.jpg",
    imageAlt: "Vue aérienne d'un parc de véhicules",
    cta: { label: "Demander une importation", href: "/contact?objet=importation" },
  },
  {
    key: "sourcing",
    icon: Search,
    anchor: "recherche-sur-demande",
    title: "Recherche de véhicules sur demande",
    summary: "Vous ne trouvez pas le modèle voulu dans le catalogue ? Décrivez-le, nous le cherchons pour vous.",
    details: [
      "Cahier des charges : modèle, budget, année, kilométrage",
      "Propositions sélectionnées et commentées",
      "Aucun engagement avant validation du véhicule",
    ],
    image: "/images/site/interior.jpg",
    imageAlt: "Conducteur au volant, vue de l'habitacle",
    cta: { label: "Lancer une recherche", href: "/contact?objet=recherche" },
  },
  {
    key: "tradeIn",
    icon: RefreshCcw,
    anchor: "reprise",
    title: "Reprise automobile",
    summary: "Votre véhicule actuel peut financer une partie du suivant. L'estimation est faite sur place, véhicule en main.",
    details: [
      "Estimation après inspection du véhicule",
      "Offre de reprise déduite du prix du véhicule choisi",
      "Prise en charge des formalités de cession",
    ],
    image: "/images/site/mechanic.jpg",
    imageAlt: "Technicien contrôlant un moteur",
    cta: { label: "Faire estimer mon véhicule", href: "/contact?objet=reprise" },
  },
  {
    key: "paperwork",
    icon: FileText,
    anchor: "accompagnement-administratif",
    title: "Accompagnement administratif",
    summary: "Carte grise, mutation, assurance, dédouanement : nous préparons les dossiers et vous indiquons chaque étape.",
    details: [
      "Liste des pièces à fournir, dès la réservation",
      "Préparation des formulaires d'immatriculation",
      "Mise en relation avec les assureurs si vous le souhaitez",
    ],
    image: "/images/site/meeting.jpg",
    imageAlt: "Conseillère et client autour d'un dossier",
    cta: { label: "Poser une question", href: "/contact?objet=administratif" },
  },
  {
    key: "advice",
    icon: MessagesSquare,
    anchor: "conseil-achat",
    title: "Conseil à l'achat",
    summary: "Un conseiller vous aide à choisir selon votre usage réel, votre budget et le coût d'entretien.",
    details: [
      "Comparaison de modèles selon vos trajets",
      "Estimation du coût d'usage : carburant, entretien, pièces",
      "Simulation indicative de financement",
    ],
    image: "/images/site/handshake.jpg",
    imageAlt: "Poignée de main entre un conseiller et un client",
    cta: { label: "Prendre rendez-vous", href: "/contact?objet=conseil" },
  },
];

export function enabledServices(): ServiceDefinition[] {
  return SERVICES.filter((s) => siteConfig.services[s.key]);
}

export function isServiceEnabled(key: ServiceKey): boolean {
  return Boolean(siteConfig.services[key]);
}
