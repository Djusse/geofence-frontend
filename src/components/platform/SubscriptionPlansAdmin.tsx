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
import platformService from "@/lib/platform-service";
import type { PlanAbonnement } from "@/types/subscriptions";
import { TypePlan } from "@/types/subscriptions";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatLimite(val: number): string {
  return val === -1 ? "Illimité" : String(val);
}

function formatPrix(prix: number, devise: string): string {
  if (prix === 0) return "Gratuit";
  return `${prix.toFixed(2)} ${devise}/mois`;
}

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
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanAbonnement | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<PlanAbonnement | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const particuliers = plans.filter((p) => p.typePlan === TypePlan.PARTICULIER);
  const orgs = plans.filter((p) => p.typePlan === TypePlan.PLATEFORME);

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
      setErreur("Impossible d'enregistrer le plan. Réessayez.");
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
      setErreur("Impossible de modifier le statut du plan.");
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
      setErreur("Impossible de supprimer le plan.");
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
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CreditCard className="size-4" aria-hidden />
              {titre}
              <span className="text-xs font-normal text-muted-foreground">
                ({items.length} plan{items.length !== 1 ? "s" : ""})
              </span>
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-7 text-xs"
              onClick={ouvrirCreation}
            >
              <Plus className="size-3.5" />
              Nouveau plan
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Aucun plan {typePlan === TypePlan.PARTICULIER ? "particulier" : "plateforme"}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plan</TableHead>
                    <TableHead>Prix</TableHead>
                    <TableHead>Objets</TableHead>
                    <TableHead>Params/objet</TableHead>
                    {typePlan === TypePlan.PLATEFORME && (
                      <TableHead>Utilisateurs</TableHead>
                    )}
                    <TableHead>Rétention</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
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
                                Recommandé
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
                          {plan.limites.retentionDonneeJours === -1
                            ? "Illimité"
                            : `${plan.limites.retentionDonneeJours}j`}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={plan.estActif ? "default" : "secondary"}
                            className="text-[11px]"
                          >
                            {plan.estActif ? "Actif" : "Inactif"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            {/* Modifier */}
                            <button
                              type="button"
                              onClick={() => ouvrirModification(plan)}
                              disabled={isToggling || isDeleting}
                              className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-40"
                              aria-label={`Modifier ${plan.nom}`}
                            >
                              <Edit2 className="size-3.5" />
                            </button>

                            {/* Activer / Désactiver */}
                            <button
                              type="button"
                              onClick={() => void toggleActif(plan)}
                              disabled={isToggling || isDeleting}
                              className={[
                                "p-1.5 rounded transition-colors disabled:opacity-40",
                                plan.estActif
                                  ? "text-muted-foreground hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                  : "text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30",
                              ].join(" ")}
                              aria-label={plan.estActif ? `Désactiver ${plan.nom}` : `Activer ${plan.nom}`}
                            >
                              {isToggling ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : plan.estActif ? (
                                <PowerOff className="size-3.5" />
                              ) : (
                                <Power className="size-3.5" />
                              )}
                            </button>

                            {/* Supprimer */}
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(plan)}
                              disabled={isToggling || isDeleting}
                              className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-40"
                              aria-label={`Supprimer ${plan.nom}`}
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
      {/* Erreur globale */}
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

      {/* Bouton global de création */}
      <div className="flex justify-end">
        <Button onClick={ouvrirCreation} className="gap-1.5">
          <Plus className="size-4" />
          Créer un plan
        </Button>
      </div>

      <PlanTable items={particuliers} titre="Plans particuliers" typePlan={TypePlan.PARTICULIER} />
      <PlanTable items={orgs} titre="Plans plateforme" typePlan={TypePlan.PLATEFORME} />

      {/* Formulaire création / modification */}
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

      {/* Dialog de confirmation de suppression */}
      <Dialog open={!!confirmDelete} onOpenChange={(open) => { if (!open) setConfirmDelete(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Supprimer le plan</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer le plan{" "}
              <span className="font-semibold text-foreground">
                {confirmDelete?.nom}
              </span>{" "}
              ? Cette action est irréversible. Les abonnements existants sur ce plan
              ne seront pas affectés immédiatement.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(null)}
              disabled={!!deletingId}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => void confirmerSuppression()}
              disabled={!!deletingId}
            >
              {deletingId ? (
                <>
                  <Loader2 className="size-4 mr-1.5 animate-spin" />
                  Suppression…
                </>
              ) : (
                "Supprimer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default SubscriptionPlansAdmin;
