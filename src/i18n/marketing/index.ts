import type { Locale } from "@/i18n";
import { marketingFr } from "./fr";
import { marketingEn } from "./en";
import type { MarketingContent } from "./types";

export type { MarketingContent };

const dictionaries: Record<Locale, MarketingContent> = {
  fr: marketingFr,
  en: marketingEn,
};

export function getMarketingContent(locale: Locale): MarketingContent {
  return dictionaries[locale] ?? marketingFr;
}
