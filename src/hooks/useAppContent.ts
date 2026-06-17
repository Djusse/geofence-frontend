"use client";

import { useI18n } from "@/contexts/I18nProvider";
import { getAppContent } from "@/i18n/app";

export function useAppContent() {
  const { locale } = useI18n();
  return getAppContent(locale);
}
