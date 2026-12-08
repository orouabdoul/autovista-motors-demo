/**
 * Configuration commerciale du concessionnaire.
 *
 * C'est le seul fichier à modifier pour adapter la démonstration à un
 * concessionnaire réel : coordonnées, horaires, services réellement
 * proposés, paramètres de simulation de financement.
 *
 * Les sections du site lisent ces valeurs : un service désactivé ici
 * disparaît automatiquement de l'accueil, de la page Services et du footer.
 */

/**
 * Maquette personnalisée pour un prospect : renseigner ces variables
 * d'environnement (par ex. dans le projet Vercel) suffit à afficher le site
 * au nom d'un concessionnaire, avec ses coordonnées publiques. Sans elles,
 * le site reste la démonstration AUTOVISTA MOTORS.
 * Les références restent littérales (process.env.NEXT_PUBLIC_…) pour que
 * Next.js les injecte aussi dans le code exécuté par le navigateur.
 */
const dealerName = process.env.NEXT_PUBLIC_DEALER_NAME?.trim() || "";
const dealerPhone = process.env.NEXT_PUBLIC_DEALER_PHONE?.trim() || "";
const dealerWhatsapp = (process.env.NEXT_PUBLIC_DEALER_WHATSAPP ?? "").replace(/\D/g, "");

export const siteConfig = {
  name: dealerName || "AUTOVISTA MOTORS",
  shortName: (dealerName || "AUTOVISTA MOTORS").split(/\s+/)[0],
  /**
   * Nom du prospect pour qui la maquette a été préparée (vide pour la démo
   * générale). Affiche un bandeau « maquette non officielle », masque
   * l'équipe et l'histoire fictives.
   */
  preparedFor: dealerName,
  ogImage: process.env.NEXT_PUBLIC_OG_IMAGE?.trim() || "/og-image.jpg",
  tagline: "Votre prochain véhicule commence ici.",
  description:
    "Concession automobile contemporaine : véhicules neufs et d'occasion, importation, reprise et accompagnement des acheteurs.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://autovista-motors.example").replace(/\/$/, ""),
  locale: "fr_FR",

  /**
   * Mode démonstration : affiche les mentions « données fictives »,
   * bloque l'indexation par les moteurs de recherche et n'envoie
   * aucun message réel depuis les formulaires.
   */
  demoMode: true,

  /**
   * Créateur du site. En démonstration, une carte discrète propose aux
   * concessionnaires de demander le même site (WhatsApp du créateur).
   * La signature apparaît aussi en bas de page ; `showInFooter: false` la retire.
   */
  credit: {
    name: "Amadou Issiaka Abdoulaye",
    role: "Développeur web & mobile",
    portfolio: "https://amadouissiaka.vercel.app",
    /** Format international sans « + » ni espaces */
    whatsapp: "2290159000892",
    showInFooter: true,
  },

  currency: "XOF",
  currencyLabel: "FCFA",

  contact: {
    addressLine: process.env.NEXT_PUBLIC_DEALER_ADDRESS?.trim() || "Boulevard de la Marina",
    city: process.env.NEXT_PUBLIC_DEALER_CITY?.trim() || "Cotonou",
    country: "Bénin",
    phoneDisplay: dealerPhone || "+229 01 00 00 00 00",
    phoneHref: dealerPhone ? `+${dealerPhone.replace(/\D/g, "")}` : "+2290100000000",
    /**
     * Numéro WhatsApp au format international, sans « + » ni espaces
     * (ex. « 22901XXXXXXXX »). Laissé vide en démonstration : les boutons
     * WhatsApp ouvrent alors l'application avec le message prérempli et
     * laissent choisir le destinataire.
     */
    whatsappNumber: dealerWhatsapp,
    /** Vide : la ligne e-mail est masquée partout */
    email: process.env.NEXT_PUBLIC_DEALER_EMAIL?.trim() || (dealerName ? "" : "contact@autovista-motors.example"),
    /**
     * Position de l'épingle sur la carte. En démonstration : un point du
     * Boulevard de la Marina. À remplacer par la position exacte du showroom
     * (clic droit sur Google Maps → copier les coordonnées).
     */
    coordinates: { lat: 6.3484, lng: 2.4016 },
    /** Repère facultatif affiché sous l'adresse pour guider les visiteurs */
    landmark: "",
    /**
     * Lien de la fiche Google Business de la concession, si elle existe.
     * Sinon, les boutons ouvrent Google Maps sur les coordonnées ci-dessus.
     */
    googleMapsUrl: "",
    /**
     * Adresse en texte pour la carte, si les coordonnées exactes ne sont pas
     * connues (ex. « Parc GTS, Èkpè, Bénin »). Prioritaire sur `coordinates`.
     */
    mapQuery: process.env.NEXT_PUBLIC_DEALER_MAP_QUERY?.trim() || "",
  },

  /** Fuseau horaire de la concession (calcul « ouvert / fermé ») */
  timeZone: "Africa/Porto-Novo",

  /**
   * Horaires structurés : jours ISO (1 = lundi … 7 = dimanche).
   * Servent à afficher « Ouvert » ou « Fermé » en temps réel.
   */
  openingHours: [
    { days: [1, 2, 3, 4, 5], open: "08:00", close: "18:30" },
    { days: [6], open: "09:00", close: "16:00" },
  ],

  hours: [
    { days: "Lundi – vendredi", time: "8 h 00 – 18 h 30" },
    { days: "Samedi", time: "9 h 00 – 16 h 00" },
    { days: "Dimanche", time: "Fermé" },
  ],

  /** Services réellement proposés. Mettre à false pour masquer. */
  services: {
    newVehicles: true,
    usedVehicles: true,
    import: true,
    sourcing: true,
    tradeIn: true,
    paperwork: true,
    advice: true,
    /** Service après-vente : masqué tant qu'il n'est pas confirmé */
    afterSales: false,
  },

  financing: {
    defaultAnnualRate: 9.5,
    minAnnualRate: 0,
    maxAnnualRate: 25,
    defaultDownPaymentRatio: 0.2,
    durations: [12, 24, 36, 48, 60, 72, 84],
    defaultDuration: 48,
  },

  social: [] as { label: string; href: string }[],
} as const;

export type ServiceKey = keyof typeof siteConfig.services;

export const mainNav = [
  { href: "/", label: "Accueil" },
  { href: "/vehicules", label: "Nos véhicules" },
  { href: "/services", label: "Nos services" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
] as const;
