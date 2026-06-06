"use client";

import { Loader2 } from "lucide-react";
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
  const { particuliers, isLoading, setParticuliers } = usePlatform();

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
        {isLoading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </div>
        ) : (
          <IndividualAccountTable
            particuliers={particuliers}
            onChange={setParticuliers}
          />
        )}
      </Container>
    </RoleGuard>
  );
}
