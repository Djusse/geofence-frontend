"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, Webhook, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import plateformeService from "@/lib/plateforme-service";
import type {
  ConfigurationWebhookEtendue,
  LivraisonWebhook,
} from "@/types/admin";

const STATUT_BADGE: Record<
  LivraisonWebhook["statut"],
  { label: string; className: string }
> = {
  succes: {
    label: "Succès",
    className: "text-emerald-700 bg-emerald-500/10 border-emerald-500/20",
  },
  echec: {
    label: "Échec",
    className: "text-destructive bg-destructive/10 border-destructive/20",
  },
  retry: {
    label: "Nouvelle tentative",
    className: "text-amber-700 bg-amber-500/10 border-amber-500/20",
  },
};

export interface WebhookConfigProps {
  webhook: ConfigurationWebhookEtendue;
  livraisons: LivraisonWebhook[];
  onWebhookChange: (wh: ConfigurationWebhookEtendue) => void;
  onLivraisonsChange: (liv: LivraisonWebhook[]) => void;
}

export function WebhookConfig({
  webhook,
  livraisons,
  onWebhookChange,
}: WebhookConfigProps) {
  const [url, setUrl] = useState(webhook.url);
  const [estActive, setEstActive] = useState(webhook.estActive);
  const [maxRetries, setMaxRetries] = useState(webhook.nombreTentativesMax);
  const [alerteEmail, setAlerteEmail] = useState(webhook.alerteEmailApresEchec);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    succes: boolean;
    message?: string;
  } | null>(null);

  const echecsRecents = livraisons.filter((l) => l.statut === "echec").length;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await plateformeService.mettreAJourWebhook({
        url,
        estActive,
        nombreTentativesMax: maxRetries,
        alerteEmailApresEchec: alerteEmail,
      });
      onWebhookChange(updated);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTest() {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await plateformeService.testerWebhook();
      setTestResult({
        succes: result.succes,
        message: result.message ?? `HTTP ${result.codeHttp ?? "—"}`,
      });
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      {echecsRecents > 0 && alerteEmail && (
        <Alert variant="destructive" className="border-amber-500/50 bg-amber-500/5">
          <AlertTitle className="text-amber-800 dark:text-amber-400">
            Échecs de livraison webhook
          </AlertTitle>
          <AlertDescription>
            {echecsRecents} livraison(s) en échec après {maxRetries} tentative(s).
            {alerteEmail && " Un email d'alerte a été envoyé à l'administrateur plateforme."}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Webhook className="size-4" aria-hidden />
            Configuration webhook
          </CardTitle>
          <CardDescription className="text-xs">
            Les alertes de votre plateforme seront envoyées en POST JSON vers cette URL.
            Politique de retry : {maxRetries} tentative(s) avant notification email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4 max-w-xl">
            <div className="space-y-2">
              <Label htmlFor="wh-url">URL du webhook</Label>
              <Input
                id="wh-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                required
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="wh-active">Webhook actif</Label>
                <p className="text-xs text-muted-foreground">Désactiver pour suspendre les envois</p>
              </div>
              <Switch
                id="wh-active"
                checked={estActive}
                onCheckedChange={setEstActive}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wh-retries">Tentatives max avant échec</Label>
              <Input
                id="wh-retries"
                type="number"
                min={1}
                max={5}
                value={maxRetries}
                onChange={(e) => setMaxRetries(Number(e.target.value))}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="wh-email">Alerte email après échec</Label>
                <p className="text-xs text-muted-foreground">
                  Notifier l&apos;admin plateforme après épuisement des retries
                </p>
              </div>
              <Switch
                id="wh-email"
                checked={alerteEmail}
                onCheckedChange={setAlerteEmail}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
                Enregistrer
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleTest()}
                disabled={isTesting}
                className="gap-1.5"
              >
                {isTesting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Send className="size-4" aria-hidden />
                )}
                Envoyer un test
              </Button>
            </div>
            {testResult && (
              <p
                className={`text-sm flex items-center gap-1.5 ${
                  testResult.succes ? "text-emerald-600" : "text-destructive"
                }`}
                role="status"
              >
                {testResult.succes ? (
                  <CheckCircle2 className="size-4" aria-hidden />
                ) : (
                  <XCircle className="size-4" aria-hidden />
                )}
                {testResult.message}
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Historique des livraisons</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Tentative</TableHead>
                  <TableHead className="hidden sm:table-cell">HTTP</TableHead>
                  <TableHead className="hidden md:table-cell">Erreur</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {livraisons.map((liv) => (
                  <TableRow key={liv.id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {new Date(liv.deliveredAt).toLocaleString("fr-FR")}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUT_BADGE[liv.statut].className}>
                        {STATUT_BADGE[liv.statut].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {liv.tentative}/{liv.maxTentatives}
                    </TableCell>
                    <TableCell className="text-xs hidden sm:table-cell">
                      {liv.codeHttp ?? "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
                      {liv.messageErreur ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default WebhookConfig;
