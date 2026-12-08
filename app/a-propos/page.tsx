import Image from "next/image";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { DemoNotice } from "@/components/ui/demo-notice";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "À propos de la concession",
  description: `${siteConfig.name} : histoire, vision, valeurs et équipe d'une concession automobile contemporaine à ${siteConfig.contact.city}.`,
  alternates: { canonical: "/a-propos" },
};

const VALUES = [
  { name: "Excellence", text: "Un véhicule ne rejoint le catalogue qu'après inspection. Une présentation soignée, un véhicule préparé." },
  { name: "Transparence", text: "Prix, kilométrage et état sont écrits noir sur blanc. Ce que nous ne savons pas, nous le disons." },
  { name: "Fiabilité", text: "Des modèles reconnus pour leur robustesse et la disponibilité de leurs pièces." },
  { name: "Performance", text: "Des réponses rapides, des rendez-vous tenus, des dossiers administratifs prêts à temps." },
  { name: "Confiance", text: "Un interlocuteur unique, joignable, qui suit votre dossier du premier appel à la remise des clés." },
];

const TEAM = [
  { name: "Aïcha", role: "Direction commerciale", img: "/images/team/team-1.jpg" },
  { name: "Marc", role: "Conseiller véhicules d'occasion", img: "/images/team/team-2.jpg" },
  { name: "Clara", role: "Importation et démarches", img: "/images/team/team-3.jpg" },
  { name: "Karim", role: "Conseiller véhicules neufs", img: "/images/team/team-4.jpg" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Une concession pensée pour l'acheteur"
        intro={`${siteConfig.name} réunit vente, importation et reprise automobile avec une conviction : un achat réussi commence par une information complète.`}
        crumbs={[{ label: "Accueil", href: "/" }, { label: "À propos" }]}
      />

      {/* Histoire : composition photographique */}
      <section aria-labelledby="story-title" className="bg-ivory py-20 md:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="grid grid-cols-6 grid-rows-[auto_auto] gap-3 lg:col-span-7">
            <div className="relative col-span-6 aspect-[16/9] overflow-hidden rounded-lg">
              <Image src="/images/site/serie7-wide.jpg" alt="BMW Série 7 grise sur un quai (photo d'illustration)" fill sizes="(min-width: 1024px) 55vw, 100vw" quality={70} className="object-cover" />
            </div>
            <div className="relative col-span-3 aspect-[4/3] overflow-hidden rounded-lg">
              <Image src="/images/site/workshop.jpg" alt="Véhicule en atelier" fill sizes="(min-width: 1024px) 27vw, 50vw" quality={70} className="object-cover" />
            </div>
            <div className="relative col-span-3 aspect-[4/3] overflow-hidden rounded-lg">
              <Image src="/images/site/team.jpg" alt="Réunion d'équipe" fill sizes="(min-width: 1024px) 27vw, 50vw" quality={70} className="object-cover" />
            </div>
          </div>
          <Reveal className="lg:col-span-5">
            <h2 id="story-title" className="display-md text-[clamp(1.9rem,3.4vw,2.9rem)]">
              Notre histoire
            </h2>
{siteConfig.preparedFor ? (
              <>
                <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-graphite/85">
                  <p>
                    Cette section raconte votre parcours : depuis quand vous vendez des véhicules, d'où ils viennent et ce
                    qui fait la différence chez vous.
                  </p>
                  <p>Nous la rédigeons ensemble, avec vos mots, avant la mise en ligne.</p>
                </div>
                <DemoNotice className="mt-6">
                  Emplacement réservé : aucun texte n'est attribué à {siteConfig.preparedFor} sans sa validation.
                </DemoNotice>
              </>
            ) : (
              <>
                            <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-graphite/85">
              <p>
                {siteConfig.name} est née d'un constat simple : acheter un véhicule, neuf ou d'occasion, reste trop souvent
                une affaire d'intuition. Annonces incomplètes, kilométrages incertains, démarches floues.
              </p>
              <p>
                Nous avons construit une concession où chaque information est vérifiée, écrite et partagée avant la
                signature, et où un même conseiller accompagne l'acheteur jusqu'à l'immatriculation.
              </p>
            </div>
            <DemoNotice className="mt-6">
              Texte de démonstration, à remplacer par l'histoire réelle de la concession. Aucune date, distinction ou
              référence n'est mentionnée tant qu'elle n'est pas confirmée.
            </DemoNotice>
              </>
            )}
          </Reveal>
        </div>
      </section>

      {/* Vision et approche */}
      <section aria-labelledby="vision-title" className="grain bg-graphite py-24 text-ivory md:py-32">
        <div className="container-site grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <h2 id="vision-title" className="display text-[clamp(2.2rem,4.6vw,4rem)]">
              Notre vision
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ivory/80">
              Faire de l'achat automobile une décision éclairée : le bon véhicule pour l'usage réel, à un prix compris, avec
              des papiers en règle.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-2xl font-semibold [font-stretch:115%]">Notre approche commerciale</h2>
            <ul className="mt-6 divide-y divide-anthracite-line border-y border-anthracite-line">
              {[
                ["Écouter avant de proposer", "Usage, trajets, budget global : la recommandation part de vos besoins, pas du stock."],
                ["Tout mettre par écrit", "Fiche détaillée, devis ligne par ligne, état du véhicule et points d'attention."],
                ["Ne jamais presser", "Essai, réflexion, seconde visite : la décision vous appartient."],
              ].map(([t, d]) => (
                <li key={t} className="py-5">
                  <p className="text-[17px] font-semibold">{t}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mist">{d}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Valeurs */}
      <section aria-labelledby="values-title" className="bg-ivory py-24 md:py-32">
        <div className="container-site">
          <h2 id="values-title" className="display-md text-[clamp(2rem,3.8vw,3.2rem)]">
            Nos valeurs
          </h2>
          <dl className="mt-12 border-t border-line">
            {VALUES.map((v) => (
              <Reveal key={v.name} className="grid gap-2 border-b border-line py-7 md:grid-cols-12 md:gap-8">
                <dt className="text-[clamp(1.6rem,3vw,2.4rem)] leading-none font-semibold [font-stretch:122%] md:col-span-5">{v.name}</dt>
                <dd className="max-w-xl text-[16px] leading-relaxed text-steel md:col-span-7 md:pt-1.5">{v.text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Équipe : profils fictifs, masqués dans une maquette préparée pour un vrai concessionnaire */}
      {!siteConfig.preparedFor && (
      <section aria-labelledby="team-title" className="bg-ivory-deep py-24 md:py-32">
        <div className="container-site">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="team-title" className="display-md text-[clamp(2rem,3.8vw,3.2rem)]">
                L'équipe
              </h2>
              <p className="mt-4 max-w-xl text-[17px] text-steel">Quatre interlocuteurs, chacun responsable d'une étape de votre projet.</p>
            </div>
            <ButtonLink href="/contact" variant="secondary">
              Prendre rendez-vous
            </ButtonLink>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {TEAM.map((m) => (
              <li key={m.name}>
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-anthracite">
                  <Image src={m.img} alt={`Portrait de ${m.name}`} fill sizes="(min-width: 1024px) 22vw, 45vw" quality={70} className="object-cover" />
                </div>
                <p className="mt-4 text-lg font-semibold [font-stretch:112%]">{m.name}</p>
                <p className="text-[14px] text-steel">{m.role}</p>
              </li>
            ))}
          </ul>
          <DemoNotice className="mt-10">Profils fictifs de démonstration : prénoms et photos d'illustration (Unsplash).</DemoNotice>
        </div>
      </section>
      )}
    </>
  );
}
