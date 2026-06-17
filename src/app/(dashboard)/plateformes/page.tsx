"use client";

import { ApiLoadState } from "@/components/api/ApiLoadState";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlateformeAccountTable } from "@/components/platform/PlateformeAccountTable";
import { usePlatform } from "@/hooks/usePlatform";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function PlateformesPage() {
  const p = useAppContent().pages.platforms;
  const common = useAppContent().common;
  const { plateformes, isLoading, error, recharger, setPlateformes } = usePlatform();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            {common.accessDeniedSuperAdmin}
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={p.title} description={p.description} className="mb-6" />
        <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
          <PlateformeAccountTable
            plateformes={plateformes}
            onChange={setPlateformes}
          />
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
