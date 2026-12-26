"use client";

import { useState } from "react";
import { Ban, CheckCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AccountSuspensionDialog } from "./AccountSuspensionDialog";
import platformService from "@/lib/platform-service";
import type { ComptePlateforme } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";

export interface PlateformeAccountTableProps {
  plateformes: ComptePlateforme[];
  onChange: (orgs: ComptePlateforme[]) => void;
}

export function PlateformeAccountTable({
  plateformes,
  onChange,
}: PlateformeAccountTableProps) {
  const a = useAppContent().platform.accounts;
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<{
    org: ComptePlateforme;
    mode: "suspendre" | "reactiver";
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filtered = plateformes.filter(
    (o) =>
      o.nom.toLowerCase().includes(search.toLowerCase()) ||
      o.emailContact.toLowerCase().includes(search.toLowerCase())
  );

  async function handleConfirm(raison?: string) {
    if (!dialog) return;
    setIsLoading(true);
    try {
      if (dialog.mode === "suspendre" && raison) {
        const updated = await platformService.suspendrePlateforme(dialog.org.id, {
          raison,
        });
        onChange(plateformes.map((o) => (o.id === updated.id ? updated : o)));
      } else {
        const updated = await platformService.reactiverPlateforme(dialog.org.id);
        onChange(plateformes.map((o) => (o.id === updated.id ? updated : o)));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" aria-hidden />
        <Input
          className="pl-9"
          placeholder={a.searchPlatforms}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{a.columns.platform}</TableHead>
              <TableHead>{a.columns.plan}</TableHead>
              <TableHead className="hidden sm:table-cell">{a.columns.users}</TableHead>
              <TableHead className="hidden sm:table-cell">{a.columns.objects}</TableHead>
              <TableHead>{a.columns.status}</TableHead>
              <TableHead className="text-right">{a.columns.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((org) => (
              <TableRow key={org.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">{org.nom}</p>
                    <p className="text-xs text-muted-foreground">{org.emailContact}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{org.planNom}</TableCell>
                <TableCell className="hidden sm:table-cell text-sm">{org.nombreUtilisateurs}</TableCell>
                <TableCell className="hidden sm:table-cell text-sm">{org.nombreObjets}</TableCell>
                <TableCell>
                  {org.estSuspendue ? (
                    <Badge variant="destructive">{a.status.suspended}</Badge>
                  ) : !org.estActive ? (
                    <Badge variant="secondary">{a.status.inactive}</Badge>
                  ) : (
                    <Badge variant="outline" className="text-[#e04e03] border-[#f35704]/30">
                      {a.status.active}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {org.estSuspendue ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      onClick={() => setDialog({ org, mode: "reactiver" })}
                    >
                      <CheckCircle className="size-3.5" aria-hidden />
                      {a.actions.reactivate}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 text-destructive"
                      onClick={() => setDialog({ org, mode: "suspendre" })}
                    >
                      <Ban className="size-3.5" aria-hidden />
                      {a.actions.suspend}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AccountSuspensionDialog
        open={!!dialog}
        onOpenChange={(o) => !o && setDialog(null)}
        accountLabel={dialog?.org.nom ?? ""}
        mode={dialog?.mode ?? "suspendre"}
        onConfirm={handleConfirm}
        isLoading={isLoading}
      />
    </div>
  );
}

export default PlateformeAccountTable;
