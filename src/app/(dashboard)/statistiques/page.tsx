"use client";

import { useAuth } from "@/hooks/useAuth";
import { usePlateforme } from "@/hooks/usePlateforme";
import { usePlatform } from "@/hooks/usePlatform";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlateformeStats } from "@/components/plateforme/PlateformeStats";
import { GlobalStatistics } from "@/components/platform/GlobalStatistics";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

function StatistiquesGlobalesPanel() {
  const { statistiques, isLoading, error, recharger } = usePlatform();
  return (
    <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
      {statistiques && <GlobalStatistics stats={statistiques} />}
    </ApiLoadState>
  );
}

function StatistiquesPlateformePanel() {
  const { statistiques, isLoading, error, recharger } = usePlateforme();
  return (
    <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
      {statistiques && <PlateformeStats stats={statistiques} />}
    </ApiLoadState>
  );
}

export default function StatistiquesPage() {
  const p = useAppContent().pages.statistics;
  const { isSuperAdmin, isOrgAdmin } = useAuth();

  const titre = isSuperAdmin ? p.titleGlobal : p.titlePlateforme;
  const description = isSuperAdmin ? p.descriptionGlobal : p.descriptionPlateforme;

  return (
    <RoleGuard
      roles={[RoleUtilisateur.PLATEFORME_ADMIN, RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            {p.accessDenied}
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={titre} description={description} className="mb-6" />
        {/* Chaque rôle ne charge que ses propres données */}
        {isSuperAdmin ? (
          <StatistiquesGlobalesPanel />
        ) : isOrgAdmin ? (
          <StatistiquesPlateformePanel />
        ) : null}
      </Container>
    </RoleGuard>
  );
}
