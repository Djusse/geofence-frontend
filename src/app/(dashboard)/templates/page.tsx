"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { ApiLoadState } from "@/components/api/ApiLoadState";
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
  const { plateforme, templates, isLoading, error, recharger, setTemplates } = usePlateforme();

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
          <div className="space-y-6">
            {plateforme && <PlateformeOverview plateforme={plateforme} />}
            <TemplateManager templates={templates} onTemplatesChange={setTemplates} />
          </div>
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
