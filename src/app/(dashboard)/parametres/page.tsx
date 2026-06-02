"use client";

import { useState } from "react";
import { Settings, Bell, Database, Wrench, Save, Loader2, CheckCircle2 } from "lucide-react";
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

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ParametresSysteme {
  // Seuils d'alerte
  seuilAlertesParJourGlobal: string;
  seuilMesuresParMinuteGlobal: string;
  // Mode maintenance
  modeMaintenance: boolean;
  messageMaintenanceFr: string;
  messageMaintenanceEn: string;
  // Notifications
  emailAlerteSysteme: string;
  emailRapportJournalier: string;
  envoyerRapportJournalier: boolean;
  // Rétention
  retentionDonneesDefautJours: string;
  retentionLogsJours: string;
}

const DEFAUTS: ParametresSysteme = {
  seuilAlertesParJourGlobal: "10000",
  seuilMesuresParMinuteGlobal: "50000",
  modeMaintenance: false,
  messageMaintenanceFr: "La plateforme est en maintenance. Veuillez réessayer dans quelques minutes.",
  messageMaintenanceEn: "The platform is under maintenance. Please try again in a few minutes.",
  emailAlerteSysteme: "ops@geofence.io",
  emailRapportJournalier: "admin@geofence.io",
  envoyerRapportJournalier: true,
  retentionDonneesDefautJours: "90",
  retentionLogsJours: "30",
};

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ParametresPlateformePage() {
  return (
    <RoleGuard
      roles={[RoleUtilisateur.SUPERADMIN]}
      fallback={
        <Container>
          <p className="text-sm text-muted-foreground py-12 text-center">
            Accès réservé aux SuperAdmin.
          </p>
        </Container>
      }
    >
      <Container>
        <PageHeader
          titre="Paramètres plateforme"
          description="Configuration système, notifications et politique de rétention."
          className="mb-6"
        />
        <ParametresForm />
      </Container>
    </RoleGuard>
  );
}

// ---------------------------------------------------------------------------
// Formulaire
// ---------------------------------------------------------------------------

function ParametresForm() {
  const [form, setForm] = useState<ParametresSysteme>({ ...DEFAUTS });
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ParametresSysteme, string>>>({});

  function set<K extends keyof ParametresSysteme>(key: K, value: ParametresSysteme[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function valider(): boolean {
    const e: Partial<Record<keyof ParametresSysteme, string>> = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRe.test(form.emailAlerteSysteme.trim())) {
      e.emailAlerteSysteme = "Adresse e-mail invalide.";
    }
    if (form.envoyerRapportJournalier && !emailRe.test(form.emailRapportJournalier.trim())) {
      e.emailRapportJournalier = "Adresse e-mail invalide.";
    }
    const seuil1 = parseInt(form.seuilAlertesParJourGlobal);
    if (isNaN(seuil1) || seuil1 <= 0) {
      e.seuilAlertesParJourGlobal = "Valeur entière positive requise.";
    }
    const seuil2 = parseInt(form.seuilMesuresParMinuteGlobal);
    if (isNaN(seuil2) || seuil2 <= 0) {
      e.seuilMesuresParMinuteGlobal = "Valeur entière positive requise.";
    }
    const ret1 = parseInt(form.retentionDonneesDefautJours);
    if (isNaN(ret1) || ret1 <= 0) {
      e.retentionDonneesDefautJours = "Valeur entière positive requise.";
    }
    const ret2 = parseInt(form.retentionLogsJours);
    if (isNaN(ret2) || ret2 <= 0) {
      e.retentionLogsJours = "Valeur entière positive requise.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valider()) return;

    setIsSaving(true);
    try {
      // Mock: simule un appel API
      await new Promise<void>((r) => setTimeout(r, 700));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* ── Seuils d'alerte ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bell className="size-4" aria-hidden />
            Seuils d&apos;alerte globaux
          </CardTitle>
          <CardDescription className="text-xs">
            Déclenchent une alerte système si ces valeurs sont dépassées sur l&apos;ensemble de la plateforme.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="seuil-alertes">Alertes / jour (global)</Label>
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
            <Label htmlFor="seuil-mesures">Mesures / minute (global)</Label>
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
            Mode maintenance
          </CardTitle>
          <CardDescription className="text-xs">
            Lorsqu&apos;il est activé, les utilisateurs voient le message de maintenance et ne peuvent pas se connecter.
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
                <span className="text-amber-600 dark:text-amber-400 font-medium">Maintenance activée</span>
              ) : (
                "Maintenance désactivée"
              )}
            </Label>
          </div>

          {form.modeMaintenance && (
            <div className="grid gap-3 sm:grid-cols-2 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="msg-fr" className="text-xs">Message (français)</Label>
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
                <Label htmlFor="msg-en" className="text-xs">Message (anglais)</Label>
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
            Notifications système
          </CardTitle>
          <CardDescription className="text-xs">
            Destinataires des alertes techniques et rapports automatiques.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email-alerte">E-mail d&apos;alerte système</Label>
            <Input
              id="email-alerte"
              type="email"
              placeholder="ops@geofence.io"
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
                Envoyer un rapport journalier automatique
              </Label>
            </div>

            {form.envoyerRapportJournalier && (
              <div className="space-y-1.5 pl-1">
                <Label htmlFor="email-rapport" className="text-xs">Destinataire du rapport</Label>
                <Input
                  id="email-rapport"
                  type="email"
                  placeholder="admin@geofence.io"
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
            Politique de rétention
          </CardTitle>
          <CardDescription className="text-xs">
            Durée de conservation des données par défaut (peut être surchargée par plan).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="retention-donnees">Données de mesures (jours)</Label>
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
            <Label htmlFor="retention-logs">Logs système (jours)</Label>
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
        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-4" />
            Paramètres enregistrés
          </span>
        )}
        <Button type="submit" disabled={isSaving} className="gap-1.5">
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Enregistrement…
            </>
          ) : (
            <>
              <Save className="size-4" />
              Enregistrer
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
