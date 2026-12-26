"use client";

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  type Locale,
  LOCALE_STORAGE_KEY,
  detectBrowserLocale,
  getMessages,
  isRtl,
  isValidLocale,
} from "@/i18n";
import type { Messages } from "@/i18n/locales/fr";
import { setActiveLocale } from "@/i18n/tr";

interface I18nContextValue {
  locale: Locale;
  messages: Messages;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * La langue vit hors de React (localStorage) : le serveur et l'hydratation
 * utilisent « fr », puis le client bascule sur la langue enregistrée.
 */
let currentLocale: Locale | null = null;
const localeListeners = new Set<() => void>();

function subscribeLocale(listener: () => void) {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function getLocaleSnapshot(): Locale {
  if (currentLocale === null) {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    currentLocale = isValidLocale(stored) ? stored : detectBrowserLocale();
  }
  return currentLocale;
}

const getServerLocale = (): Locale => "fr";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getServerLocale,
  );

  // Posé pendant le rendu : `tr()` doit déjà être dans la bonne langue quand les enfants s'affichent.
  setActiveLocale(locale);

  const setLocale = useCallback((next: Locale) => {
    currentLocale = next;
    localeListeners.forEach((listener) => listener());
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
  }, [locale]);

  const messages = useMemo(() => getMessages(locale), [locale]);
  const dir: "ltr" | "rtl" = isRtl(locale) ? "rtl" : "ltr";

  const value = useMemo(
    () => ({
      locale,
      messages,
      dir,
      setLocale,
      t: messages,
    }),
    [locale, messages, dir, setLocale]
  );

  // La clé remonte l'arbre au changement de langue : les textes de `tr()` sont ainsi recalculés
  // même dans les composants qui ne lisent pas ce contexte.
  return (
    <I18nContext.Provider value={value}>
      <Fragment key={locale}>{children}</Fragment>
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
