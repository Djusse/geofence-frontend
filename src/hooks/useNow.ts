"use client";

import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => listeners.forEach((l) => l()), TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Arrondi au pas de rafraîchissement : la valeur reste stable entre deux rendus. */
function getNow() {
  return Math.floor(Date.now() / TICK_MS) * TICK_MS;
}

/**
 * Heure courante (ms), rafraîchie toutes les 30 s par une minuterie unique.
 * Les libellés « il y a X min » restent ainsi à jour sans appeler `Date.now()`
 * pendant le rendu.
 */
export function useNow(): number {
  return useSyncExternalStore(subscribe, getNow, getNow);
}
