"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Petit store persistant basé sur LocalStorage, compatible avec le rendu
 * serveur : côté serveur et pendant l'hydratation, la liste est vide ;
 * elle est ensuite lue depuis le navigateur sans erreur d'hydratation.
 * Les onglets ouverts se synchronisent grâce à l'évènement « storage ».
 */

type Listener = () => void;

const EMPTY: string[] = [];
const cache = new Map<string, string[]>();
const listeners = new Map<string, Set<Listener>>();

function read(key: string): string[] {
  if (cache.has(key)) return cache.get(key)!;
  let value: string[] = EMPTY;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    value = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
  } catch {
    value = EMPTY;
  }
  cache.set(key, value);
  return value;
}

function write(key: string, value: string[]) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée stricte) : on garde l'état en mémoire.
  }
  listeners.get(key)?.forEach((l) => l());
}

function subscribe(key: string, listener: Listener) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === key) {
      cache.delete(key);
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.get(key)?.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePersistentList(key: string) {
  const list = useSyncExternalStore(
    useCallback((l: Listener) => subscribe(key, l), [key]),
    () => read(key),
    () => EMPTY,
  );

  const set = useCallback(
    (updater: (prev: string[]) => string[]) => {
      write(key, updater(read(key)));
    },
    [key],
  );

  return [list, set] as const;
}

export const STORAGE_KEYS = {
  favorites: "autovista:favoris",
  compare: "autovista:comparateur",
} as const;

export const COMPARE_LIMIT = 3;
