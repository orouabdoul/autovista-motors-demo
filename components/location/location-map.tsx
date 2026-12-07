"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, ExternalLink, MapPin, Navigation } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { siteConfig } from "@/lib/site-config";
import { directionsUrl, fullAddress, getOpenStatus, mapEmbedUrl, mapsUrl, wazeUrl } from "@/lib/location";

/* ------------------------------------------------------------------ */
/* Statut « ouvert / fermé » : calculé dans le navigateur, mis à jour  */
/* chaque minute, sans écart d'hydratation (vide côté serveur).        */
/* ------------------------------------------------------------------ */

function subscribeMinute(callback: () => void) {
  const id = window.setInterval(callback, 60_000);
  return () => window.clearInterval(id);
}

function useOpenStatus() {
  const key = useSyncExternalStore(
    subscribeMinute,
    () => {
      const s = getOpenStatus();
      return `${s.open ? 1 : 0}|${s.label}`;
    },
    () => null,
  );
  if (!key) return null;
  const [open, label] = key.split("|");
  return { open: open === "1", label };
}

export function OpenStatusBadge({ tone = "light" }: { tone?: "light" | "dark" }) {
  const status = useOpenStatus();
  if (!status) return <span className="inline-block h-6" aria-hidden />;
  const text = tone === "dark" ? "text-ivory" : "text-graphite";
  return (
    <span className={`inline-flex items-center gap-2 text-[13.5px] font-semibold ${text}`}>
      <span className="relative flex h-2.5 w-2.5" aria-hidden>
        {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status.open ? "bg-emerald-500" : "bg-mist"}`} />
      </span>
      {status.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Carte intégrée                                                      */
/* ------------------------------------------------------------------ */

/**
 * Carte Google Maps intégrée, chargée à l'approche de l'écran.
 * Un fond graphique s'affiche pendant le chargement ; si la carte ne
 * se charge pas (réseau, bloqueur), un message propose d'ouvrir Maps.
 */
export function MapFrame({ className = "", zoom = 16 }: { className?: string; zoom?: number }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    if (state !== "loading") return;
    const t = window.setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), 12_000);
    return () => window.clearTimeout(t);
  }, [state]);

  return (
    <div className={`relative isolate overflow-hidden bg-anthracite ${className}`}>
      {/* Fond pendant le chargement : plan stylisé */}
      <div
        aria-hidden
        className={`absolute inset-0 transition-opacity duration-700 ${state === "ready" ? "opacity-0" : "opacity-100"}`}
        style={{
          backgroundImage:
            "linear-gradient(var(--color-anthracite-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-anthracite-line) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div className="absolute inset-x-0 top-[62%] h-10 -rotate-3 bg-graphite/70" />
        <div className="absolute inset-y-0 left-[38%] w-6 rotate-6 bg-graphite/50" />
      </div>

      <iframe
        title={`Carte : ${siteConfig.name}, ${fullAddress()}`}
        src={mapEmbedUrl(zoom)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        onLoad={() => setState("ready")}
        className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />

      {state !== "ready" && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center">
          <div className="pointer-events-auto max-w-xs">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-copper text-graphite shadow-[0_0_0_10px_rgb(217_121_54/0.18)]">
              <MapPin size={26} aria-hidden />
            </span>
            {state === "loading" ? (
              <p className="mt-4 text-sm text-ivory/80" role="status">
                Chargement de la carte…
              </p>
            ) : (
              <>
                <p className="mt-4 text-sm text-ivory">La carte n'a pas pu se charger.</p>
                <a
                  href={mapsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-copper hover:underline"
                >
                  Ouvrir dans Google Maps <ExternalLink size={14} aria-hidden />
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carte d'informations : adresse, horaires, itinéraire                */
/* ------------------------------------------------------------------ */

export function LocationCard({ className = "", showHours = true }: { className?: string; showHours?: boolean }) {
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);
  const { contact } = siteConfig;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(`${siteConfig.name}, ${fullAddress()}`);
      setCopied(true);
      notify({ title: "Adresse copiée", description: fullAddress() });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify({ title: "Copie impossible", description: fullAddress(), tone: "warning" });
    }
  }

  return (
    <div className={`rounded-xl bg-ivory p-6 text-graphite shadow-[0_30px_60px_-25px_rgb(0_0_0/0.55)] ring-1 ring-black/5 ${className}`}>
      <div className="flex items-start gap-3.5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-graphite text-copper">
          <MapPin size={20} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[17px] leading-tight font-semibold [font-stretch:112%]">{siteConfig.name}</p>
          <address className="mt-1 text-[14.5px] leading-snug text-steel not-italic">
            {contact.addressLine}
            <br />
            {contact.city}, {contact.country}
          </address>
          {contact.landmark && <p className="mt-1 text-[13px] text-steel">{contact.landmark}</p>}
        </div>
      </div>

      {showHours && (
        <div className="mt-5 border-t border-line pt-4">
          <OpenStatusBadge />
          <dl className="mt-3 space-y-1 text-[13.5px]">
            {siteConfig.hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-6">
                <dt className="text-steel">{h.days}</dt>
                <dd className="num font-medium">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="mt-5 grid gap-2">
        <a
          href={directionsUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-copper px-4 text-sm font-semibold text-graphite transition-colors hover:bg-copper-strong"
        >
          <Navigation size={17} aria-hidden /> Itinéraire
        </a>
        <div className="grid grid-cols-[1.35fr_1fr_1fr] gap-2">
          <a
            href={mapsUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md border border-graphite/20 px-2 text-[13px] font-semibold transition-colors hover:border-graphite"
          >
            Google Maps
          </a>
          <a
            href={wazeUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md border border-graphite/20 px-2 text-[13px] font-semibold transition-colors hover:border-graphite"
          >
            Waze
          </a>
          <button
            type="button"
            onClick={copyAddress}
            className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-graphite/20 px-2 text-[13px] font-semibold transition-colors hover:border-graphite"
            aria-label="Copier l'adresse"
          >
            {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
            Copier
          </button>
        </div>
      </div>
    </div>
  );
}
