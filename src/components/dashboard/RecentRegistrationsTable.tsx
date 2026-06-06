"use client";

import Link from "next/link";
import { UserPlus } from "lucide-react";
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
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export interface InscriptionRecente {
  id: string;
  type: "plateforme" | "particulier";
  nom: string;
  email: string;
  plan: string;
  date: string;
  statut: "actif" | "suspendu";
}

export const INSCRIPTIONS_RECENTES_MOCK: InscriptionRecente[] = [
  {
    id: "org-new-1",
    type: "plateforme",
    nom: "LogiFresh SAS",
    email: "contact@logifresh.fr",
    plan: "Entreprise",
    date: new Date(Date.now() - 2 * 3600_000).toISOString(),
    statut: "actif",
  },
  {
    id: "user-new-1",
    type: "particulier",
    nom: "Sophie Laurent",
    email: "sophie.l@email.fr",
    plan: "Starter",
    date: new Date(Date.now() - 5 * 3600_000).toISOString(),
    statut: "actif",
  },
  {
    id: "user-new-2",
    type: "particulier",
    nom: "Thomas Petit",
    email: "t.petit@email.fr",
    plan: "Pro",
    date: new Date(Date.now() - 86400_000).toISOString(),
    statut: "actif",
  },
  {
    id: "org-new-2",
    type: "plateforme",
    nom: "AgriNova",
    email: "it@agrinova.io",
    plan: "Pro",
    date: new Date(Date.now() - 2 * 86400_000).toISOString(),
    statut: "suspendu",
  },
];

export function RecentRegistrationsTable({
  inscriptions = INSCRIPTIONS_RECENTES_MOCK,
}: {
  inscriptions?: InscriptionRecente[];
}) {
  const r = useAppContent().dashboard.recentRegistrations;
  const st = useAppContent().status.subscription;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <UserPlus className="size-4" aria-hidden />
          {r.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <MobileTableWrapper>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{r.type}</TableHead>
                <TableHead>{r.name}</TableHead>
                <TableHead className="hidden md:table-cell">{r.email}</TableHead>
                <TableHead>{r.plan}</TableHead>
                <TableHead>{r.date}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inscriptions.map((ins) => (
                <TableRow key={ins.id}>
                  <TableCell className="text-xs">
                    {ins.type === "plateforme" ? r.typePlatform : r.typeIndividual}
                  </TableCell>
                  <TableCell className="font-medium text-sm">{ins.nom}</TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden md:table-cell">
                    {ins.email}
                  </TableCell>
                  <TableCell className="text-xs">{ins.plan}</TableCell>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {new Date(ins.date).toLocaleDateString(intl)}
                      <Badge
                        variant={ins.statut === "actif" ? "default" : "destructive"}
                        className="text-[10px]"
                      >
                        {st[ins.statut]}
                      </Badge>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </MobileTableWrapper>
        <div className="px-4 py-2 border-t text-right">
          <Link href="/plateformes" className="text-xs text-primary hover:underline mr-3">
            {r.platform}
          </Link>
          <Link href="/particuliers" className="text-xs text-primary hover:underline">
            {r.individual}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default RecentRegistrationsTable;
