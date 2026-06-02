/**
 * Client-side cache with TTL — Requirements 14.5, 22.2
 */

const CACHE_PREFIX = "geofence_cache_";

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export function cacheSet<T>(key: string, data: T, ttlMs: number): void {
  if (typeof window === "undefined") return;
  const entry: CacheEntry<T> = {
    data,
    expiresAt: Date.now() + ttlMs,
  };
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Quota exceeded — ignore
  }
}

export function cacheGet<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() > entry.expiresAt) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function cacheRemove(key: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(`${CACHE_PREFIX}${key}`);
}

export function cacheClearAll(): void {
  if (typeof window === "undefined") return;
  const keys = Object.keys(localStorage).filter((k) =>
    k.startsWith(CACHE_PREFIX)
  );
  keys.forEach((k) => localStorage.removeItem(k));
}

/** Clés standard */
export const CACHE_KEYS = {
  objectsList: "objects_list",
  alertsList: "alerts_list",
} as const;

export const CACHE_TTL = {
  short: 60_000,
  medium: 5 * 60_000,
  long: 30 * 60_000,
} as const;
