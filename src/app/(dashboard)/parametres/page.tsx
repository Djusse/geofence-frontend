"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, Database, Wrench, Save, Loader2, CheckCircle2 } from "lucide-react";
import { ApiLoadState } from "@/components/api/ApiLoadState";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { RoleUtilisateur } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";
import adminSettingsService from "@/lib/admin-settings-service";
import { normalizeError } from "@/lib/error-handler";
import type { ParametresSysteme } from "@/types/admin";

// ---------------------------------------------------------------------------
// Form helpers
// ---------------------------------------------------------------------------

interface ParametresFormState {
  seuilAlertesParJourGlobal: string;
  seuilMesuresParMinuteGlobal: string;
  modeMaintenance: boolean;
  messageMaintenanceFr: string;
  messageMaintenanceEn: string;
  emailAlerteSysteme: string;
  emailRapportJournalier: string;
  envoyerRapportJournalier: boolean;
  retentionDonneesDefautJours: string;
  retentionLogsJours: string;
}

type FormFieldKey = keyof ParametresFormState;

function toFormState(params: ParametresSysteme): ParametresFormState {
  return {
    seuilAlertesParJourGlobal: String(params.seuilAlertesParJourGlobal),
    seuilMesuresParMinuteGlobal: String(params.seuilMesuresParMinuteGlobal),
    modeMaintenance: params.modeMaintenance,
    messageMaintenanceFr: params.messageMaintenanceFr,
    messageMaintenanceEn: params.messageMaintenanceEn,
    emailAlerteSysteme: params.emailAlerteSysteme,
    emailRapportJournalier: params.emailRapportJournalier,
    envoyerRapportJournalier: params.envoyerRapportJournalier,
    retentionDonneesDefautJours: String(params.retentionDonneesDefautJours),
    retentionLogsJours: String(params.retentionLogsJours),
  };
}

function toPayload(form: ParametresFormState): ParametresSysteme {
  return {
    seuilAlertesParJourGlobal: parseInt(form.seuilAlertesParJourGlobal, 10),
    seuilMesuresParMinuteGlobal: parseInt(form.seuilMesuresParMinuteGlobal, 10),
    modeMaintenance: form.modeMaintenance,
    messageMaintenanceFr: form.messageMaintenanceFr.trim(),
    messageMaintenanceEn: form.messageMaintenanceEn.trim(),
    emailAlerteSysteme: form.emailAlerteSysteme.trim(),
    emailRapportJournalier: form.emailRapportJournalier.trim(),
    envoyerRapportJournalier: form.envoyerRapportJournalier,
    retentionDonneesDefautJours: parseInt(form.retentionDonneesDefautJours, 10),
    retentionLogsJours: parseInt(form.retentionLogsJours, 10),
  };
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ParametresPlateformePage() {
  const p = useAppContent().pages.settings;
  const common = useAppContent().common;

  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            {common.accessDeniedSuperAdmin}
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader titre={p.title} description={p.description} className="mb-6" />
        <ParametresForm />
      </Container>
    </RoleGuard>
  );
}

// ---------------------------------------------------------------------------
// Formulaire
// ---------------------------------------------------------------------------

