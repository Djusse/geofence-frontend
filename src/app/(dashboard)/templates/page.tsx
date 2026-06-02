"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlateformeOverview } from "@/components/plateforme/PlateformeOverview";
import { TemplateManager } from "@/components/plateforme/TemplateManager";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";

export default function TemplatesPage() {
  const { plateforme, templates, isLoading, setTemplates } = usePlateforme();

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
          titre="Templates d'objets"
          description="Définissez les types d'objets standardisés pour les utilisateurs de votre plateforme."
          className="mb-6"
        />
        {isLoading ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </div>
        ) : (
          <div className="space-y-6">
            {plateforme && <PlateformeOverview plateforme={plateforme} />}
            <TemplateManager templates={templates} onTemplatesChange={setTemplates} />
          </div>
        )}
      </Container>
    </RoleGuard>
  );
}
