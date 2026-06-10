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
import type { InscriptionRecente } from "@/types/admin";

export function RecentRegistrationsTable({
  inscriptions,
}: {
  inscriptions: InscriptionRecente[];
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
        {inscriptions.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">{r.empty}</p>
        ) : (
          <>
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
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default RecentRegistrationsTable;
