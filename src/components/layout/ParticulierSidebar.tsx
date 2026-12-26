"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Box,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileBarChart,
  LayoutDashboard,
  User,
  X,
} from "lucide-react";
import { GeofenceLogoIcon } from "@/components/branding/GeofenceLogo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  PARTICULIER_NAV,
  PARTICULIER_SIDEBAR_COLLAPSED,
  PARTICULIER_SIDEBAR_EXPANDED,
} from "@/lib/particulier-sidebar";
import { useAppContent } from "@/hooks/useAppContent";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  setSidebarOpen,
  toggleSidebarCollapsed,
} from "@/store/slices/uiSlice";

const NAV_ICONS = {
  "/dashboard": LayoutDashboard,
  "/objects": Box,
  "/alerts": Bell,
  "/rapports": FileBarChart,
  "/abonnement": CreditCard,
  "/profil": User,
} as const;

function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface ParticulierNavItemProps {
  href: string;
  label: string;
  onboarding?: string;
  collapsed: boolean;
  onNavigate?: () => void;
}

function ParticulierNavItem({
  href,
  label,
  onboarding,
  collapsed,
  onNavigate,
}: ParticulierNavItemProps) {
  const pathname = usePathname();
  const isActive = isNavActive(pathname, href);
  const Icon = NAV_ICONS[href as keyof typeof NAV_ICONS] ?? LayoutDashboard;

  if (collapsed) {
    return (
      <li className="flex justify-center px-2">
        <Link
          href={href}
          onClick={onNavigate}
          data-onboarding={onboarding}
          aria-current={isActive ? "page" : undefined}
          aria-label={label}
          title={label}
          className={cn(
            "flex size-11 items-center justify-center rounded-full transition-all duration-200",
            isActive
              ? "bg-white text-slate-900 shadow-lg shadow-black/20"
              : "text-white/75 hover:bg-[#f35704]/20 hover:text-[#f35704] hover:shadow-md hover:shadow-[#f35704]/30"
          )}
        >
          <Icon className="size-5" aria-hidden />
        </Link>
      </li>
    );
  }

  return (
    <li className="relative w-full list-none">
      <Link
        href={href}
        onClick={onNavigate}
        data-onboarding={onboarding}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group relative flex min-h-[48px] w-full items-center gap-3 text-sm font-semibold transition-colors duration-200",
          isActive
            ? "relative z-30 pl-3 pr-0 text-slate-900"
            : "mx-2 rounded-2xl px-2 text-white/75 hover:bg-[#f35704]/15 hover:text-white hover:shadow-sm hover:shadow-[#f35704]/20"
        )}
      >
        {isActive && (
          <>
            <span
              className="absolute inset-y-0 -right-px left-0 -z-10 bg-white"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -top-4 -right-px size-4 rounded-br-full bg-transparent shadow-[8px_8px_0_8px_#ffffff]"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -bottom-4 -right-px size-4 rounded-tr-full bg-transparent shadow-[8px_-8px_0_8px_#ffffff]"
              aria-hidden
            />
          </>
        )}

        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors",
            isActive
              ? "text-slate-900"
              : "bg-white/10 text-white group-hover:bg-[#f35704]/30 group-hover:text-[#f35704]"
          )}
        >
          <Icon className="size-[1.15rem]" aria-hidden />
        </span>
        <span className="truncate pr-2">{label}</span>
      </Link>
    </li>
  );
}

