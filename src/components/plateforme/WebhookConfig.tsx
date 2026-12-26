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
import { useI18n } from "@/contexts/I18nProvider";
import { useAppContent } from "@/hooks/useAppContent";
import { ActionError } from "@/components/api/ActionError";
import { useAction } from "@/hooks/useAction";
import { toIntlLocale } from "@/lib/locale-format";
import plateformeService from "@/lib/plateforme-service";
import type {
  ConfigurationWebhookEtendue,
  LivraisonWebhook,
} from "@/types/admin";

const STATUT_BADGE_CLASS: Record<LivraisonWebhook["statut"], string> = {
  succes: "text-[#e04e03] bg-[#f35704]/10 border-[#f35704]/20",
  echec: "text-destructive bg-destructive/10 border-destructive/20",
  retry: "text-amber-700 bg-amber-500/10 border-amber-500/20",
};

export interface WebhookConfigProps {
  webhook: ConfigurationWebhookEtendue;
  livraisons: LivraisonWebhook[];
  onWebhookChange: (wh: ConfigurationWebhookEtendue) => void;
}

export function WebhookConfig({
  webhook,
  livraisons,
  onWebhookChange,
}: WebhookConfigProps) {
  const t = useAppContent().plateforme.webhook;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const [url, setUrl] = useState(webhook.url ?? "");
  const [estActive, setEstActive] = useState(webhook.estActive);
  const [maxRetries, setMaxRetries] = useState(webhook.nombreTentativesMax);
  const [alerteEmail, setAlerteEmail] = useState(webhook.alerteEmailApresEchec);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const { error, run } = useAction();
  const [testResult, setTestResult] = useState<{
    succes: boolean;
    message?: string;
  } | null>(null);

  const echecsRecents = livraisons.filter((l) => l.statut === "echec").length;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setSaved(false);
    const ok = await run(async () => {
      const updated = await plateformeService.mettreAJourWebhook({
        url,
        estActive,
        nombreTentativesMax: maxRetries,
        alerteEmailApresEchec: alerteEmail,
      });
      onWebhookChange(updated);
    });
    setSaved(ok);
    setIsSaving(false);
  }

  async function handleTest() {
    setIsTesting(true);
    setTestResult(null);
    setSaved(false);
    await run(async () => {
      const result = await plateformeService.testerWebhook();
      setTestResult({
        succes: result.succes,
        message: result.message ?? `HTTP ${result.codeHttp ?? "—"}`,
      });
    });
    setIsTesting(false);
  }

  return (
    <div className="space-y-6">
      {echecsRecents > 0 && alerteEmail && (
        <Alert
          variant="destructive"
          className="border-amber-500/50 bg-amber-500/5"
        >
          <AlertTitle className="text-amber-800 dark:text-amber-400">
            {t.deliveryFailures}
          </AlertTitle>
          <AlertDescription>
            {t.deliveryFailuresDesc(echecsRecents, maxRetries, alerteEmail)}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Webhook className="size-4" aria-hidden />
            {t.configTitle}
          </CardTitle>
          <CardDescription className="text-xs">
            {t.configDesc(maxRetries)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => void handleSave(e)}
            className="space-y-4 max-w-xl"
          >
            <div className="space-y-2">
              <Label htmlFor="wh-url">{t.url}</Label>
              <Input
                id="wh-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t.urlPlaceholder}
                required
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="wh-active">{t.active}</Label>
                <p className="text-xs text-muted-foreground">{t.activeHint}</p>
              </div>
              <Switch
                id="wh-active"
                checked={estActive}
                onCheckedChange={setEstActive}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wh-retries">{t.maxRetries}</Label>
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
                <Label htmlFor="wh-email">{t.emailAlert}</Label>
                <p className="text-xs text-muted-foreground">
                  {t.emailAlertHint}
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
                {isSaving && (
                  <Loader2 className="size-4 animate-spin mr-2" aria-hidden />
                )}
                {t.save}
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
                {t.sendTest}
              </Button>
            </div>
            <ActionError message={error} />
            {saved && (
              <p className="flex items-center gap-1.5 text-sm" role="status">
                <CheckCircle2 className="size-4 text-[#f35704]" aria-hidden />
                {t.saved}
              </p>
            )}
            {testResult && (
              <p
                className={`text-sm flex items-center gap-1.5 ${
                  testResult.succes ? "text-[#f35704]" : "text-destructive"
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
          <CardTitle className="text-sm">{t.historyTitle}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.columns.date}</TableHead>
                  <TableHead>{t.columns.status}</TableHead>
                  <TableHead>{t.columns.attempt}</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    {t.columns.http}
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t.columns.error}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {livraisons.map((liv) => (
                  <TableRow key={liv.id}>
                    <TableCell className="text-xs whitespace-nowrap">
                      {new Date(liv.deliveredAt).toLocaleString(intl)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={STATUT_BADGE_CLASS[liv.statut]}
                      >
                        {t.status[liv.statut]}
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
