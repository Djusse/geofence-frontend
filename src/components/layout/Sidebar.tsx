"use client";

import { tr } from "@/i18n/tr";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  BarChart3,
  Bell,
  Box,
  Building2,
  CreditCard,
  Cpu,
  FileBarChart,
  Globe,
  Key,
  LayoutDashboard,
  Settings,
  User,
  Users,
  Webhook,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GeofenceLogoIcon } from "@/components/branding/GeofenceLogo";
import { useAuth } from "@/hooks/useAuth";
import { RoleUtilisateur } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/store";
import { setSidebarOpen } from "@/store/slices/uiSlice";
import { ParticulierSidebar } from "./ParticulierSidebar";
import { PlateformeSidebar } from "./PlateformeSidebar";

// ---------------------------------------------------------------------------
// Nav item types
// ---------------------------------------------------------------------------

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

// ---------------------------------------------------------------------------
// Role-based navigation maps
// ---------------------------------------------------------------------------

const NAV_PARTICULIER: NavItem[] = [
  { get label() { return tr("Tableau de bord"); }, href: "/dashboard", icon: LayoutDashboard },
  { get label() { return tr("Mes Objets"); }, href: "/objects", icon: Box },
  { get label() { return tr("Mes Alertes"); }, href: "/alerts", icon: Bell },
  { get label() { return tr("Export & rapports"); }, href: "/rapports", icon: FileBarChart },
  { get label() { return tr("Mon Abonnement"); }, href: "/abonnement", icon: CreditCard },
  { get label() { return tr("Mon Profil"); }, href: "/profil", icon: User },
];

const NAV_PLATEFORME_ADMIN: NavItem[] = [
  { get label() { return tr("Tableau de bord"); }, href: "/dashboard", icon: LayoutDashboard },
  { get label() { return tr("Templates"); }, href: "/templates", icon: Globe },
  { get label() { return tr("Clés API"); }, href: "/cles-api", icon: Key },
  { label: "Webhook", href: "/webhook", icon: Webhook },
  { get label() { return tr("Statistiques"); }, href: "/statistiques", icon: BarChart3 },
  { get label() { return tr("Export & rapports"); }, href: "/rapports", icon: FileBarChart },
  { get label() { return tr("Abonnement"); }, href: "/abonnement", icon: CreditCard },
  { get label() { return tr("Profil"); }, href: "/profil", icon: User },
];

const NAV_SUPERADMIN: NavItem[] = [
  { get label() { return tr("Tableau de bord"); }, href: "/dashboard", icon: LayoutDashboard },
  { get label() { return tr("Plateformes"); }, href: "/plateformes", icon: Building2 },
  { get label() { return tr("Particuliers"); }, href: "/particuliers", icon: Users },
  { get label() { return tr("Capteurs"); }, href: "/capteurs", icon: Cpu },
  { get label() { return tr("Abonnements"); }, href: "/abonnements", icon: CreditCard },
  { get label() { return tr("Chiffre d'affaires"); }, href: "/chiffre-affaires", icon: Banknote },
  { get label() { return tr("Statistiques"); }, href: "/statistiques", icon: BarChart3 },
  { get label() { return tr("Export & rapports"); }, href: "/rapports", icon: FileBarChart },
  { get label() { return tr("Paramètres"); }, href: "/parametres", icon: Settings },
];

function navItemsForRole(role: RoleUtilisateur): NavItem[] {
  switch (role) {
    case RoleUtilisateur.SUPERADMIN:
      return NAV_SUPERADMIN;
    case RoleUtilisateur.PLATEFORME_ADMIN:
      return NAV_PLATEFORME_ADMIN;
    case RoleUtilisateur.PARTICULIER:
    default:
      return NAV_PARTICULIER;
  }
}

// ---------------------------------------------------------------------------
// NavLink
// ---------------------------------------------------------------------------

const ONBOARDING_ATTR: Partial<Record<string, string>> = {
  "/dashboard": "nav-dashboard",
  "/objects": "nav-objects",
  "/alerts": "nav-alerts",
  "/abonnement": "nav-subscription",
};

