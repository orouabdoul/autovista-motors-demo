"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { useGarage } from "@/components/providers/garage-provider";

export function CompareToggle({
  id,
  label,
  variant = "chip",
}: {
  id: string;
  label: string;
  variant?: "chip" | "button";
}) {
  const { isCompared, toggleCompare, ready } = useGarage();
  const active = ready && isCompared(id);

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => toggleCompare(id, label)}
        aria-pressed={active}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors ${
          active ? "border-graphite bg-graphite text-ivory" : "border-graphite/20 text-graphite hover:border-graphite"
        }`}
      >
        {active ? <Check size={17} aria-hidden /> : <GitCompareArrows size={17} aria-hidden />}
        {active ? "Dans le comparateur" : "Comparer"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleCompare(id, label)}
      aria-pressed={active}
      aria-label={active ? `Retirer ${label} du comparateur` : `Ajouter ${label} au comparateur`}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors ${
        active ? "bg-graphite text-ivory" : "text-steel hover:bg-graphite/6 hover:text-graphite"
      }`}
    >
      {active ? <Check size={15} aria-hidden /> : <GitCompareArrows size={15} aria-hidden />}
      {active ? "Comparé" : "Comparer"}
    </button>
  );
}
