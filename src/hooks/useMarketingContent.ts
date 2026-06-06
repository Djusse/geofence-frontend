"use client";

import { useI18n } from "@/contexts/I18nProvider";
import { getMarketingContent } from "@/i18n/marketing";

export function useMarketingContent() {
  const { locale } = useI18n();
  return getMarketingContent(locale);
}
