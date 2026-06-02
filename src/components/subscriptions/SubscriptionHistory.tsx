"use client";

/**
 * SubscriptionHistory — billing and plan change history.
 * Requirements: 8.6, 8.7, 14.3
 */

import { History } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSubscription } from "@/hooks/useSubscription";
import { PLANS_MOCK } from "@/lib/subscriptions-service";

function nomPlan(planId: string): string {
  return PLANS_MOCK.find((p) => p.id === planId)?.nom ?? planId;
}

export function SubscriptionHistory() {
  const { historique } = useSubscription();

  if (historique.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Aucun historique disponible.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <History className="size-4" aria-hidden />
          Historique des abonnements
        </CardTitle>
        <CardDescription className="text-xs">
          Changements de plan et facturation passés.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 sm:p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Ancien plan</TableHead>
                <TableHead>Nouveau plan</TableHead>
                <TableHead className="hidden sm:table-cell">Raison</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historique.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs whitespace-nowrap">
                    {new Date(entry.changedAt).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-xs">
                    {nomPlan(entry.ancienPlanId)}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {nomPlan(entry.nouveauPlanId)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                    {entry.raisonChangement ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export default SubscriptionHistory;
