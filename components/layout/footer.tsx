import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { mainNav, siteConfig } from "@/lib/site-config";
import { BODY_TYPES, catalogueHref } from "@/lib/vehicles";
import { enabledServices } from "@/lib/services";
import { directionsUrl } from "@/lib/location";

export function Footer() {
  const { contact } = siteConfig;
  return (
    <footer className="grain bg-graphite pb-28 text-ivory md:pb-10">
      <div className="container-site">
        <div className="grid gap-12 border-b border-anthracite-line py-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-6 max-w-xs text-[22px] leading-tight font-semibold [font-stretch:115%]">{siteConfig.tagline}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">{siteConfig.description}</p>
          </div>

          <nav aria-label="Plan du site" className="grid grid-cols-2 gap-8 md:col-span-5 md:grid-cols-3">
            <div>
              <h2 className="text-[13px] font-semibold text-mist">Navigation</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-ivory/85 transition-colors hover:text-copper">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/comparateur" className="text-ivory/85 transition-colors hover:text-copper">
                    Comparateur
                  </Link>
                </li>
                <li>
                  <Link href="/favoris" className="text-ivory/85 transition-colors hover:text-copper">
                    Mes favoris
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-mist">Catalogue</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href={catalogueHref({ condition: "neuf" })} className="text-ivory/85 transition-colors hover:text-copper">
                    Véhicules neufs
                  </Link>
                </li>
                <li>
                  <Link href={catalogueHref({ condition: "occasion" })} className="text-ivory/85 transition-colors hover:text-copper">
                    Véhicules d'occasion
                  </Link>
                </li>
                {BODY_TYPES.map((b) => (
                  <li key={b.slug}>
                    <Link href={catalogueHref({ body: b.value })} className="text-ivory/85 transition-colors hover:text-copper">
                      {b.plural}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 md:col-span-1">
              <h2 className="text-[13px] font-semibold text-mist">Services</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {enabledServices().map((s) => (
                  <li key={s.key}>
                    <Link href={`/services#${s.anchor}`} className="text-ivory/85 transition-colors hover:text-copper">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="md:col-span-3">
            <h2 className="text-[13px] font-semibold text-mist">Concession</h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-copper" aria-hidden />
                <span>
                  {contact.addressLine}
                  <br />
                  {contact.city}, {contact.country}
                  <br />
                  <a href={directionsUrl()} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[13px] font-semibold text-copper hover:underline">
                    Itinéraire
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-copper" aria-hidden />
                <a href={`tel:${contact.phoneHref}`} className="num hover:text-copper">
                  {contact.phoneDisplay}
                </a>
              </li>
              {contact.email && (
                <li className="flex gap-3">
                  <Mail size={17} className="mt-0.5 shrink-0 text-copper" aria-hidden />
                  <a href={`mailto:${contact.email}`} className="break-all hover:text-copper">
                    {contact.email}
                  </a>
                </li>
              )}
              <li className="flex gap-3">
                <Clock size={17} className="mt-0.5 shrink-0 text-copper" aria-hidden />
                <span className="space-y-0.5">
                  {siteConfig.hours.map((h) => (
                    <span key={h.days} className="block">
                      <span className="text-mist">{h.days}</span> {h.time}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-8 text-[13px] text-mist md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>© {siteConfig.name}. Tous droits réservés.</p>
            {siteConfig.credit.showInFooter && (
              <p>
                Site créé par{" "}
                <a
                  href={siteConfig.credit.portfolio}
                  target="_blank"
                  rel="noopener"
                  className="text-ivory underline-offset-4 hover:underline"
                >
                  {siteConfig.credit.name}
                </a>
                , {siteConfig.credit.role.toLowerCase()}
              </p>
            )}
          </div>
          {siteConfig.demoMode && (
            <p className="max-w-2xl md:text-right">
              Site de démonstration. Véhicules, prix et coordonnées fictifs ; photos d'illustration (Unsplash).{" "}
              <Link href="/mentions-legales" className="text-ivory underline-offset-4 hover:underline">
                Mentions et crédits
              </Link>
            </p>
          )}
          {!siteConfig.demoMode && (
            <Link href="/mentions-legales" className="text-ivory underline-offset-4 hover:underline">
              Mentions légales
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
