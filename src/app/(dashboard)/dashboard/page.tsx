"use client";

/**
 * Page principale du tableau de bord — contenu par rôle (phase 8).
 * Requirements: 2.1–2.6, 28.1, 29.1, 30.1
 */

import { useAuth } from "@/hooks/useAuth";
import { UserDashboard } from "@/components/dashboard/UserDashboard";
import { PlateformeAdminDashboard } from "@/components/dashboard/PlateformeAdminDashboard";
import { SuperAdminHomeDashboard } from "@/components/dashboard/SuperAdminHomeDashboard";
import { OnboardingTour } from "@/components/onboarding/OnboardingTour";
import { OnboardingProgressBanner } from "@/components/onboarding/OnboardingProgressBanner";

export default function DashboardPage() {
  const { utilisateur, isSuperAdmin, isOrgAdmin, isParticulier } = useAuth();

  const titreRole = isSuperAdmin
    ? "Vue plateforme"
    : isOrgAdmin
      ? "Vue plateforme"
      : "Mon tableau de bord";

  return (
    <div className="space-y-6" data-onboarding="dashboard">
      <OnboardingTour />
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Bonjour{utilisateur ? `, ${utilisateur.prenom}` : ""} 👋
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">{titreRole}</p>
      </div>

      {!isSuperAdmin && !isOrgAdmin && <OnboardingProgressBanner />}

      {isSuperAdmin && <SuperAdminHomeDashboard />}
      {isOrgAdmin && !isSuperAdmin && <PlateformeAdminDashboard />}
      {!isSuperAdmin && !isOrgAdmin && <UserDashboard />}
    </div>
  );
}
