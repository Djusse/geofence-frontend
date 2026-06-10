"use client";

/**
 * SubscriptionPlansAdmin — gestion CRUD des plans d'abonnement pour le SuperAdmin.
 * Affiche les plans groupés par type (Particulier / Plateforme) avec
 * les actions Créer, Modifier, Activer/Désactiver et Supprimer.
 */

import { useState } from "react";
import {
  CreditCard,
  Edit2,
  Plus,
  Power,
  PowerOff,
  Star,
  Trash2,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { PlanAbonnementForm } from "./PlanAbonnementForm";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import platformService from "@/lib/platform-service";
import { formaterPrixPlan } from "@/lib/plan-currency";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

interface SubscriptionPlansAdminProps {
  plans: PlanAbonnement[];
  onPlansChange: (plans: PlanAbonnement[]) => void;
}

export function SubscriptionPlansAdmin({
  plans,
  onPlansChange,
}: SubscriptionPlansAdminProps) {
  const sp = useAppContent().platform.subscriptionPlans;
  const a = sp.admin;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanAbonnement | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PlanAbonnement | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const particuliers = plans.filter((p) => p.typePlan === TypePlan.PARTICULIER);
  const orgs = plans.filter((p) => p.typePlan === TypePlan.PLATEFORME);

  function formatLimite(val: number): string {
    return val === -1 ? sp.unlimited : String(val);
  }

  function formatPrix(prix: number, devise: string): string {
    return formaterPrixPlan(prix, devise, {
      freeLabel: sp.free,
      perMonthSuffix: a.perMonthSuffix,
      locale: intl,
    });
  }

  function formatRetention(jours: number): string {
    return jours === -1 ? sp.unlimited : a.retentionDays(jours);
  }

  // ── Créer ──────────────────────────────────────────────────────────────────
  function ouvrirCreation() {
    setEditingPlan(undefined);
    setFormOpen(true);
  }

  // ── Modifier ───────────────────────────────────────────────────────────────
  function ouvrirModification(plan: PlanAbonnement) {
    setEditingPlan(plan);
    setFormOpen(true);
  }

  // ── Submit (création ou modification) ─────────────────────────────────────
  async function handleSubmit(
    payload: Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">
  ) {
    setIsSubmitting(true);
    setErreur(null);
    try {
      if (editingPlan) {
        const updated = await platformService.modifierPlan(editingPlan.id, payload);
        onPlansChange(plans.map((p) => (p.id === editingPlan.id ? updated : p)));
      } else {
        const created = await platformService.creerPlan(payload);
        onPlansChange([...plans, created]);
      }
      setFormOpen(false);
    } catch {
      setErreur(a.saveError);
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Activer / Désactiver ───────────────────────────────────────────────────
  async function toggleActif(plan: PlanAbonnement) {
    setTogglingId(plan.id);
    setErreur(null);
    try {
      const updated = await platformService.modifierPlan(plan.id, {
        estActif: !plan.estActif,
      });
      onPlansChange(plans.map((p) => (p.id === plan.id ? updated : p)));
    } catch {
      setErreur(a.toggleStatusError);
    } finally {
      setTogglingId(null);
    }
  }

  // ── Supprimer ──────────────────────────────────────────────────────────────
  async function confirmerSuppression() {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    setErreur(null);
    try {
      await platformService.supprimerPlan(confirmDelete.id);
      onPlansChange(plans.filter((p) => p.id !== confirmDelete.id));
      setConfirmDelete(null);
    } catch {
      setErreur(a.deleteError);
    } finally {
      setDeletingId(null);
    }
  }

  // ── Table de plans ─────────────────────────────────────────────────────────
  function PlanTable({
    items,
    titre,
    typePlan,
  }: {
    items: PlanAbonnement[];
    titre: string;
    typePlan: TypePlan;
  }) {
    const typeLabel =
      typePlan === TypePlan.PARTICULIER
        ? sp.form.types.particulier.toLowerCase()
        : sp.form.types.plateforme.toLowerCase();

    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CreditCard className="size-4" aria-hidden />
              {titre}
              <span className="text-xs font-normal text-muted-foreground">
                {a.planCount(items.length)}
              </span>
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-7 text-xs"
              onClick={ouvrirCreation}
            >
              <Plus className="size-3.5" />
              {a.newPlan}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {a.empty(typeLabel)}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{a.columns.name}</TableHead>
                    <TableHead>{a.columns.price}</TableHead>
                    <TableHead>{a.columns.objects}</TableHead>
                    <TableHead>{a.columns.parameters}</TableHead>
                    {typePlan === TypePlan.PLATEFORME && (
                      <TableHead>{a.columns.users}</TableHead>
                    )}
                    <TableHead>{a.columns.retention}</TableHead>
                    <TableHead>{a.columns.status}</TableHead>
                    <TableHead className="text-right">{a.columns.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((plan) => {
                    const isToggling = togglingId === plan.id;
                    const isDeleting = deletingId === plan.id;
                    return (
                      <TableRow key={plan.id}>
                        <TableCell>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-medium text-sm">{plan.nom}</span>
                            {plan.estRecommande && (
                              <Badge
                                variant="outline"
                                className="text-[10px] gap-0.5 text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/30"
                              >
                                <Star className="size-2.5" />
                                {a.recommended}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate">
                            {plan.description}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatPrix(plan.prix, plan.devise)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatLimite(plan.limites.maxObjets)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {formatLimite(plan.limites.maxParametresParObjet)}
                        </TableCell>
                        {typePlan === TypePlan.PLATEFORME && (
                          <TableCell className="text-sm">
                            {formatLimite(plan.limites.maxUtilisateurs ?? -1)}
                          </TableCell>
                        )}
                        <TableCell className="text-sm">
                          {formatRetention(plan.limites.retentionDonneeJours)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={plan.estActif ? "default" : "secondary"}
                            className="text-[11px]"
                          >
                            {plan.estActif ? a.status.active : a.status.inactive}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => ouvrirModification(plan)}
                              disabled={isToggling || isDeleting}
                              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40"
                              aria-label={a.editPlan(plan.nom)}
                            >
                              <Edit2 className="size-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => void toggleActif(plan)}
                              disabled={isToggling || isDeleting}
                              className={[
                                "p-1.5 rounded transition-colors disabled:opacity-40",
                                plan.estActif
                                  ? "text-muted-foreground hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                  : "text-muted-foreground hover:text-[#f35704] hover:bg-[#fff5ee] dark:hover:bg-[#f35704]/20",
                              ].join(" ")}
                              aria-label={
                                plan.estActif
                                  ? a.deactivatePlan(plan.nom)
                                  : a.activatePlan(plan.nom)
                              }
                            >
                              {isToggling ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : plan.estActif ? (
                                <PowerOff className="size-3.5" />
                              ) : (
                                <Power className="size-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => setConfirmDelete(plan)}
                              disabled={isToggling || isDeleting}
                              className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                              aria-label={a.deletePlan(plan.nom)}
                            >
                              {isDeleting ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {erreur && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{erreur}</span>
          <button
            type="button"
            onClick={() => setErreur(null)}
            className="ml-auto text-destructive/70 hover:text-destructive"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={ouvrirCreation} className="gap-1.5">
          <Plus className="size-4" />
          {a.create}
        </Button>
      </div>

      <PlanTable
        items={particuliers}
        titre={a.titleIndividuals}
        typePlan={TypePlan.PARTICULIER}
      />
      <PlanTable items={orgs} titre={a.titlePlatforms} typePlan={TypePlan.PLATEFORME} />

      <PlanAbonnementForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingPlan(undefined);
        }}
        plan={editingPlan}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />

      <Dialog
        open={!!confirmDelete}
        onOpenChange={(open) => {
          if (!open) setConfirmDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{a.deleteTitle}</DialogTitle>
            <DialogDescription>
              {confirmDelete && a.deleteDescription(confirmDelete.nom)}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(null)}
              disabled={!!deletingId}
            >
              {a.cancel}
            </Button>
            <Button
              variant="destructive"
              onClick={() => void confirmerSuppression()}
              disabled={!!deletingId}
            >
              {deletingId ? (
                <>
                  <Loader2 className="size-4 mr-1.5 animate-spin" />
                  {a.deleting}
                </>
              ) : (
                a.delete
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default SubscriptionPlansAdmin;
