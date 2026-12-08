"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GitCompareArrows, Heart, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ButtonLink, ExternalButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { useGarage } from "@/components/providers/garage-provider";
import { mainNav, siteConfig } from "@/lib/site-config";
import { genericWhatsappMessage, whatsappLink } from "@/lib/whatsapp";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function CountBadge({ count }: { count: number }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 22 }}
          className="num absolute -top-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-copper px-1 text-[10.5px] font-bold text-graphite"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function Header() {
  const pathname = usePathname();
  const { favorites, compare } = useGarage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Ferme le menu mobile à chaque changement de page
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <>
      <a
        href="#contenu"
        className="fixed top-2 left-2 z-[100] -translate-y-24 rounded-md bg-copper px-4 py-2 text-sm font-semibold text-graphite focus:translate-y-0"
      >
        Aller au contenu
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          solid
            ? "border-b border-white/6 bg-graphite/92 backdrop-blur-md"
            : "border-b border-transparent bg-gradient-to-b from-graphite/70 to-transparent"
        }`}
      >
        {siteConfig.preparedFor && (
          <p className="flex h-7 items-center justify-center bg-copper px-3 text-center text-[12px] leading-tight font-semibold text-graphite">
            <span className="truncate">
              Maquette non officielle préparée pour {siteConfig.preparedFor}
              <span className="hidden sm:inline"> : véhicules, prix et textes d'exemple</span>
            </span>
          </p>
        )}
        <div className="container-site flex h-[72px] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative rounded-md px-3.5 py-2 text-[14px] font-medium transition-colors ${
                        active ? "text-ivory" : "text-mist hover:text-ivory"
                      }`}
                    >
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-3.5 -bottom-0.5 h-[2px] rounded-full bg-copper"
                          transition={{ type: "spring", stiffness: 500, damping: 40 }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              href="/favoris"
              className="relative grid h-10 w-10 place-items-center rounded-md text-mist transition-colors hover:bg-white/6 hover:text-ivory"
              aria-label={`Mes favoris (${favorites.length})`}
            >
              <Heart size={19} />
              <CountBadge count={favorites.length} />
            </Link>
            <Link
              href="/comparateur"
              className="relative grid h-10 w-10 place-items-center rounded-md text-mist transition-colors hover:bg-white/6 hover:text-ivory"
              aria-label={`Comparateur (${compare.length} sur 3)`}
            >
              <GitCompareArrows size={19} />
              <CountBadge count={compare.length} />
            </Link>
            <span className="ml-2 hidden md:block">
              <ButtonLink href="/vehicules" size="sm" className="h-10 px-4">
                Découvrir les véhicules
              </ButtonLink>
            </span>
            <button
              type="button"
              className="ml-1 grid h-10 w-10 place-items-center rounded-md text-ivory transition-colors hover:bg-white/8 lg:hidden"
              aria-expanded={open}
              aria-controls="menu-mobile"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`fixed inset-0 z-40 flex flex-col bg-graphite text-ivory lg:hidden ${siteConfig.preparedFor ? "pt-[100px]" : "pt-[72px]"}`}
          >
            <nav aria-label="Navigation mobile" className="container-site flex-1 overflow-y-auto py-6">
              <ul className="divide-y divide-anthracite-line border-y border-anthracite-line">
                {mainNav.map((item, i) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i + 0.05 }}
                    >
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between py-4 text-[26px] font-semibold [font-stretch:118%]"
                      >
                        <span className={active ? "text-ivory" : "text-ivory/80"}>{item.label}</span>
                        {active && <span className="h-2 w-2 rounded-full bg-copper" aria-hidden />}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Link
                  href="/favoris"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-md border border-anthracite-line px-4 py-3 text-sm"
                >
                  <Heart size={17} className="text-copper" /> Favoris
                  <span className="num ml-auto text-mist">{favorites.length}</span>
                </Link>
                <Link
                  href="/comparateur"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-md border border-anthracite-line px-4 py-3 text-sm"
                >
                  <GitCompareArrows size={17} className="text-copper" /> Comparer
                  <span className="num ml-auto text-mist">{compare.length}/3</span>
                </Link>
              </div>
            </nav>
            <div className="container-site grid gap-3 border-t border-anthracite-line py-5">
              <ButtonLink href="/vehicules" size="lg" onClick={() => setOpen(false)}>
                Découvrir les véhicules
              </ButtonLink>
              <div className="grid grid-cols-2 gap-3">
                <ExternalButtonLink href={`tel:${siteConfig.contact.phoneHref}`} variant="outline-light" icon={<Phone size={17} />}>
                  Appeler
                </ExternalButtonLink>
                <ExternalButtonLink
                  href={whatsappLink(genericWhatsappMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="whatsapp"
                  icon={<WhatsAppIcon className="h-[17px] w-[17px]" />}
                >
                  WhatsApp
                </ExternalButtonLink>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
