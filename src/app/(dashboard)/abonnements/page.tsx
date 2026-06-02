"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { SubscriptionPlansAdmin } from "@/components/platform/SubscriptionPlansAdmin";
import { usePlatform } from "@/hooks/usePlatform";
import { RoleUtilisateur } from "@/types/auth";

export default function AbonnementsAdminPage() {
  const { plans, setPlans, isLoading } = usePlatform();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            Accès réservé aux SuperAdmin.
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader
          titre="Plans d'abonnement"
          description="Créez, modifiez et gérez les formules proposées sur la plateforme."
          className="mb-6"
        />
        {isLoading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </div>
        ) : (
          <SubscriptionPlansAdmin plans={plans} onPlansChange={setPlans} />
        )}
      </Container>
    </RoleGuard>
  );
}
