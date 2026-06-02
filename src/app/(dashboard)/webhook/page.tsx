"use client";

import { Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { WebhookConfig } from "@/components/plateforme/WebhookConfig";
import { usePlateforme } from "@/hooks/usePlateforme";
import { RoleUtilisateur } from "@/types/auth";

export default function WebhookPage() {
  const { webhook, livraisons, isLoading, setWebhook, setLivraisons } = usePlateforme();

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
          titre="Webhook"
          description="Configurez la réception des alertes par webhook avec retry et notifications d'échec."
          className="mb-6"
        />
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
