"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrgApiKeyManager } from "@/components/plateforme/OrgApiKeyManager";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";

export default function ClesApiPage() {
  const { clesApi, isLoading, setClesApi } = usePlateforme();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.PLATEFORME_ADMIN, RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            Accès réservé aux administrateurs d&apos;plateforme.
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader
          titre="Clés API plateforme"
          description="Générez et gérez les clés d'accès à l'API pour vos intégrations internes."
          className="mb-6"
        />
        {isLoading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </div>
        ) : (
          <OrgApiKeyManager cles={clesApi} onClesChange={setClesApi} />
        )}
      </Container>
    </RoleGuard>
  );
}
