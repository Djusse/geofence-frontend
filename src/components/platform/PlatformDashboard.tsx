"use client";

import { Loader2 } from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform";
import { GlobalStatistics } from "./GlobalStatistics";
import { SystemAlertsTable } from "./SystemAlertsTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PlatformDashboard() {
  const { statistiques, alertes, isLoading } = usePlatform();

  if (isLoading || !statistiques) {
    return (
      <div className="flex justify-center py-16 text-muted-foreground">
        <Loader2 className="size-6 animate-spin mr-2" aria-hidden />
        Chargement…
      </div>
    );
  }

  const alertesOuvertes = alertes.filter((a) => a.statut === "ouvert");

  return (
    <div className="space-y-8">
      <GlobalStatistics stats={statistiques} />
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">
            Alertes système ({alertesOuvertes.length} ouverte
            {alertesOuvertes.length !== 1 ? "s" : ""})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SystemAlertsTable alertes={alertes} />
        </CardContent>
      </Card>
    </div>
  );
}

export default PlatformDashboard;