function NavLink({
  item,
  onClick,
  particulier,
}: {
  item: NavItem;
  onClick?: () => void;
  particulier?: boolean;
}) {
  const pathname = usePathname();
  const isActive =
    pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;
  const onboardingAttr = ONBOARDING_ATTR[item.href];

  return (
    <Link
      href={item.href}
      onClick={onClick}
      data-onboarding={onboardingAttr}
      className={cn(
        "flex items-center gap-3 text-sm font-medium transition-colors min-h-[44px] touch-manipulation",
        particulier
          ? cn(
              "rounded-full px-4 py-2.5",
              isActive
                ? "bg-[#061939] text-white shadow-sm shadow-[#061939]/20"
                : "text-slate-600 hover:bg-[#fff5ee] hover:text-[#f35704]"
            )
          : cn(
              "rounded-lg px-3 py-2.5",
              isActive
                ? "bg-[#061939] text-white"
                : "text-muted-foreground hover:bg-[#fff5ee] hover:text-[#f35704]"
            )
      )}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Sidebar content (shared between desktop and mobile)
// ---------------------------------------------------------------------------

function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const { utilisateur, isParticulier } = useAuth();

  const role = utilisateur?.role ?? RoleUtilisateur.PARTICULIER;
  const navItems = navItemsForRole(role);

  const initials = utilisateur
    ? `${utilisateur.prenom.charAt(0)}${utilisateur.nom.charAt(0)}`.toUpperCase()
    : "?";

  const fullName = utilisateur
    ? `${utilisateur.prenom} ${utilisateur.nom}`
    : "Utilisateur";

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 px-4">
        <GeofenceLogoIcon tint="night" className="size-[1.8rem]" />
        <span className="text-lg font-bold tracking-tight text-[#061939]">
          Yowfencer
        </span>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label={tr("Navigation principale")}>
        <ul className="flex flex-col gap-1" role="list">
          {navItems.map((item) => (
            <li key={item.href}>
              <NavLink item={item} onClick={onNavClick} particulier={isParticulier} />
            </li>
          ))}
        </ul>
      </nav>

      <Separator />

      {/* User info footer */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar size="sm">
          <AvatarFallback
            className={cn(
              isParticulier && "bg-[#f35704] text-white font-semibold"
            )}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{fullName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {utilisateur?.email ?? ""}
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

/**
 * Application sidebar — fixed on desktop, slide-out drawer on mobile.
 * Requirements: 2.1, 13.1, 13.3
 */
export function Sidebar() {
  const { isParticulier, isOrgAdmin, isSuperAdmin } = useAuth();

  if (isParticulier) {
    return <ParticulierSidebar />;
  }

  if (isOrgAdmin || isSuperAdmin) {
    return <PlateformeSidebar />;
  }

  return <DefaultSidebar />;
}

function DefaultSidebar() {
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);

  const closeSidebar = () => dispatch(setSidebarOpen(false));
  const asideClass = "border-r bg-background";

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  return (
    <>
      {/* ── Desktop: fixed sidebar ── */}
      <aside
        className={cn(
          "hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:z-40",
          asideClass
        )}
        aria-label={tr("Barre latérale")}
      >
        <SidebarContent />
      </aside>

      {/* ── Mobile: overlay + slide-out drawer ── */}
      {sidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            aria-hidden
            onClick={closeSidebar}
          />

          {/* Drawer */}
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-50 w-[min(18rem,85vw)] flex flex-col shadow-xl lg:hidden animate-in slide-in-from-left duration-200",
              asideClass
            )}
            aria-label={tr("Barre latérale")}
            role="dialog"
            aria-modal="true"
          >
            {/* Close button */}
            <div className="absolute top-3 right-3">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={closeSidebar}
                aria-label={tr("Fermer le menu")}
              >
                <X className="size-4" />
              </Button>
            </div>

            <SidebarContent onNavClick={closeSidebar} />
          </aside>
        </>
      )}
    </>
  );
}

export default Sidebar;
