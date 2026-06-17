"use client";

import { useAuth } from "@/hooks/useAuth";
import { useObjects } from "@/hooks/useObjects";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataExporter } from "@/components/reports/DataExporter";
import { ReportGenerator } from "@/components/reports/ReportGenerator";
import { ScheduledReportsList } from "@/components/reports/ScheduledReportsList";
import type { PorteeRapport } from "@/types/reports";
import { useAppContent } from "@/hooks/useAppContent";

function porteesPourRole(
  isSuperAdmin: boolean,
  isOrgAdmin: boolean
): { portees: PorteeRapport[]; defaut: PorteeRapport } {
  if (isSuperAdmin) {
    return {
      portees: ["global", "plateforme"],
      defaut: "global",
    };
  }
  if (isOrgAdmin) {
    // Un AdminPlateforme ne supervise pas d'objets individuels —
    // seule la portée "plateforme" est autorisée (validée côté backend).
    return {
      portees: ["plateforme"],
      defaut: "plateforme",
    };
  }
  return {
    portees: ["utilisateur", "objet"],
    defaut: "utilisateur",
  };
}

export default function RapportsPage() {
  const app = useAppContent();
  const p = app.pages.reports;
  const { isSuperAdmin, isOrgAdmin } = useAuth();
  const { items: objects } = useObjects();
  const { portees, defaut } = porteesPourRole(isSuperAdmin, isOrgAdmin);

  const description = isSuperAdmin
    ? p.descriptionSuperadmin
    : isOrgAdmin
      ? p.descriptionPlateforme
      : p.descriptionParticulier;

  return (
    <Container>
      <PageHeader titre={p.title} description={description} className="mb-6" />

      <Tabs defaultValue={isOrgAdmin ? "rapports" : "export"} className="space-y-6">
        <TabsList className="flex-wrap h-auto">
          {/* L'onglet Export n'est visible que pour Particulier et SuperAdmin.
              L'AdminPlateforme n'a pas accès à l'export de mesures brutes par objet
              — ses objets sont gérés par son système via clé API. */}
          {!isOrgAdmin && (
            <TabsTrigger value="export">{p.tabExport}</TabsTrigger>
          )}
          <TabsTrigger value="rapports">{p.tabReports}</TabsTrigger>
          <TabsTrigger value="planifies">{p.tabScheduled}</TabsTrigger>
        </TabsList>

        {!isOrgAdmin && (
          <TabsContent value="export">
            {isSuperAdmin ? (
              <p className="text-sm text-muted-foreground p-4 border rounded-lg bg-muted/30">
                {p.superadminExportHint}
              </p>
            ) : (
              <DataExporter objects={objects} />
            )}
          </TabsContent>
        )}

        <TabsContent value="rapports">
          <ReportGenerator porteesDisponibles={portees} porteeParDefaut={defaut} />
        </TabsContent>

        <TabsContent value="planifies">
          <ScheduledReportsList porteesDisponibles={portees} />
        </TabsContent>
      </Tabs>
    </Container>
  );
}
