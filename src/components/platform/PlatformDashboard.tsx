"use client";

import { ApiLoadState } from "@/components/api/ApiLoadState";
import { usePlatform } from "@/hooks/usePlatform";
import { GlobalStatistics } from "./GlobalStatistics";
import { SystemAlertsTable } from "./SystemAlertsTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PlatformDashboard() {
  const { statistiques, alertes, isLoading, error, recharger } = usePlatform();

  const alertesOuvertes = alertes.filter((a) => a.statut === "ouvert");

  return (
    <ApiLoadState isLoading={isLoading} error={error} onRetry={recharger}>
      {statistiques && (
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
      )}
    </ApiLoadState>
  );
}

export default PlatformDashboard;
