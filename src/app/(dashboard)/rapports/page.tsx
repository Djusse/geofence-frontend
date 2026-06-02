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

function porteesPourRole(
  isSuperAdmin: boolean,
  isOrgAdmin: boolean
): { portees: PorteeRapport[]; defaut: PorteeRapport } {
  if (isSuperAdmin) {
    return {
      portees: ["utilisateur", "plateforme", "plateforme"],
      defaut: "plateforme",
    };
  }
  if (isOrgAdmin) {
    return {
      portees: ["utilisateur", "plateforme"],
      defaut: "plateforme",
    };
  }
  return {
    portees: ["utilisateur", "objet"],
    defaut: "utilisateur",
  };
}

export default function RapportsPage() {
  const { isSuperAdmin, isOrgAdmin } = useAuth();
  const { items: objects } = useObjects();
  const { portees, defaut } = porteesPourRole(isSuperAdmin, isOrgAdmin);

  const description = isSuperAdmin
    ? "Exportez les données et générez des rapports à l'échelle de la plateforme."
    : isOrgAdmin
      ? "Exportez les mesures et produisez des rapports pour votre plateforme."
      : "Exportez vos mesures et générez des rapports personnels.";

  return (
    <Container>
      <PageHeader titre="Export & rapports" description={description} className="mb-6" />

      <Tabs defaultValue="export" className="space-y-6">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="export">Export de données</TabsTrigger>
          <TabsTrigger value="rapports">Rapports</TabsTrigger>
          <TabsTrigger value="planifies">Rapports planifiés</TabsTrigger>
        </TabsList>

        <TabsContent value="export">
          {isSuperAdmin ? (
            <p className="text-sm text-muted-foreground p-4 border rounded-lg bg-muted/30">
              En tant que SuperAdmin, utilisez l&apos;onglet Rapports avec la portée
              « Plateforme » pour des exports agrégés. L&apos;export brut par objet est
              disponible aux utilisateurs et plateformes.
            </p>
          ) : (
            <DataExporter objects={objects} />
          )}
        </TabsContent>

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
