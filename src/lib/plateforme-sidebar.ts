/** Configuration des sidebars plateforme & superadmin (largeurs px synchronisées layout + nav) */

import type { AppRouteKey } from "@/i18n/app";
import {
  BarChart3,
  Banknote,
  Building2,
  Cpu,
  CreditCard,
  FileBarChart,
  Globe,
  Key,
  LayoutDashboard,
  Settings,
  User,
  Users,
  Webhook,
  type LucideIcon,
} from "lucide-react";

export const PLATEFORME_SIDEBAR_EXPANDED = 240;
export const PLATEFORME_SIDEBAR_COLLAPSED = 72;

export type PlateformeNavItem = {
  href: AppRouteKey;
  icon: LucideIcon;
  onboarding?: string;
};

export const PLATEFORME_ADMIN_NAV: PlateformeNavItem[] = [
  { href: "/dashboard",  icon: LayoutDashboard, onboarding: "nav-dashboard" },
  { href: "/templates",  icon: Globe,            onboarding: "nav-templates" },
  { href: "/cles-api",   icon: Key,              onboarding: "nav-api-keys" },
  { href: "/webhook",    icon: Webhook,          onboarding: "nav-webhook" },
  { href: "/statistiques", icon: BarChart3,      onboarding: "nav-stats" },
  { href: "/rapports",   icon: FileBarChart,     onboarding: "nav-rapports" },
  { href: "/abonnement", icon: CreditCard,       onboarding: "nav-subscription" },
  { href: "/profil",     icon: User },
];

export const SUPERADMIN_NAV: PlateformeNavItem[] = [
  { href: "/dashboard",       icon: LayoutDashboard, onboarding: "nav-dashboard" },
  { href: "/plateformes",     icon: Building2,       onboarding: "nav-plateformes" },
  { href: "/particuliers",    icon: Users,           onboarding: "nav-particuliers" },
  { href: "/capteurs",        icon: Cpu,             onboarding: "nav-capteurs" },
  { href: "/abonnements",     icon: CreditCard,      onboarding: "nav-abonnements" },
  { href: "/chiffre-affaires",icon: Banknote,        onboarding: "nav-chiffre-affaires" },
  { href: "/statistiques",    icon: BarChart3,       onboarding: "nav-stats" },
  { href: "/rapports",        icon: FileBarChart,    onboarding: "nav-rapports" },
  { href: "/parametres",      icon: Settings,        onboarding: "nav-parametres" },
  { href: "/profil",          icon: User },
];
