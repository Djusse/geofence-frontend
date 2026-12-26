"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { DeviceManager } from "@/components/device-manager/DeviceManager";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAppContent } from "@/hooks/useAppContent";
import { tr } from "@/i18n/tr";
import { RoleUtilisateur } from "@/types/auth";

export default function CapteursAdminPage() {
  const common = useAppContent().common;
  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">{common.accessDeniedSuperAdmin}</p>
        </Container>
      }
    >
      <Container>
        <PageHeader
          titre={tr("Gestion des capteurs")}
          description={tr("Ajoutez un nouveau type de capteur et suivez ceux de vos clients, sans toucher au code.")}
          className="mb-6"
        />
        <DeviceManager />
      </Container>
    </RoleGuard>
  );
}
