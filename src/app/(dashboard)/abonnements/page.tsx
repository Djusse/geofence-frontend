"use client";

import { ApiLoadState } from "@/components/api/ApiLoadState";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { SubscriptionPlansAdmin } from "@/components/platform/SubscriptionPlansAdmin";
import { usePlatform } from "@/hooks/usePlatform";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function AbonnementsAdminPage() {
  const p = useAppContent().pages.subscriptionPlans;
  const common = useAppContent().common;
  const { plans, setPlans, isLoading, error, recharger } = usePlatform();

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
          <SubscriptionPlansAdmin plans={plans} onPlansChange={setPlans} />
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
