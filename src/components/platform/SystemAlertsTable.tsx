"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AlerteSysteme } from "@/types/admin";

const TYPE_LABEL: Record<AlerteSysteme["type"], string> = {
  webhook_echec: "Webhook",
  appareil_inactif: "Appareil",
  erreur_api: "API",
};

export function SystemAlertsTable({ alertes }: { alertes: AlerteSysteme[] }) {
  return (
    <div className="rounded-lg border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Message</TableHead>
            <TableHead className="hidden sm:table-cell">Cible</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="hidden md:table-cell">Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {alertes.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="text-xs">{TYPE_LABEL[a.type]}</TableCell>
              <TableCell className="text-sm max-w-[280px] truncate">{a.message}</TableCell>
              <TableCell className="text-xs text-muted-foreground hidden sm:table-cell font-mono">
                {a.cible}
              </TableCell>
              <TableCell>
                <Badge variant={a.statut === "ouvert" ? "destructive" : "secondary"}>
                  {a.statut === "ouvert" ? "Ouvert" : "Résolu"}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground hidden md:table-cell whitespace-nowrap">
                {new Date(a.createdAt).toLocaleString("fr-FR")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default SystemAlertsTable;
