import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LocationCard, MapFrame } from "@/components/location/location-map";
import { PageHeader } from "@/components/ui/page-header";
import { ExternalButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { DemoNotice } from "@/components/ui/demo-notice";
import { ContactForms } from "@/components/forms/contact-forms";
import { ContactForm } from "@/components/forms/contact-form";
import { TestDriveForm } from "@/components/forms/test-drive-form";
import { getAllVehicles } from "@/lib/vehicles";
import { siteConfig } from "@/lib/site-config";
import { genericWhatsappMessage, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact et demande d'essai",
  description: `Contactez ${siteConfig.name} à ${siteConfig.contact.city} : téléphone, WhatsApp, e-mail, horaires et plan d'accès. Réservez un essai en ligne.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = siteConfig;
  const options = getAllVehicles().map((v) => ({ slug: v.slug, label: `${v.brand} ${v.model} ${v.version} (${v.year})` }));

  return (
    <>
      <PageHeader
        title="Contact"
        intro="Une question, un essai, une estimation de reprise : écrivez-nous ou passez à la concession."
        crumbs={[{ label: "Accueil", href: "/" }, { label: "Contact" }]}
      >
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ExternalButtonLink
            href={whatsappLink(genericWhatsappMessage())}
            target="_blank"
            rel="noopener noreferrer"
            variant="whatsapp"
            size="lg"
            icon={<WhatsAppIcon className="h-5 w-5" />}
          >
            Écrire sur WhatsApp
          </ExternalButtonLink>
          <ExternalButtonLink href={`tel:${contact.phoneHref}`} variant="outline-light" size="lg" icon={<Phone size={18} />}>
            <span className="num">{contact.phoneDisplay}</span>
          </ExternalButtonLink>
        </div>
      </PageHeader>

      <section className="bg-ivory py-16 md:py-24" aria-label="Coordonnées et formulaire">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-semibold [font-stretch:115%]">La concession</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line text-[15px]">
              <li className="flex gap-3.5 py-4">
                <MapPin size={19} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                <div>
                  <p className="font-semibold">Adresse</p>
                  <p className="text-steel">
                    {contact.addressLine}, {contact.city}, {contact.country}
                  </p>
                  <a href="#plan" className="mt-1 inline-block text-[13.5px] font-semibold text-copper-ink hover:underline">
                    Voir sur la carte
                  </a>
                </div>
              </li>
              <li className="flex gap-3.5 py-4">
                <Phone size={19} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                <div>
                  <p className="font-semibold">Téléphone</p>
                  <a href={`tel:${contact.phoneHref}`} className="num text-steel hover:text-graphite">
                    {contact.phoneDisplay}
                  </a>
                </div>
              </li>
              <li className="flex gap-3.5 py-4">
                <WhatsAppIcon className="mt-0.5 h-[19px] w-[19px] shrink-0 text-copper-ink" />
                <div>
                  <p className="font-semibold">WhatsApp</p>
                  <a href={whatsappLink(genericWhatsappMessage())} target="_blank" rel="noopener noreferrer" className="text-steel hover:text-graphite">
                    Ouvrir une conversation
                  </a>
                </div>
              </li>
              {contact.email && (
                <li className="flex gap-3.5 py-4">
                  <Mail size={19} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                  <div>
                    <p className="font-semibold">E-mail</p>
                    <a href={`mailto:${contact.email}`} className="break-all text-steel hover:text-graphite">
                      {contact.email}
                    </a>
                  </div>
                </li>
              )}
              <li className="flex gap-3.5 py-4">
                <Clock size={19} className="mt-0.5 shrink-0 text-copper-ink" aria-hidden />
                <div className="w-full">
                  <p className="font-semibold">Horaires</p>
                  <dl className="mt-1 space-y-1 text-steel">
                    {siteConfig.hours.map((h) => (
                      <div key={h.days} className="flex justify-between gap-4">
                        <dt>{h.days}</dt>
                        <dd className="num text-graphite">{h.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            </ul>
            <DemoNotice className="mt-6">
              {siteConfig.preparedFor
                ? "Coordonnées reprises des annuaires publics ; horaires indicatifs, à confirmer ensemble."
                : "Adresse, téléphone et e-mail de démonstration, à remplacer dans la configuration du site."}
            </DemoNotice>
          </div>

          <div className="space-y-16 lg:col-span-8">
            <div id="message" className="scroll-mt-24 rounded-lg bg-white p-6 ring-1 ring-graphite/8 md:p-10">
              <h2 className="display-md text-[clamp(1.7rem,3vw,2.4rem)]">Écrire à la concession</h2>
              <p className="mt-2 mb-8 text-[15px] text-steel">Réponse par téléphone ou e-mail aux heures d'ouverture.</p>
              <Suspense fallback={<ContactForm />}>
                <ContactForms vehicles={options} which="contact" />
              </Suspense>
            </div>

            <div id="essai" className="scroll-mt-24 rounded-lg bg-white p-6 ring-1 ring-graphite/8 md:p-10">
              <h2 className="display-md text-[clamp(1.7rem,3vw,2.4rem)]">Demander un essai</h2>
              <p className="mt-2 mb-8 text-[15px] text-steel">
                Choisissez le véhicule et la date qui vous conviennent, nous confirmons le créneau par téléphone.
              </p>
              <Suspense fallback={<TestDriveForm vehicles={options} />}>
                <ContactForms vehicles={options} which="essai" />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      <section id="plan" aria-labelledby="map-title" className="scroll-mt-20 bg-ivory pb-24">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="map-title" className="display-md text-[clamp(1.7rem,3vw,2.4rem)]">
                Venir à la concession
              </h2>
              <p className="mt-2 text-[15px] text-steel">Itinéraire depuis votre position avec Google Maps ou Waze.</p>
            </div>
          </div>
          <div className="relative mt-8">
            <MapFrame className="aspect-[4/5] rounded-xl sm:aspect-[4/3] lg:aspect-[21/9]" />
            <div className="mt-4 lg:absolute lg:top-6 lg:left-6 lg:mt-0 lg:w-[24rem]">
              <LocationCard />
            </div>
          </div>
          <DemoNotice className="mt-6">
            Adresse de démonstration : l'épingle est placée sur le Boulevard de la Marina, à remplacer par la position
            exacte du showroom dans la configuration du site.
          </DemoNotice>
        </div>
      </section>
    </>
  );
}
