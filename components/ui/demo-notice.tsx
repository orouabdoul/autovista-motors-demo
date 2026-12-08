import { Info } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

/** Mention de transparence : données de démonstration */
export function DemoNotice({
  children,
  tone = "light",
  className = "",
}: {
  children?: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  if (!siteConfig.demoMode) return null;
  const styles =
    tone === "dark" ? "border-anthracite-line bg-graphite-soft text-mist" : "border-line bg-white/60 text-steel";
  return (
    <p className={`flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-[13px] leading-snug ${styles} ${className}`}>
      <Info size={15} className="mt-0.5 shrink-0 text-copper" aria-hidden />
      <span>
        {children ??
          (siteConfig.preparedFor
            ? `Maquette préparée pour ${siteConfig.preparedFor} : les véhicules, prix et kilométrages sont des exemples. Aucune annonce ne correspond à un véhicule disponible.`
            : "Site de démonstration : véhicules, prix, kilométrages et coordonnées sont fictifs. Aucune annonce ne correspond à un véhicule disponible.")}
      </span>
    </p>
  );
}

export function DemoTag({ className = "" }: { className?: string }) {
  if (!siteConfig.demoMode) return null;
  return (
    <span className={`inline-flex items-center rounded-full bg-graphite/80 px-2 py-0.5 text-[11px] font-medium text-ivory backdrop-blur ${className}`}>
      Annonce fictive
    </span>
  );
}

/** Mention discrète dans les cartes, hors des photos */
export function DemoCaption({ className = "" }: { className?: string }) {
  if (!siteConfig.demoMode) return null;
  return <span className={`shrink-0 text-[11.5px] text-steel ${className}`}>Annonce fictive</span>;
}
