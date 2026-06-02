"use client";

import { useEffect, useState } from "react";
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
import reportsService from "@/lib/reports-service";
import type { RapportPlanifie, PorteeRapport, FrequenceRapport } from "@/types/reports";
import type { FormatExport } from "@/types/api";

const FREQ_LABEL: Record<FrequenceRapport, string> = {
  quotidien: "Quotidien",
  hebdomadaire: "Hebdomadaire",
  mensuel: "Mensuel",
};

export interface ScheduledReportsListProps {
  porteesDisponibles: PorteeRapport[];
}

export function ScheduledReportsList({ porteesDisponibles }: ScheduledReportsListProps) {
  const [items, setItems] = useState<RapportPlanifie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [titre, setTitre] = useState("");
  const [portee, setPortee] = useState<PorteeRapport>(porteesDisponibles[0]);
  const [frequence, setFrequence] = useState<FrequenceRapport>("hebdomadaire");
  const [format, setFormat] = useState<FormatExport>("csv");
  const [email, setEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function charger() {
    setIsLoading(true);
    const data = await reportsService.listerRapportsPlanifies();
    setItems(data);
    setIsLoading(false);
  }

  useEffect(() => {
    void charger();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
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
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActif(id: string, actif: boolean) {
    await reportsService.basculerRapportPlanifie(id, actif);
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, estActif: actif } : r)));
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce rapport planifié ?")) return;
    await reportsService.supprimerRapportPlanifie(id);
    setItems((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Envoyez automatiquement des exports par email.
        </p>
        <Button size="sm" className="gap-1.5" onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" aria-hidden />
          Planifier
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </div>
      ) : items.length === 0 ? (
        <Card className="py-8 text-center text-sm text-muted-foreground">
          Aucun rapport planifié.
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
                    {FREQ_LABEL[r.frequence]} · {r.format.toUpperCase()} → {r.emailDestinataire}
                  </p>
                  {r.prochainEnvoiAt && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Prochain envoi :{" "}
                      {new Date(r.prochainEnvoiAt).toLocaleString("fr-FR")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={r.estActif ? "default" : "secondary"}>
                    {r.estActif ? "Actif" : "Pause"}
                  </Badge>
                  <Switch
                    checked={r.estActif}
                    onCheckedChange={(v) => void toggleActif(r.id, v)}
                    aria-label="Activer ou désactiver"
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void handleDelete(r.id)}
                    aria-label="Supprimer"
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
            <DialogTitle>Nouveau rapport planifié</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sched-titre">Titre</Label>
              <Input
                id="sched-titre"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Portée</Label>
              <Select value={portee} onValueChange={(v) => v && setPortee(v as PorteeRapport)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {porteesDisponibles.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Fréquence</Label>
                <Select value={frequence} onValueChange={(v) => v && setFrequence(v as FrequenceRapport)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quotidien">Quotidien</SelectItem>
                    <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                    <SelectItem value="mensuel">Mensuel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Format</Label>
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
              <Label htmlFor="sched-email">Email destinataire</Label>
              <Input
                id="sched-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ScheduledReportsList;
