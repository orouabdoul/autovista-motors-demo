"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { siteConfig } from "@/lib/site-config";

const STORAGE_KEY = "autovista-demo-pitch-closed";

/**
 * Carte de démonstration : rappelle que la concession est fictive et
 * propose au visiteur (un concessionnaire) de demander le même site.
 * Affichée uniquement en mode démonstration, après quelques secondes,
 * et masquable pour la durée de la visite.
 */
export function DemoPitch() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!siteConfig.demoMode) return;
    let closed = false;
    try {
      closed = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      closed = false;
    }
    if (closed) return;
    const timer = window.setTimeout(() => setVisible(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!siteConfig.demoMode || !visible) return null;

  const close = () => {
    setVisible(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* stockage indisponible : la carte réapparaîtra à la prochaine visite */
    }
  };

  const { credit } = siteConfig;
  const forDealer = siteConfig.preparedFor;
  const message = forDealer
    ? `Bonjour ${credit.name}, j'ai vu la maquette préparée pour ${forDealer}. Je souhaite en parler.`
    : `Bonjour ${credit.name}, j'ai vu la démo ${siteConfig.name}. Je voudrais le même site pour ma concession.`;
  const href = `https://wa.me/${credit.whatsapp}?text=${encodeURIComponent(message)}`;
  // Sur la fiche véhicule, la barre d'actions mobile occupe aussi le bas de l'écran.
  const onVehiclePage = /^\/vehicules\/[^/]+$/.test(pathname);

  return (
    <aside
      aria-label="Site de démonstration"
      className={`fixed inset-x-3 z-40 rounded-lg border border-anthracite-line bg-graphite/95 p-4 text-ivory shadow-2xl backdrop-blur md:inset-x-auto md:bottom-5 md:right-5 md:max-w-sm ${
        onVehiclePage ? "bottom-[92px]" : "bottom-[84px]"
      }`}
    >
      <button
        type="button"
        onClick={close}
        aria-label="Fermer"
        className="absolute top-2.5 right-2.5 rounded-md p-1 text-mist hover:bg-white/8 hover:text-ivory"
      >
        <X size={16} aria-hidden />
      </button>
      <p className="pr-6 text-[11.5px] font-semibold tracking-wide text-copper uppercase">
        {forDealer ? `Maquette pour ${forDealer}` : "Démo · concession fictive"}
      </p>
      <p className="mt-1.5 pr-4 text-[14px] leading-snug">
        {forDealer ? "Cette maquette a été préparée par " : "Ce site a été créé par "}
        <a href={credit.portfolio} target="_blank" rel="noopener" className="font-semibold underline-offset-4 hover:underline">
          {credit.name}
        </a>
        , {credit.role.toLowerCase()}.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1f7a4d] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1a6942]"
      >
        <WhatsAppIcon className="h-[18px] w-[18px]" />
        {forDealer ? "Je veux ce site" : "Le même site pour ma concession"}
      </a>
    </aside>
  );
}
