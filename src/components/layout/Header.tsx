"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store";
import { toggleSidebar } from "@/store/slices/uiSlice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContextualHelp } from "@/components/help/ContextualHelp";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Page title map
// ---------------------------------------------------------------------------

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/objects": "Mes Objets",
  "/objets": "Mes Objets",
  "/alerts": "Mes Alertes",
  "/alertes": "Mes Alertes",
  "/abonnement": "Mon Abonnement",
  "/rapports": "Export & rapports",
  "/profil": "Mon Profil",
  "/parametres": "Paramètres",
  "/templates": "Templates",
  "/cles-api": "Clés API",
  "/webhook": "Webhook",
  "/statistiques": "Statistiques",
  "/plateformes": "Plateformes",
  "/particuliers": "Particuliers",
  "/abonnements": "Abonnements",
};

function pageTitleFromPathname(pathname: string): string {
  // Exact match first
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];

  // Prefix match (e.g. /objets/123 → "Mes Objets")
  for (const [key, label] of Object.entries(PAGE_TITLES)) {
    if (pathname.startsWith(key + "/")) return label;
  }

  return "Geofence";
}

// ---------------------------------------------------------------------------
// Usage limit badge (PARTICULIER only)
// ---------------------------------------------------------------------------

interface UsageBadgeProps {
  used: number;
  limit: number;
  label: string;
}

function UsageBadge({
  used,
  limit,
  label,
  particulier,
}: UsageBadgeProps & { particulier?: boolean }) {
  const isNearLimit = used / limit >= 0.8;
  if (particulier) {
    return (
      <Badge
        className={cn(
          "border font-medium",
          isNearLimit
            ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-50"
            : "border-[#157a62]/20 bg-[#e5f4f0] text-[#157a62] hover:bg-[#e5f4f0]"
        )}
        aria-label={`${used} sur ${limit} ${label}`}
      >
        {used}/{limit} {label}
      </Badge>
    );
  }
  return (
    <Badge
      variant={isNearLimit ? "destructive" : "secondary"}
      aria-label={`${used} sur ${limit} ${label}`}
    >
      {used}/{limit} {label}
    </Badge>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

/**
 * Application header with page title, usage badge, notifications and user menu.
 * Requirements: 2.2, 2.3, 13.1
 */
export function Header() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const { utilisateur, isParticulier } = useAuth();

  // Placeholder usage data — will be replaced by real API data in later tasks
  const objectsUsed = useAppSelector(
    (state) => state.objects.items.length
  );
  const objectsLimit = 10; // default plan limit placeholder

  const pageTitle = pageTitleFromPathname(pathname);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 lg:px-6",
        isParticulier
          ? "shrink-0 border-slate-200/80 bg-white"
          : "bg-background"
      )}
    >
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label="Ouvrir le menu"
      >
        <Menu className="size-5" />
      </Button>

      {/* Page title */}
      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <h1
          className={cn(
            "truncate text-base font-semibold leading-none",
            isParticulier && "text-slate-900"
          )}
        >
          {pageTitle}
        </h1>
        <div className="hidden sm:block">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right-side actions */}
      <div className="flex items-center gap-2">
        {/* Usage badge — only for PARTICULIER */}
        {isParticulier && utilisateur && (
          <div className="hidden sm:flex">
            <UsageBadge
              used={objectsUsed}
              limit={objectsLimit}
              label="objets utilisés"
              particulier
            />
          </div>
        )}

        <ContextualHelp pathname={pathname} />

        <NotificationBell />

        <Separator orientation="vertical" className="h-6 hidden sm:block" />

        <UserMenu />
      </div>
    </header>
  );
}

export default Header;