interface ParticulierSidebarPanelProps {
  collapsed: boolean;
  onNavigate?: () => void;
  showCollapseToggle?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

function ParticulierSidebarPanel({
  collapsed,
  onNavigate,
  showCollapseToggle = true,
  onToggleCollapse,
  className,
}: ParticulierSidebarPanelProps) {
  const app = useAppContent();
  const { utilisateur } = useAuth();

  const initials = utilisateur
    ? `${utilisateur.prenom.charAt(0)}${utilisateur.nom.charAt(0)}`.toUpperCase()
    : "?";

  const fullName = utilisateur
    ? `${utilisateur.prenom} ${utilisateur.nom}`
    : app.chrome.userPlaceholder;

  return (
    <div className={cn("gf-particulier-sidebar flex h-full flex-col", className)}>
      {/* Logo + toggle */}
      <div
        className={cn(
          "relative flex shrink-0 items-center pt-6 pb-4",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className={cn(
            "relative flex items-center",
            collapsed ? "size-12 justify-center" : "min-w-0 flex-1 gap-2.5"
          )}
          aria-label={app.chrome.logoHome}
        >
          <span className="relative flex size-11 shrink-0 items-center justify-center">
            <span
              className="absolute inset-0 rounded-full bg-white/20 blur-md"
              aria-hidden
            />
            <span className="relative flex size-11 items-center justify-center rounded-full bg-white ring-2 ring-[#f35704]/60 shadow-lg shadow-[#f35704]/30">
              <GeofenceLogoIcon tint="night" className="size-7" />
            </span>
          </span>
          {!collapsed && (
            <span className="truncate text-lg font-bold tracking-tight text-white">
              Yowfencer
            </span>
          )}
        </Link>

        {showCollapseToggle && onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/90 transition-colors hover:bg-white/20"
            aria-label={app.chrome.collapseMenu}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {showCollapseToggle && onToggleCollapse && collapsed && (
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/90 transition-colors hover:bg-white/20"
            aria-label={app.chrome.expandMenu}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto overflow-x-visible py-2"
        aria-label={app.chrome.mainNav}
      >
        <ul className="flex flex-col gap-1.5" role="list">
          {PARTICULIER_NAV.map((item) => (
            <ParticulierNavItem
              key={item.href}
              href={item.href}
              label={app.routes[item.href]}
              onboarding={item.onboarding}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </nav>

      {/* User footer */}
      <div
        className={cn(
          "shrink-0 border-t border-white/10 p-3",
          collapsed ? "flex justify-center" : "flex items-center gap-3 px-4 py-4"
        )}
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-white/15 text-white font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{fullName}</p>
            <p className="truncate text-xs text-white/55">
              {utilisateur?.email ?? ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Sidebar verticale particulier — dégradé vert, onglet actif fusionné au contenu.
 */
export function ParticulierSidebar() {
  const app = useAppContent();
  const dispatch = useAppDispatch();
  const sidebarOpen = useAppSelector((state) => state.ui.sidebarOpen);
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);

  const closeSidebar = () => dispatch(setSidebarOpen(false));
  const toggleCollapse = () => dispatch(toggleSidebarCollapsed());

  const desktopWidth = collapsed
    ? PARTICULIER_SIDEBAR_COLLAPSED
    : PARTICULIER_SIDEBAR_EXPANDED;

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
      {/* Desktop — en flux flex, bord droit aligné sur le panneau blanc */}
      <aside
        className="gf-particulier-sidebar-shell relative z-20 hidden h-full shrink-0 transition-[width] duration-300 ease-in-out lg:flex lg:flex-col"
        style={{ width: desktopWidth }}
        aria-label={app.chrome.sidebar}
      >
        <ParticulierSidebarPanel
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
        />
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            aria-hidden
            onClick={closeSidebar}
          />
          <aside
            className="gf-particulier-sidebar-shell fixed inset-y-0 left-0 z-50 flex w-[min(17rem,88vw)] flex-col shadow-2xl lg:hidden animate-in slide-in-from-left duration-200"
            aria-label={app.chrome.sidebar}
            role="dialog"
            aria-modal="true"
          >
            <div className="absolute top-3 right-3 z-10">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={closeSidebar}
                className="text-white hover:bg-white/10 hover:text-white"
                aria-label={app.chrome.closeMenu}
              >
                <X className="size-4" />
              </Button>
            </div>
            <ParticulierSidebarPanel
              collapsed={false}
              onNavigate={closeSidebar}
              showCollapseToggle={false}
            />
          </aside>
        </>
      )}
    </>
  );
}

export default ParticulierSidebar;
