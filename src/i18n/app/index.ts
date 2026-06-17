import type { Locale } from "@/i18n";
import { appFr } from "./fr";
import { appEn } from "./en";
import type { AppContent, AppRouteKey } from "./types";

export type { AppContent, AppRouteKey };

const dictionaries: Record<Locale, AppContent> = {
  fr: appFr,
  en: appEn,
};

export function getAppContent(locale: Locale): AppContent {
  return dictionaries[locale] ?? appFr;
}

export function getPageTitle(pathname: string, app: AppContent): string {
  const routes = app.routes as Record<string, string>;
  if (routes[pathname]) return routes[pathname];

  for (const [route, label] of Object.entries(routes)) {
    if (pathname.startsWith(`${route}/`)) return label;
  }

  return app.chrome.appName;
}

export function getBreadcrumbLabel(segment: string, app: AppContent): string {
  return app.breadcrumbSegments[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1);
}
