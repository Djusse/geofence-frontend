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
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import { formatInactivite } from "@/lib/dashboard-format";
import type { AppareilInactif } from "@/types/admin";

export function InactiveDevicesTable({ appareils }: { appareils: AppareilInactif[] }) {
  const d = useAppContent().dashboard.inactiveDevices;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <WifiOff className="size-4 text-amber-500" aria-hidden />
          {d.title(appareils.length)}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {appareils.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">{d.empty}</p>
        ) : (
          <MobileTableWrapper>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{d.object}</TableHead>
                  <TableHead className="hidden sm:table-cell">{d.user}</TableHead>
                  <TableHead>{d.lastMeasurement}</TableHead>
                  <TableHead>{d.inactivity}</TableHead>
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
                        ? new Date(a.derniereMesureAt).toLocaleString(intl)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-amber-700 bg-amber-500/10 border-amber-500/20 text-xs">
                        {formatInactivite(a, {
                          never: d.never,
                          hours: d.hours,
                          days: d.days,
                        })}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </MobileTableWrapper>
        )}
      </CardContent>
    </Card>
  );
}

export default InactiveDevicesTable;
