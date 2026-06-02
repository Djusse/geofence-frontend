"use client";

/**
 * useTheme — hook for managing the application colour theme.
 *
 * Behaviour:
 *  - Reads the persisted preference from localStorage (key: "geofence-theme").
 *  - Falls back to the OS/browser preference when no value is stored.
 *  - Applies the `dark` class to <html> whenever the resolved theme is "sombre".
 *  - `setTheme` persists the choice and immediately updates the DOM.
 *
 * Theme values:
 *  - "clair"  → force light mode
 *  - "sombre" → force dark mode
 *  - "auto"   → follow the OS preference (prefers-color-scheme)
 *
 * Requirements: 13.5, 13.6, 15.7
 */

import { useCallback, useEffect, useState } from "react";

export type Theme = "clair" | "sombre" | "auto";

const STORAGE_KEY = "geofence-theme";

/** Returns the OS colour-scheme preference. */
function getSystemTheme(): "clair" | "sombre" {
  if (typeof window === "undefined") return "clair";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "sombre"
    : "clair";
}

/** Reads the stored preference, falling back to "auto". */
function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "auto";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "clair" || stored === "sombre" || stored === "auto") {
    return stored;
  }
  return "auto";
}

/** Applies or removes the `dark` class on <html>. */
function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  const resolved = theme === "auto" ? getSystemTheme() : theme;
  const html = document.documentElement;
  if (resolved === "sombre") {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme());

  // Apply theme on mount and whenever it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen for OS preference changes when theme is "auto"
  useEffect(() => {
    if (theme !== "auto") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("auto");
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    localStorage.setItem(STORAGE_KEY, newTheme);
    setThemeState(newTheme);
    applyTheme(newTheme);
  }, []);

  /** The currently resolved theme (never "auto"). */
  const resolvedTheme: "clair" | "sombre" =
    theme === "auto" ? getSystemTheme() : theme;

  return {
    /** The stored preference: "clair" | "sombre" | "auto" */
    theme,
    /** The effective theme after resolving "auto": "clair" | "sombre" */
    resolvedTheme,
    /** Persist and apply a new theme preference */
    setTheme,
    /** Convenience flags */
    isDark: resolvedTheme === "sombre",
    isLight: resolvedTheme === "clair",
  };
}

export default useTheme;
