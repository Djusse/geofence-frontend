/** Largeurs de la sidebar particulier (px) — synchronisées layout + nav */

import type { AppRouteKey } from "@/i18n/app";

export const PARTICULIER_SIDEBAR_EXPANDED = 240;
export const PARTICULIER_SIDEBAR_COLLAPSED = 72;

export type ParticulierNavItem = {
  href: AppRouteKey;
  onboarding?: string;
};

export const PARTICULIER_NAV: ParticulierNavItem[] = [
  { href: "/dashboard",  onboarding: "nav-dashboard" },
  { href: "/objects",    onboarding: "nav-objects" },
  { href: "/alerts",     onboarding: "nav-alerts" },
  { href: "/rapports",   onboarding: "nav-rapports" },
  { href: "/abonnement", onboarding: "nav-subscription" },
  { href: "/profil",     onboarding: "nav-profil" },
];
