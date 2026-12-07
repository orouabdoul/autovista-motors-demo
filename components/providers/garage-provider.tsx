"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { COMPARE_LIMIT, STORAGE_KEYS, usePersistentList } from "@/lib/storage";
import { useToast } from "@/components/providers/toast-provider";

interface GarageContextValue {
  /** true une fois les données du navigateur chargées */
  ready: boolean;
  favorites: string[];
  compare: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string, label?: string) => void;
  clearFavorites: () => void;
  isCompared: (id: string) => boolean;
  toggleCompare: (id: string, label?: string) => void;
  replaceCompare: (oldId: string, newId: string) => void;
  addToCompare: (id: string) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
}

const GarageContext = createContext<GarageContextValue | null>(null);

const noopSubscribe = () => () => {};

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = usePersistentList(STORAGE_KEYS.favorites);
  const [compare, setCompare] = usePersistentList(STORAGE_KEYS.compare);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const { notify } = useToast();

  const toggleFavorite = useCallback(
    (id: string, label?: string) => {
      const had = favorites.includes(id);
      setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      notify(
        had
          ? { title: "Retiré des favoris", description: label }
          : { title: "Ajouté aux favoris", description: label, action: { label: "Voir mes favoris", href: "/favoris" } },
      );
    },
    [favorites, setFavorites, notify],
  );

  const toggleCompare = useCallback(
    (id: string, label?: string) => {
      if (compare.includes(id)) {
        setCompare((prev) => prev.filter((x) => x !== id));
        notify({ title: "Retiré du comparateur", description: label });
        return;
      }
      if (compare.length >= COMPARE_LIMIT) {
        notify({
          title: "Comparateur complet",
          description: `Retirez un véhicule pour en ajouter un autre (${COMPARE_LIMIT} maximum).`,
          tone: "warning",
          action: { label: "Ouvrir le comparateur", href: "/comparateur" },
        });
        return;
      }
      setCompare((prev) => [...prev, id]);
      notify({
        title: `Ajouté au comparateur (${compare.length + 1}/${COMPARE_LIMIT})`,
        description: label,
        action: { label: "Comparer", href: "/comparateur" },
      });
    },
    [compare, setCompare, notify],
  );

  const value = useMemo<GarageContextValue>(
    () => ({
      ready,
      favorites,
      compare,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      clearFavorites: () => setFavorites(() => []),
      isCompared: (id) => compare.includes(id),
      toggleCompare,
      addToCompare: (id) =>
        setCompare((prev) => (prev.includes(id) || prev.length >= COMPARE_LIMIT ? prev : [...prev, id])),
      replaceCompare: (oldId, newId) =>
        setCompare((prev) => (prev.includes(newId) ? prev : prev.map((x) => (x === oldId ? newId : x)))),
      removeFromCompare: (id) => setCompare((prev) => prev.filter((x) => x !== id)),
      clearCompare: () => setCompare(() => []),
    }),
    [ready, favorites, compare, toggleFavorite, toggleCompare, setFavorites, setCompare],
  );

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) throw new Error("useGarage doit être utilisé dans <GarageProvider>");
  return ctx;
}
