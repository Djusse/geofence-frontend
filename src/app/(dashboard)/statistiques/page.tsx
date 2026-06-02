"use client";

import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePlateforme } from "@/hooks/usePlateforme";
import { usePlatform } from "@/hooks/usePlatform";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlateformeStats } from "@/components/plateforme/PlateformeStats";
import { GlobalStatistics } from "@/components/platform/GlobalStatistics";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RoleUtilisateur } from "@/types/auth";

export default function StatistiquesPage() {
  const { isSuperAdmin, isOrgAdmin } = useAuth();
  const org = usePlateforme();
  const platform = usePlatform();

  const titre = isSuperAdmin
    ? "Statistiques globales"
    : "Statistiques plateforme";
  const description = isSuperAdmin
    ? "Analytiques et tendances sur l'ensemble de la plateforme Geofence."
    : "Activité et usage au sein de votre plateforme.";

  return (
    <RoleGuard
      roles={[RoleUtilisateur.PLATEFORME_ADMIN, RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            Les statistiques détaillées sont réservées aux administrateurs.
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={titre} description={description} className="mb-6" />
        {isSuperAdmin ? (
          platform.isLoading || !platform.statistiques ? (
            <Loading />
          ) : (
            <GlobalStatistics stats={platform.statistiques} />
          )
        ) : isOrgAdmin ? (
          org.isLoading || !org.statistiques ? (
            <Loading />
          ) : (
            <PlateformeStats stats={org.statistiques} />
          )
        ) : (
          <Loading />
        )}
      </Container>
    </RoleGuard>
  );
}

function Loading() {
  return (
    <div className="flex justify-center py-16 text-muted-foreground">
      <Loader2 className="size-6 animate-spin" aria-hidden />
    </div>
  );
}
