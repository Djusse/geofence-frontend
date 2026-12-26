"use client";

import { useCallback, useEffect, useState } from "react";
import { Calendar, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import reportsService from "@/lib/reports-service";
import type { RapportPlanifie, PorteeRapport, FrequenceRapport } from "@/types/reports";
import type { FormatExport } from "@/types/api";
import { useAppContent } from "@/hooks/useAppContent";
import { ActionError } from "@/components/api/ActionError";
import { useAction } from "@/hooks/useAction";
import { useConfirm } from "@/contexts/ConfirmProvider";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export interface ScheduledReportsListProps {
  porteesDisponibles: PorteeRapport[];
}

export function ScheduledReportsList({ porteesDisponibles }: ScheduledReportsListProps) {
  const s = useAppContent().reports.scheduled;
  const g = useAppContent().reports.generator;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const [items, setItems] = useState<RapportPlanifie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [titre, setTitre] = useState("");
  const [portee, setPortee] = useState<PorteeRapport>(porteesDisponibles[0]);
  const [frequence, setFrequence] = useState<FrequenceRapport>("hebdomadaire");
  const [format, setFormat] = useState<FormatExport>("csv");
  const [email, setEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { error, run, clear } = useAction();
  const { confirm } = useConfirm();

  const lancer = useCallback(
    () =>
      reportsService
        .listerRapportsPlanifies()
        .then((data) => {
          setItems(data);
          setLoadError(null);
        })
        .catch(() => {
          setLoadError(s.errors.loadFailed);
          setItems([]);
        })
        .finally(() => setIsLoading(false)),
    [s.errors.loadFailed],
  );

  async function charger() {
    setIsLoading(true);
    setLoadError(null);
    await lancer();
  }

  // `isLoading` vaut déjà true au montage : pas de setState synchrone ici.
  useEffect(() => {
    void lancer();
  }, [lancer]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    await run(async () => {
      const created = await reportsService.creerRapportPlanifie({
        titre,
        portee,
        frequence,
        format,
        emailDestinataire: email,
      });
      setItems((prev) => [...prev, created]);
      setDialogOpen(false);
      setTitre("");
      setEmail("");
    });
    setIsSaving(false);
  }

  async function toggleActif(id: string, actif: boolean) {
    await run(async () => {
      await reportsService.basculerRapportPlanifie(id, actif);
      setItems((prev) => prev.map((r) => (r.id === id ? { ...r, estActif: actif } : r)));
    });
  }

  async function handleDelete(id: string) {
    const ok = await confirm({ title: s.deleteAria, description: s.deleteConfirm, variant: "destructive" });
    if (!ok) return;
    await run(async () => {
      await reportsService.supprimerRapportPlanifie(id);
      setItems((prev) => prev.filter((r) => r.id !== id));
    });
  }

  const freqIds: FrequenceRapport[] = ["quotidien", "hebdomadaire", "mensuel"];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{s.description}</p>
        <Button size="sm" className="gap-1.5" onClick={() => {
            clear();
            setDialogOpen(true);
          }}>
          <Plus className="size-4" aria-hidden />
          {s.schedule}
        </Button>
      </div>

      {!dialogOpen && <ActionError message={error} />}

      {isLoading ? (
        <div className="flex justify-center py-8 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </div>
      ) : loadError ? (
        <ApiLoadState isLoading={false} error={loadError} onRetry={() => void charger()}>
          {null}
        </ApiLoadState>
      ) : items.length === 0 ? (
        <Card className="py-8 text-center text-sm text-muted-foreground">
          {s.empty}
        </Card>
      ) : (
        <div className="space-y-2">
          {items.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-sm flex items-center gap-2">
                    <Calendar className="size-4 text-muted-foreground shrink-0" aria-hidden />
                    {r.titre}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {s.frequencies[r.frequence]} · {r.format.toUpperCase()} → {r.emailDestinataire}
                  </p>
                  {r.prochainEnvoiAt && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {s.nextSend(new Date(r.prochainEnvoiAt).toLocaleString(intl))}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={r.estActif ? "default" : "secondary"}>
                    {r.estActif ? s.active : s.paused}
                  </Badge>
                  <Switch
                    checked={r.estActif}
                    onCheckedChange={(v) => void toggleActif(r.id, v)}
                    aria-label={s.toggleAria}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void handleDelete(r.id)}
                    aria-label={s.deleteAria}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{s.dialogTitle}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sched-titre">{s.title}</Label>
              <Input
                id="sched-titre"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{s.scope}</Label>
              <Select value={portee} onValueChange={(v) => v && setPortee(v as PorteeRapport)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {porteesDisponibles.map((p) => (
                    <SelectItem key={p} value={p}>
                      {g.scopes[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{s.frequency}</Label>
                <Select value={frequence} onValueChange={(v) => v && setFrequence(v as FrequenceRapport)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {freqIds.map((f) => (
                      <SelectItem key={f} value={f}>
                        {s.frequencies[f]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{s.format}</Label>
                <Select value={format} onValueChange={(v) => v && setFormat(v as FormatExport)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="csv">CSV</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sched-email">{s.recipientEmail}</Label>
              <Input
                id="sched-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <ActionError message={error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {s.cancel}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
                {s.create}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ScheduledReportsList;
