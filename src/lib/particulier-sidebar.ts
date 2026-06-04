/** Largeurs de la sidebar particulier (px) — synchronisées layout + nav */

export const PARTICULIER_SIDEBAR_EXPANDED = 240;
export const PARTICULIER_SIDEBAR_COLLAPSED = 72;

export type ParticulierNavItem = {
  label: string;
  href: string;
  onboarding?: string;
};

export const PARTICULIER_NAV: ParticulierNavItem[] = [
  { label: "Accueil", href: "/dashboard", onboarding: "nav-dashboard" },
  { label: "Objets", href: "/objects", onboarding: "nav-objects" },
  { label: "Alertes", href: "/alerts", onboarding: "nav-alerts" },
  { label: "Rapports", href: "/rapports" },
  { label: "Abonnement", href: "/abonnement", onboarding: "nav-subscription" },
  { label: "Profil", href: "/profil" },
];
