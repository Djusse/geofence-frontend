"use client";

import { ApiLoadState } from "@/components/api/ApiLoadState";
import { useChiffreAffaires } from "@/hooks/useChiffreAffaires";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { RevenueSection } from "@/components/dashboard/RevenueSection";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function ChiffreAffairesPage() {
  const p = useAppContent().pages.revenue;
  const common = useAppContent().common;
  const { chiffreAffaires, isLoading, error, recharger } = useChiffreAffaires();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="py-12 text-center text-sm text-muted-foreground">
            {common.accessDeniedSuperAdmin}
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={p.title} description={p.description} className="mb-6" />
        <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
          {chiffreAffaires && <RevenueSection chiffreAffaires={chiffreAffaires} />}
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
