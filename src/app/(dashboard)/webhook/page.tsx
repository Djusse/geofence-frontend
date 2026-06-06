"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { WebhookConfig } from "@/components/plateforme/WebhookConfig";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";

export default function WebhookPage() {
  const p = useAppContent().pages.webhook;
  const common = useAppContent().common;
  const { webhook, livraisons, isLoading, setWebhook, setLivraisons } = usePlateforme();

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
        {isLoading || !webhook ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin" aria-hidden />
          </div>
        ) : (
          <WebhookConfig
            webhook={webhook}
            livraisons={livraisons}
            onWebhookChange={setWebhook}
            onLivraisonsChange={setLivraisons}
          />
        )}
      </Container>
    </RoleGuard>
  );
}
