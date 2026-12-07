"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Search } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { siteConfig } from "@/lib/site-config";
import { genericWhatsappMessage, whatsappLink } from "@/lib/whatsapp";

/**
 * Barre de contact fixe sur mobile. Masquée sur la fiche véhicule, qui
 * affiche sa propre barre d'actions contextualisée.
 */
export function MobileContactBar() {
  const pathname = usePathname();
  if (/^\/vehicules\/[^/]+$/.test(pathname)) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-anthracite-line bg-graphite/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="grid grid-cols-3 gap-2">
        <a
          href={`tel:${siteConfig.contact.phoneHref}`}
          className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-md text-[11.5px] font-medium text-ivory active:bg-white/8"
        >
          <Phone size={18} aria-hidden />
          Appeler
        </a>
        <a
          href={whatsappLink(genericWhatsappMessage())}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-md bg-[#1f7a4d] text-[11.5px] font-semibold text-white"
        >
          <WhatsAppIcon className="h-[18px] w-[18px]" />
          WhatsApp
        </a>
        <Link
          href="/vehicules"
          className="flex h-12 flex-col items-center justify-center gap-0.5 rounded-md text-[11.5px] font-medium text-ivory active:bg-white/8"
        >
          <Search size={18} aria-hidden />
          Véhicules
        </Link>
      </div>
    </div>
  );
}
