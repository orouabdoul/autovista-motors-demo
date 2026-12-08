"use client";

import { useCallback, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { Button, ExternalButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { Dialog } from "@/components/ui/dialog";
import { TestDriveForm, type VehicleOption } from "@/components/forms/test-drive-form";
import { FavoriteButton } from "@/components/vehicles/favorite-button";
import { CompareToggle } from "@/components/vehicles/compare-toggle";
import { ShareButton } from "@/components/vehicles/share-button";
import { siteConfig } from "@/lib/site-config";
import { formatPrice } from "@/lib/format";
import { absoluteUrl, vehicleWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import type { Vehicle } from "@/lib/types";

/**
 * Bloc d'actions de la fiche véhicule + barre d'actions fixe sur mobile.
 * Le formulaire d'essai s'ouvre dans une fenêtre, prérempli avec le véhicule.
 */
export function VehicleActions({ vehicle: v, options }: { vehicle: Vehicle; options: VehicleOption[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const label = `${v.brand} ${v.model}`;
  const path = `/vehicules/${v.slug}`;
  const wa = whatsappLink(vehicleWhatsappMessage(v, absoluteUrl(path)));

  return (
    <>
      <div className="grid gap-3">
        <Button size="lg" onClick={() => setOpen(true)} icon={<CalendarCheck size={18} />}>
          Demander un essai
        </Button>
        <ExternalButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="whatsapp" size="lg" icon={<WhatsAppIcon className="h-5 w-5" />}>
          Contacter sur WhatsApp
        </ExternalButtonLink>
        <div className="grid grid-cols-2 gap-3">
          <CompareToggle id={v.id} label={label} variant="button" />
          <ShareButton title={`${label} ${v.version} | ${siteConfig.name}`} text={`${label} ${v.version} (${v.year}), ${formatPrice(v.price)}`} path={path} />
        </div>
        <FavoriteButton id={v.id} label={label} variant="inline" />
      </div>

      {/* Barre fixe mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-steel">{label}</p>
            <p className="num truncate text-[15px] font-bold">{formatPrice(v.price)}</p>
          </div>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contacter sur WhatsApp"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-[#1f7a4d] text-white"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
          <Button onClick={() => setOpen(true)} className="h-11 shrink-0 px-4">
            Essai
          </Button>
        </div>
      </div>

      <Dialog open={open} onClose={close} title="Demander un essai" description={`${label} ${v.version}, ${v.year}. Un conseiller vous rappelle pour confirmer le créneau.`}>
        <TestDriveForm vehicles={options} defaultVehicle={v.slug} onDone={close} />
      </Dialog>
    </>
  );
}
