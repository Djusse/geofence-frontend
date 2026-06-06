"use client";

import { useAuth } from "@/hooks/useAuth";
import { useAppContent } from "@/hooks/useAppContent";
import { UserDashboard } from "@/components/dashboard/UserDashboard";
import { PlateformeAdminDashboard } from "@/components/dashboard/PlateformeAdminDashboard";
import { SuperAdminHomeDashboard } from "@/components/dashboard/SuperAdminHomeDashboard";
import { OnboardingProgressBanner } from "@/components/onboarding/OnboardingProgressBanner";

export default function DashboardPage() {
  const app = useAppContent();
  const { utilisateur, isSuperAdmin, isOrgAdmin } = useAuth();

  const titreRole = isSuperAdmin || isOrgAdmin
    ? app.dashboard.subtitlePlateforme
    : app.dashboard.subtitleParticulier;

  return (
    <div className="space-y-6" data-onboarding="dashboard">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          {utilisateur
            ? app.dashboard.greeting(utilisateur.prenom)
            : app.dashboard.greeting("")}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">{titreRole}</p>
      </div>

      <OnboardingProgressBanner />

      {isSuperAdmin && <SuperAdminHomeDashboard />}
      {isOrgAdmin && !isSuperAdmin && <PlateformeAdminDashboard />}
      {!isSuperAdmin && !isOrgAdmin && <UserDashboard />}
    </div>
  );
}
