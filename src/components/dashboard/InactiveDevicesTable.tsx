"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MobileTableWrapper } from "@/components/layout/MobileTableWrapper";

export interface AppareilInactif {
  id: string;
  nom: string;
  objetId: string;
  objetNom: string;
  utilisateurId?: string;
  derniereMesureAt?: string;
  dureeInactivite: string;
}

export const APPAREILS_INACTIFS_MOCK: AppareilInactif[] = [
  {
    id: "dev-inact-1",
    nom: "Sonde B2",
    objetId: "obj-3",
    objetNom: "Serre Sud",
    utilisateurId: "user-12",
    derniereMesureAt: new Date(Date.now() - 72 * 3600_000).toISOString(),
    dureeInactivite: "72 h",
  },
  {
    id: "dev-inact-2",
    nom: "GPS Flotte #7",
    objetId: "obj-7",
    objetNom: "Camion Nord",
    utilisateurId: "user-8",
    derniereMesureAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
    dureeInactivite: "26 h",
  },
  {
    id: "dev-inact-3",
    nom: "Capteur temp.",
    objetId: "obj-12",
    objetNom: "Entrepôt Est",
    utilisateurId: "user-3",
    dureeInactivite: "Jamais",
  },
];

export function InactiveDevicesTable({
  appareils = APPAREILS_INACTIFS_MOCK,
}: {
  appareils?: AppareilInactif[];
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <WifiOff className="size-4 text-amber-500" aria-hidden />
          Appareils inactifs ({appareils.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <MobileTableWrapper>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Objet</TableHead>
                <TableHead className="hidden sm:table-cell">Utilisateur</TableHead>
                <TableHead>Dernière mesure</TableHead>
                <TableHead>Inactivité</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appareils.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Link href={`/objects/${a.objetId}`} className="font-medium text-sm hover:text-primary">
                      {a.objetNom}
                    </Link>
                    <p className="text-xs text-muted-foreground">{a.nom}</p>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden sm:table-cell font-mono">
                    {a.utilisateurId ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {a.derniereMesureAt
                      ? new Date(a.derniereMesureAt).toLocaleString("fr-FR")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-amber-700 bg-amber-500/10 border-amber-500/20 text-xs">
                      {a.dureeInactivite}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </MobileTableWrapper>
      </CardContent>
    </Card>
  );
}

export default InactiveDevicesTable;
