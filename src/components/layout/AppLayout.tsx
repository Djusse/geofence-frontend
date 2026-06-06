"use client";

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { GF_APP_PARTICULIER } from "@/lib/particulier-ui";
import { GF_APP_PLATEFORME } from "@/lib/plateforme-ui";
import {
  PARTICULIER_SIDEBAR_COLLAPSED,
  PARTICULIER_SIDEBAR_EXPANDED,
} from "@/lib/particulier-sidebar";
import {
  PLATEFORME_SIDEBAR_COLLAPSED,
  PLATEFORME_SIDEBAR_EXPANDED,
} from "@/lib/plateforme-sidebar";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store";
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * Main application layout combining Sidebar + Header + content area.
 * Requirements: 2.1, 2.2, 2.3, 13.1, 13.3
 */
export function AppLayout({ children }: AppLayoutProps) {
  const { isParticulier, isOrgAdmin, isSuperAdmin } = useAuth();
  const sidebarCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed);

  const isPlateforme = isOrgAdmin || isSuperAdmin;

  // Apply the app theme class to <body> so portaled UI (dialogs, popovers,
  // selects, dropdowns) inherits the same token cascade as the in-page content.
  const themeClass = isPlateforme
    ? GF_APP_PLATEFORME
    : isParticulier
      ? GF_APP_PARTICULIER
      : null;

  useEffect(() => {
    if (!themeClass) return;
    document.body.classList.add(themeClass);
    return () => {
      document.body.classList.remove(themeClass);
    };
  }, [themeClass]);

  if (isPlateforme) {
    const sidebarWidth = sidebarCollapsed
      ? PLATEFORME_SIDEBAR_COLLAPSED
      : PLATEFORME_SIDEBAR_EXPANDED;

    return (
      <div
        className={cn(
          "gf-app-plateforme flex h-screen overflow-hidden bg-[#061939]",
          GF_APP_PLATEFORME,
          sidebarCollapsed && "gf-sidebar-collapsed"
        )}
        style={
          {
            "--gf-sidebar-width": `${sidebarWidth}px`,
          } as React.CSSProperties
        }
      >
        <Sidebar />
        <OnboardingTour />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col p-0">
          <div className="gf-plateforme-main-shell flex min-h-0 flex-1 flex-col overflow-hidden bg-white max-lg:h-full">
            <Header />

            <main
              className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 pb-safe"
              id="main-content"
            >
              {children}
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (isParticulier) {
    const sidebarWidth = sidebarCollapsed
      ? PARTICULIER_SIDEBAR_COLLAPSED
      : PARTICULIER_SIDEBAR_EXPANDED;

    return (
      <div
        className={cn(
          "gf-app-particulier flex h-screen overflow-hidden bg-[#061939]",
          GF_APP_PARTICULIER,
          sidebarCollapsed && "gf-sidebar-collapsed"
        )}
        style={
          {
            "--gf-sidebar-width": `${sidebarWidth}px`,
          } as React.CSSProperties
        }
      >
        <Sidebar />
        <OnboardingTour />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col p-0">
          <div className="gf-particulier-main-shell flex min-h-0 flex-1 flex-col overflow-hidden bg-white max-lg:h-full">
            <Header />

            <main
              className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 pb-safe"
              id="main-content"
            >
              {children}
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />

      <div className="flex flex-col lg:pl-64">
        <Header />

        <main className="flex-1 p-3 sm:p-4 lg:p-6 pb-safe" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
