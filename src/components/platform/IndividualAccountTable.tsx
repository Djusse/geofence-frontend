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
import type { CompteParticulier } from "@/types/admin";
import { useAppContent } from "@/hooks/useAppContent";

export interface IndividualAccountTableProps {
  particuliers: CompteParticulier[];
  onChange: (users: CompteParticulier[]) => void;
}

export function IndividualAccountTable({
  particuliers,
  onChange,
}: IndividualAccountTableProps) {
  const a = useAppContent().platform.accounts;
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<{
    user: CompteParticulier;
    mode: "suspendre" | "reactiver";
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filtered = particuliers.filter(
    (u) =>
      `${u.prenom} ${u.nom}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  async function handleConfirm(raison?: string) {
    if (!dialog) return;
    setIsLoading(true);
    try {
      if (dialog.mode === "suspendre" && raison) {
        const updated = await platformService.suspendreParticulier(dialog.user.id, {
          raison,
        });
        onChange(particuliers.map((u) => (u.id === updated.id ? updated : u)));
      } else {
        const updated = await platformService.reactiverParticulier(dialog.user.id);
        onChange(particuliers.map((u) => (u.id === updated.id ? updated : u)));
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
          placeholder={a.searchIndividuals}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-lg border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{a.columns.user}</TableHead>
              <TableHead>{a.columns.plan}</TableHead>
              <TableHead className="hidden sm:table-cell">{a.columns.objects}</TableHead>
              <TableHead>{a.columns.status}</TableHead>
              <TableHead className="text-right">{a.columns.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-sm">
                      {user.prenom} {user.nom}
                    </p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{user.planNom}</TableCell>
                <TableCell className="hidden sm:table-cell text-sm">{user.nombreObjets}</TableCell>
                <TableCell>
                  {user.estSuspendue ? (
                    <Badge variant="destructive">{a.status.suspended}</Badge>
                  ) : !user.estActive ? (
                    <Badge variant="secondary">{a.status.inactive}</Badge>
                  ) : (
                    <Badge variant="outline" className="text-[#e04e03] border-[#f35704]/30">
                      {a.status.active}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {user.estSuspendue ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1"
                      onClick={() => setDialog({ user, mode: "reactiver" })}
                    >
                      <CheckCircle className="size-3.5" aria-hidden />
                      {a.actions.reactivate}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 text-destructive"
                      onClick={() => setDialog({ user, mode: "suspendre" })}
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
        accountLabel={dialog ? `${dialog.user.prenom} ${dialog.user.nom}` : ""}
        mode={dialog?.mode ?? "suspendre"}
        onConfirm={handleConfirm}
        isLoading={isLoading}
      />
    </div>
  );
}

export default IndividualAccountTable;
