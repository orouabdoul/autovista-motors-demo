# AUTOVISTA MOTORS — site de démonstration

Site premium de concession automobile, conçu comme démonstration commerciale pour des concessionnaires, garages et vendeurs professionnels.

**Stack** : Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Lucide React, Motion.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:3000
```

Production :

```bash
npm run build
npm run start
```

Node.js 20.9 ou plus récent est requis (testé avec Node 22).

## Pages

| URL | Contenu |
| --- | --- |
| `/` | Accueil : hero, moteur de recherche, carrosseries, véhicules à la une, avantages, services, concession, carte « Nous trouver », appel à l'action |
| `/vehicules` | Catalogue : recherche texte, 11 filtres combinables, tri, filtres actifs, chargement progressif, état vide avec suggestions |
| `/vehicules/[slug]` | Fiche : galerie (flèches, clavier, glisser, plein écran), caractéristiques, essai, WhatsApp, comparer, partager, favoris, simulateur de financement, véhicules similaires |
| `/comparateur` | Jusqu'à 3 véhicules, différences signalées, meilleures valeurs mises en avant, retrait et remplacement |
| `/favoris` | Favoris enregistrés en LocalStorage |
| `/services` | Services actifs dans la configuration, déroulé d'un achat |
| `/a-propos` | Histoire, vision, approche, valeurs, équipe |
| `/contact` | Coordonnées, horaires, formulaire de contact, demande d'essai, carte Google Maps avec itinéraire |
| `/mentions-legales` | Avertissement démonstration, données personnelles, crédits |

Les filtres du catalogue vivent dans l'URL (`/vehicules?marque=Toyota&carrosserie=suv&prixMax=20000000`) : une recherche se partage et le bouton retour la restaure. La page contact accepte `?objet=importation|recherche|reprise|administratif|conseil` et `?vehicule=<slug>`.

## Adapter à un concessionnaire réel

1. **`lib/site-config.ts`** : nom, coordonnées, position GPS de l'épingle et lien de la fiche Google Business (`contact.coordinates`, `contact.googleMapsUrl`), numéro WhatsApp, horaires (texte affiché et `openingHours` pour le statut « Ouvert / Fermé » en temps réel), services réellement proposés (un service à `false` disparaît partout), paramètres du simulateur de financement, et `demoMode`.
2. **`lib/data/vehicles.ts`** : remplacer les 20 véhicules fictifs (ou brancher un CMS / une API dans `lib/vehicles.ts`).
3. **`public/images/vehicles/<slug>/`** : photos réelles, 1.jpg étant la photo principale.
4. **`app/api/contact/route.ts`** et **`app/api/essai/route.ts`** : brancher l'envoi d'e-mail ou le CRM à l'emplacement indiqué.
5. Définir `NEXT_PUBLIC_SITE_URL` (URL canonique, sitemap, Open Graph).
6. Passer `demoMode` à `false` : les mentions « fictif » disparaissent et l'indexation est ouverte (`robots.txt`, balise robots).

## Carte de localisation

`components/location/location-map.tsx` fournit la carte Google Maps intégrée (sans clé d'API, chargée à l'approche de l'écran, avec fond de chargement et message de repli) et la carte d'informations : adresse, statut d'ouverture calculé dans le fuseau `Africa/Porto-Novo`, boutons Itinéraire, Google Maps, Waze et Copier l'adresse. Elle apparaît sur l'accueil (section « Nous trouver ») et sur la page Contact. En démonstration, l'épingle est posée sur le Boulevard de la Marina à Cotonou.

## Mode démonstration

- Chaque annonce porte la mention « Annonce fictive » ; prix, kilométrages, couleurs, localisations et équipements sont inventés.
- Caractéristiques techniques : seules la cylindrée, la puissance et les dimensions publiées par les constructeurs pour la motorisation indiquée sont renseignées. Sinon, le site affiche « Non renseigné ». Aucune consommation n'est renseignée.
- Les formulaires sont validés côté navigateur et côté serveur et renvoient un numéro de dossier, mais aucun message n'est transmis.
- Sans numéro WhatsApp configuré, les boutons ouvrent WhatsApp avec le message prérempli et laissent choisir le destinataire.
- `robots.txt` bloque l'indexation et les pages portent `noindex`.

## Architecture

```
app/                    Routes (Server Components par défaut), API, sitemap, robots
components/
  catalogue/            Catalogue et panneau de filtres
  compare/              Comparateur
  forms/                Formulaires contact et essai, champs accessibles
  home/                 Sections interactives de l'accueil
  layout/               Header, footer, barre de contact mobile
  providers/            Favoris/comparateur (LocalStorage), notifications, Motion
  ui/                   Boutons, dialogue, en-têtes, mentions de démonstration
  vehicles/             Carte, galerie, actions, partage, simulateur, favoris
lib/
  data/vehicles.ts      Données de démonstration
  site-config.ts        Configuration commerciale
  vehicles.ts           Filtres, tri, URL, véhicules similaires
  finance.ts            Mensualité : M = C × r / (1 − (1 + r)^−n)
  validation.ts         Règles partagées navigateur / serveur
  whatsapp.ts, seo.ts, format.ts, storage.ts, services.ts
```

## Qualité

- `npm run build` et `npx eslint .` passent sans erreur.
- Accessibilité : navigation clavier, focus visible, lien d'évitement, dialogues avec piège du focus, libellés ARIA, contrastes AA (cuivre foncé pour le texte sur fond clair).
- `prefers-reduced-motion` respecté (MotionConfig `reducedMotion="user"`).
- SEO : métadonnées par page, Open Graph, sitemap, robots, données structurées (`AutoDealer`, `Car`, `ItemList`, `BreadcrumbList`).
- Images locales optimisées par `next/image` (AVIF/WebP), police Archivo auto-hébergée.

## Crédits

- Photographies : [Unsplash](https://unsplash.com) (licence Unsplash), photos d'illustration non contractuelles.
- Typographie : Archivo (SIL Open Font License).
- Pictogrammes : Lucide (ISC).
# autovista-motors-prospect-demo
