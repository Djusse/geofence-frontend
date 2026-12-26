"use client";

/**
 * SubscriptionHistory — billing and plan change history.
 * Requirements: 8.6, 8.7, 14.3
 */

import { intlLocale, tr } from "@/i18n/tr";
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

/** Plan retiré du catalogue : « plan-plateforme-gratuit » devient « Gratuit ». */
function libellePlan(planId: string): string {
  const nom = planId.replace(/^plan-(plateforme|particulier)-/, "").replace(/-\d{10,}$/, "").replace(/-/g, " ");
  return nom.charAt(0).toUpperCase() + nom.slice(1);
}

export function SubscriptionHistory() {
  const { historique, plans } = useSubscription();
  const nomPlan = (planId: string) => plans.find((p) => p.id === planId)?.nom ?? libellePlan(planId);

  if (historique.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          {tr("Aucun historique disponible.")}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <History className="size-4" aria-hidden />
          {tr("Historique des abonnements")}
        </CardTitle>
        <CardDescription className="text-xs">
          {tr("Changements de plan et facturation passés.")}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 sm:p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tr("Date")}</TableHead>
                <TableHead>{tr("Ancien plan")}</TableHead>
                <TableHead>{tr("Nouveau plan")}</TableHead>
                <TableHead className="hidden sm:table-cell">{tr("Raison")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {historique.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="text-xs whitespace-nowrap">
                    {new Date(entry.changedAt).toLocaleDateString(intlLocale(), {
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
