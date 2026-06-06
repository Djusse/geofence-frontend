"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PlateformeOverview } from "@/components/plateforme/PlateformeOverview";
import { TemplateManager } from "@/components/plateforme/TemplateManager";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function TemplatesPage() {
  const p = useAppContent().pages.templates;
  const common = useAppContent().common;
  const { plateforme, templates, isLoading, setTemplates } = usePlateforme();

  return (
    <RoleGuard
      roles={[RoleUtilisateur.PLATEFORME_ADMIN, RoleUtilisateur.SUPERADMIN]}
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
