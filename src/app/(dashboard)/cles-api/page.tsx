"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrgApiKeyManager } from "@/components/plateforme/OrgApiKeyManager";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function ClesApiPage() {
  const p = useAppContent().pages.apiKeys;
  const common = useAppContent().common;
  const { clesApi, isLoading, error, recharger, setClesApi } = usePlateforme();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.PLATEFORME_ADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            {common.accessDeniedPlatformAdmin}
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={p.title} description={p.description} className="mb-6" />
        <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
          <OrgApiKeyManager cles={clesApi} onClesChange={setClesApi} />
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
