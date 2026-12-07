"use client";

import { AnimatePresence, motion } from "motion/react";
import { GitCompareArrows, Heart, Trash2 } from "lucide-react";
import { useGarage } from "@/components/providers/garage-provider";
import { VehicleCard, VehicleCardSkeleton } from "@/components/vehicles/vehicle-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { COMPARE_LIMIT } from "@/lib/storage";
import type { Vehicle } from "@/lib/types";

export function FavoritesList({ vehicles }: { vehicles: Vehicle[] }) {
  const { favorites, ready, clearFavorites, compare, addToCompare } = useGarage();
  const items = favorites.map((id) => vehicles.find((v) => v.id === id)).filter((v): v is Vehicle => Boolean(v));

  if (!ready) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <VehicleCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-graphite/25 bg-white px-6 py-16 text-center">
        <Heart size={36} strokeWidth={1.5} className="mx-auto text-copper" aria-hidden />
        <h2 className="mt-5 text-2xl font-semibold [font-stretch:112%]">Aucun favori pour le moment</h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-steel">
          Touchez le cœur sur une photo de véhicule pour l'enregistrer ici et le retrouver plus tard.
        </p>
        <ButtonLink href="/vehicules" className="mt-8">
          Parcourir le catalogue
        </ButtonLink>
      </div>
    );
  }

  const room = COMPARE_LIMIT - compare.length;
  const comparable = items.filter((v) => !compare.includes(v.id)).slice(0, Math.max(room, 0));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="num text-[15px]">
          <strong className="text-[20px] [font-stretch:112%]">{items.length}</strong>
          <span className="text-steel"> véhicule{items.length > 1 ? "s" : ""} enregistré{items.length > 1 ? "s" : ""}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {items.length > 1 && comparable.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              icon={<GitCompareArrows size={15} />}
              onClick={() => comparable.forEach((v) => addToCompare(v.id))}
            >
              {comparable.length > 1 ? `Comparer ${comparable.length} favoris` : "Ajouter au comparateur"}
            </Button>
          )}
          <Button variant="ghost-dark" size="sm" icon={<Trash2 size={15} />} onClick={clearFavorites}>
            Vider la liste
          </Button>
        </div>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>
          {items.map((v) => (
            <motion.li key={v.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <VehicleCard vehicle={v} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
