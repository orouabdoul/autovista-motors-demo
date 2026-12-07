"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { useGarage } from "@/components/providers/garage-provider";

export function FavoriteButton({
  id,
  label,
  variant = "overlay",
}: {
  id: string;
  label: string;
  variant?: "overlay" | "inline";
}) {
  const { isFavorite, toggleFavorite, ready } = useGarage();
  const active = ready && isFavorite(id);

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={() => toggleFavorite(id, label)}
        aria-pressed={active}
        className={`inline-flex h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold transition-colors ${
          active ? "border-copper bg-copper/10 text-copper-ink" : "border-graphite/20 text-graphite hover:border-graphite"
        }`}
      >
        <motion.span key={String(active)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 15 }}>
          <Heart size={18} className={active ? "fill-copper text-copper" : ""} aria-hidden />
        </motion.span>
        {active ? "Dans vos favoris" : "Ajouter aux favoris"}
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(id, label);
      }}
      aria-pressed={active}
      aria-label={active ? `Retirer ${label} des favoris` : `Ajouter ${label} aux favoris`}
      className={`grid h-10 w-10 place-items-center rounded-full backdrop-blur-md transition-colors ${
        active ? "bg-ivory text-copper" : "bg-graphite/55 text-ivory hover:bg-graphite/80"
      }`}
    >
      <motion.span
        key={String(active)}
        initial={{ scale: active ? 0.4 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 700, damping: 14 }}
        className="grid place-items-center"
      >
        <Heart size={18} className={active ? "fill-copper" : ""} aria-hidden />
      </motion.span>
    </motion.button>
  );
}
