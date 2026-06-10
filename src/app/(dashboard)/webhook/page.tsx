"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { WebhookConfig } from "@/components/plateforme/WebhookConfig";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function WebhookPage() {
  const p = useAppContent().pages.webhook;
  const common = useAppContent().common;
  const { webhook, livraisons, isLoading, error, recharger, setWebhook, setLivraisons } =
    usePlateforme();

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
          {webhook && (
            <WebhookConfig
              webhook={webhook}
              livraisons={livraisons}
              onWebhookChange={setWebhook}
              onLivraisonsChange={setLivraisons}
            />
          )}
        </ApiLoadState>
      </Container>
    </RoleGuard>
  );
}
