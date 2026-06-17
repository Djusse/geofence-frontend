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
import { useAppContent } from "@/hooks/useAppContent";
import { getPageTitle } from "@/i18n/app";

interface UsageBadgeProps {
  used: number;
  limit: number;
  label: string;
  particulier?: boolean;
}

function UsageBadge({ used, limit, label, particulier }: UsageBadgeProps) {
  const isNearLimit = used / limit >= 0.8;
  if (particulier) {
    return (
      <Badge
        className={cn(
          "border font-medium",
          isNearLimit
            ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-50"
            : "border-[#f35704]/20 bg-[#fff5ee] text-[#f35704] hover:bg-[#fff5ee]"
        )}
        aria-label={label}
      >
        {used}/{limit}
      </Badge>
    );
  }
  return (
    <Badge variant={isNearLimit ? "destructive" : "secondary"} aria-label={label}>
      {used}/{limit}
    </Badge>
  );
}

export function Header() {
  const app = useAppContent();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const { utilisateur, isParticulier, isOrgAdmin, isSuperAdmin } = useAuth();

  const isAppShell = isParticulier || isOrgAdmin || isSuperAdmin;

  const objectsUsed = useAppSelector((state) => state.objects.items.length);
  const objectsLimit = 10;

  const pageTitle = getPageTitle(pathname, app);
  const usageLabel = app.chrome.objectsUsed(objectsUsed, objectsLimit);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 lg:px-6",
        isAppShell ? "shrink-0 border-slate-200/80 bg-white" : "bg-background"
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => dispatch(toggleSidebar())}
        aria-label={app.chrome.openMenu}
      >
        <Menu className="size-5" />
      </Button>

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <h1
          className={cn(
            "truncate text-base font-semibold leading-none",
            isAppShell && "text-slate-900"
          )}
        >
          {pageTitle}
        </h1>
        <div className="hidden sm:block">
          <Breadcrumbs />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isParticulier && utilisateur && (
          <div className="hidden sm:flex">
            <UsageBadge
              used={objectsUsed}
              limit={objectsLimit}
              label={usageLabel}
              particulier
            />
          </div>
        )}

        {isParticulier && <ContextualHelp pathname={pathname} />}

        {isParticulier && <NotificationBell />}

        <Separator orientation="vertical" className="h-6 hidden sm:block" />

        <UserMenu />
      </div>
    </header>
  );
}

export default Header;
