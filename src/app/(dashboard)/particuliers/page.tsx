"use client";

import { ApiLoadState } from "@/components/api/ApiLoadState";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { IndividualAccountTable } from "@/components/platform/IndividualAccountTable";
import { usePlatform } from "@/hooks/usePlatform";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function ParticuliersPage() {
  const p = useAppContent().pages.individuals;
  const common = useAppContent().common;
  const { particuliers, isLoading, error, recharger, setParticuliers } = usePlatform();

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
          <IndividualAccountTable
            particuliers={particuliers}
            onChange={setParticuliers}
          />
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