function ParametresForm() {
  const f = useAppContent().pages.settings.form;
  const [form, setForm] = useState<ParametresFormState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FormFieldKey, string>>>({});

  const lancer = useCallback(
    () =>
      adminSettingsService
        .obtenirParametres()
        .then((params) => {
          setForm(toFormState(params));
          setLoadError(null);
        })
        .catch((err) => {
          setForm(null);
          setLoadError(normalizeError(err).message);
        })
        .finally(() => setIsLoading(false)),
    [],
  );

  const charger = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    await lancer();
  }, [lancer]);

  // `isLoading` vaut déjà true au montage : pas de setState synchrone ici.
  useEffect(() => {
    void lancer();
  }, [lancer]);

  function set<K extends FormFieldKey>(key: K, value: ParametresFormState[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setSaved(false);
    setSaveError(null);
  }

  function valider(state: ParametresFormState): boolean {
    const e: Partial<Record<FormFieldKey, string>> = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRe.test(state.emailAlerteSysteme.trim())) {
      e.emailAlerteSysteme = f.errors.invalidEmail;
    }
    if (state.envoyerRapportJournalier && !emailRe.test(state.emailRapportJournalier.trim())) {
      e.emailRapportJournalier = f.errors.invalidEmail;
    }
    const seuil1 = parseInt(state.seuilAlertesParJourGlobal, 10);
    if (isNaN(seuil1) || seuil1 <= 0) {
      e.seuilAlertesParJourGlobal = f.errors.positiveInteger;
    }
    const seuil2 = parseInt(state.seuilMesuresParMinuteGlobal, 10);
    if (isNaN(seuil2) || seuil2 <= 0) {
      e.seuilMesuresParMinuteGlobal = f.errors.positiveInteger;
    }
    const ret1 = parseInt(state.retentionDonneesDefautJours, 10);
    if (isNaN(ret1) || ret1 <= 0) {
      e.retentionDonneesDefautJours = f.errors.positiveInteger;
    }
    const ret2 = parseInt(state.retentionLogsJours, 10);
    if (isNaN(ret2) || ret2 <= 0) {
      e.retentionLogsJours = f.errors.positiveInteger;
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form || !valider(form)) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      const updated = await adminSettingsService.modifierParametres(toPayload(form));
      setForm(toFormState(updated));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setSaveError(normalizeError(err).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ApiLoadState isLoading={isLoading} error={loadError} onRetry={charger}>
      {form && (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* ── Seuils d'alerte ── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bell className="size-4" aria-hidden />
                {f.thresholds.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {f.thresholds.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="seuil-alertes">{f.thresholds.alertsPerDay}</Label>
                <Input
                  id="seuil-alertes"
                  type="number"
                  min="1"
                  value={form.seuilAlertesParJourGlobal}
                  onChange={(e) => set("seuilAlertesParJourGlobal", e.target.value)}
                  aria-invalid={!!errors.seuilAlertesParJourGlobal}
                  disabled={isSaving}
                  className="h-8"
                />
                {errors.seuilAlertesParJourGlobal && (
                  <p className="text-xs text-destructive">{errors.seuilAlertesParJourGlobal}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seuil-mesures">{f.thresholds.measuresPerMinute}</Label>
                <Input
                  id="seuil-mesures"
                  type="number"
                  min="1"
                  value={form.seuilMesuresParMinuteGlobal}
                  onChange={(e) => set("seuilMesuresParMinuteGlobal", e.target.value)}
                  aria-invalid={!!errors.seuilMesuresParMinuteGlobal}
                  disabled={isSaving}
                  className="h-8"
                />
                {errors.seuilMesuresParMinuteGlobal && (
                  <p className="text-xs text-destructive">{errors.seuilMesuresParMinuteGlobal}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ── Mode maintenance ── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wrench className="size-4" aria-hidden />
                {f.maintenance.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {f.maintenance.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Switch
                  id="mode-maintenance"
                  checked={form.modeMaintenance}
                  onCheckedChange={(v) => set("modeMaintenance", v)}
                  disabled={isSaving}
                />
                <Label htmlFor="mode-maintenance" className="font-normal">
                  {form.modeMaintenance ? (
                    <span className="text-amber-600 dark:text-amber-400 font-medium">
                      {f.maintenance.enabled}
                    </span>
                  ) : (
                    f.maintenance.disabled
                  )}
                </Label>
              </div>

              {form.modeMaintenance && (
                <div className="grid gap-3 sm:grid-cols-2 pt-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="msg-fr" className="text-xs">
                      {f.maintenance.messageFr}
                    </Label>
                    <textarea
                      id="msg-fr"
                      rows={3}
                      value={form.messageMaintenanceFr}
                      onChange={(e) => set("messageMaintenanceFr", e.target.value)}
                      disabled={isSaving}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="msg-en" className="text-xs">
                      {f.maintenance.messageEn}
                    </Label>
                    <textarea
                      id="msg-en"
                      rows={3}
                      value={form.messageMaintenanceEn}
                      onChange={(e) => set("messageMaintenanceEn", e.target.value)}
                      disabled={isSaving}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ── Notifications ── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bell className="size-4" aria-hidden />
                {f.notifications.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {f.notifications.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email-alerte">{f.notifications.systemEmail}</Label>
                <Input
                  id="email-alerte"
                  type="email"
                  placeholder="admin@yowfencer.com"
                  value={form.emailAlerteSysteme}
                  onChange={(e) => set("emailAlerteSysteme", e.target.value)}
                  aria-invalid={!!errors.emailAlerteSysteme}
                  disabled={isSaving}
                  className="h-8 max-w-sm"
                />
                {errors.emailAlerteSysteme && (
                  <p className="text-xs text-destructive">{errors.emailAlerteSysteme}</p>
                )}
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Switch
                    id="rapport-journalier"
                    checked={form.envoyerRapportJournalier}
                    onCheckedChange={(v) => set("envoyerRapportJournalier", v)}
                    disabled={isSaving}
                  />
                  <Label htmlFor="rapport-journalier" className="font-normal">
                    {f.notifications.dailyReport}
                  </Label>
                </div>

                {form.envoyerRapportJournalier && (
                  <div className="space-y-1.5 pl-1">
                    <Label htmlFor="email-rapport" className="text-xs">
                      {f.notifications.dailyReportRecipient}
                    </Label>
                    <Input
                      id="email-rapport"
                      type="email"
                      placeholder="admin@yowfencer.com"
                      value={form.emailRapportJournalier}
                      onChange={(e) => set("emailRapportJournalier", e.target.value)}
                      aria-invalid={!!errors.emailRapportJournalier}
                      disabled={isSaving}
                      className="h-8 max-w-sm"
                    />
                    {errors.emailRapportJournalier && (
                      <p className="text-xs text-destructive">{errors.emailRapportJournalier}</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ── Rétention ── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Database className="size-4" aria-hidden />
                {f.retention.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {f.retention.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="retention-donnees">{f.retention.measurements}</Label>
                <Input
                  id="retention-donnees"
                  type="number"
                  min="1"
                  value={form.retentionDonneesDefautJours}
                  onChange={(e) => set("retentionDonneesDefautJours", e.target.value)}
                  aria-invalid={!!errors.retentionDonneesDefautJours}
                  disabled={isSaving}
                  className="h-8"
                />
                {errors.retentionDonneesDefautJours && (
                  <p className="text-xs text-destructive">{errors.retentionDonneesDefautJours}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="retention-logs">{f.retention.logs}</Label>
                <Input
                  id="retention-logs"
                  type="number"
                  min="1"
                  value={form.retentionLogsJours}
                  onChange={(e) => set("retentionLogsJours", e.target.value)}
                  aria-invalid={!!errors.retentionLogsJours}
                  disabled={isSaving}
                  className="h-8"
                />
                {errors.retentionLogsJours && (
                  <p className="text-xs text-destructive">{errors.retentionLogsJours}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ── Actions ── */}
          <div className="flex items-center gap-3 justify-end">
            {saveError && (
              <p className="text-sm text-destructive max-w-md text-right">{saveError}</p>
            )}
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-[#f35704] dark:text-[#f35704]">
                <CheckCircle2 className="size-4" />
                {f.saved}
              </span>
            )}
            <Button type="submit" disabled={isSaving} className="gap-1.5">
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {f.saving}
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  {f.save}
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </ApiLoadState>
  );
}
