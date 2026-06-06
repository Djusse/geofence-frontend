"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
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

interface I18nContextValue {
  locale: Locale;
  messages: Messages;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("fr");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    setLocaleState(
      isValidLocale(stored) ? stored : detectBrowserLocale()
    );
    setHydrated(true);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
    document.documentElement.lang = next;
    document.documentElement.dir = isRtl(next) ? "rtl" : "ltr";
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
  }, [locale, hydrated]);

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

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
