"use client";

/**
 * PlanAbonnementForm — formulaire de création / modification d'un plan d'abonnement.
 * Utilisé par le SuperAdmin sur /abonnements.
 */

import { useEffect, useState } from "react";
import { Plus, Trash2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useAppContent } from "@/hooks/useAppContent";
import { TypePlan, PeriodeFacturation, DeviseAbonnement } from "@/types/subscriptions";
import type { PlanAbonnement, LimitesAbonnement } from "@/types/subscriptions";
import {
  DEVISES_PLAN_DISPONIBLES,
  normaliserDevisePlan,
  suffixePrixMensuel,
} from "@/lib/plan-currency";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FormData = {
  nom: string;
  description: string;
  prix: string;
  devise: DeviseAbonnement;
  periodeFacturation: PeriodeFacturation;
  typePlan: TypePlan;
  estActif: boolean;
  estRecommande: boolean;
  fonctionnalites: string[];
  nouvelleFonctionnalite: string;
  maxObjets: string;
  maxParametresParObjet: string;
  maxAppareils: string;
  retentionDonneeJours: string;
  maxAlertesParJour: string;
  maxUtilisateurs: string;
  limiteTauxApiParMinute: string;
};

type FormErrors = Partial<Record<keyof FormData | "global", string>>;

const ILLIMITE = "-1";

function toFormData(plan?: PlanAbonnement): FormData {
  if (!plan) {
    return {
      nom: "",
      description: "",
      prix: "0",
      devise: DeviseAbonnement.EUR,
      periodeFacturation: PeriodeFacturation.MENSUEL,
      typePlan: TypePlan.PARTICULIER,
      estActif: true,
      estRecommande: false,
      fonctionnalites: [],
      nouvelleFonctionnalite: "",
      maxObjets: "10",
      maxParametresParObjet: "5",
      maxAppareils: "10",
      retentionDonneeJours: "90",
      maxAlertesParJour: "200",
      maxUtilisateurs: "0",
      limiteTauxApiParMinute: "120",
    };
  }
  const l = plan.limites;
  return {
    nom: plan.nom,
    description: plan.description,
    prix: String(plan.prix),
    devise: normaliserDevisePlan(plan.devise),
    periodeFacturation: plan.periodeFacturation,
    typePlan: plan.typePlan,
    estActif: plan.estActif,
    estRecommande: plan.estRecommande ?? false,
    fonctionnalites: [...plan.fonctionnalites],
    nouvelleFonctionnalite: "",
    maxObjets: String(l.maxObjets),
    maxParametresParObjet: String(l.maxParametresParObjet),
    maxAppareils: String(l.maxAppareils),
    retentionDonneeJours: String(l.retentionDonneeJours),
    maxAlertesParJour: String(l.maxAlertesParJour),
    maxUtilisateurs: String(l.maxUtilisateurs ?? 0),
    limiteTauxApiParMinute: String(l.limiteTauxApiParMinute),
  };
}

function toPayload(form: FormData): Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt"> {
  const limites: LimitesAbonnement = {
    maxObjets: parseInt(form.maxObjets) || -1,
    maxParametresParObjet: parseInt(form.maxParametresParObjet) || -1,
    maxAppareils: parseInt(form.maxAppareils) || -1,
    retentionDonneeJours: parseInt(form.retentionDonneeJours) || -1,
    maxAlertesParJour: parseInt(form.maxAlertesParJour) || -1,
    limiteTauxApiParMinute: parseInt(form.limiteTauxApiParMinute) || -1,
  };
  if (form.typePlan === TypePlan.PLATEFORME) {
    limites.maxUtilisateurs = parseInt(form.maxUtilisateurs) || -1;
  }
  return {
    nom: form.nom.trim(),
    description: form.description.trim(),
    prix: parseFloat(form.prix) || 0,
    devise: form.devise,
    periodeFacturation: form.periodeFacturation,
    typePlan: form.typePlan,
    estActif: form.estActif,
    estRecommande: form.estRecommande || undefined,
    fonctionnalites: form.fonctionnalites,
    limites,
  };
}

// ---------------------------------------------------------------------------
// Composant
// ---------------------------------------------------------------------------

interface PlanAbonnementFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: PlanAbonnement;
  onSubmit: (payload: Omit<PlanAbonnement, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  isLoading?: boolean;
}

export function PlanAbonnementForm({
  open,
  onOpenChange,
  plan,
  onSubmit,
  isLoading = false,
}: PlanAbonnementFormProps) {
  const f = useAppContent().platform.subscriptionPlans.form;
  const isEdit = !!plan;
  const [form, setForm] = useState<FormData>(() => toFormData(plan));
  const [errors, setErrors] = useState<FormErrors>({});
  const priceSuffix = suffixePrixMensuel(form.devise, f.priceSuffixByCurrency);
  const priceStep = form.devise === DeviseAbonnement.FCFA ? "1" : "0.01";

  useEffect(() => {
    if (open) {
      setForm(toFormData(plan));
      setErrors({});
    }
  }, [open, plan]);

  function valider(data: FormData): FormErrors {
    const e: FormErrors = {};
    if (!data.nom.trim()) e.nom = f.errors.name;
    if (!data.description.trim()) e.description = f.errors.description;
    const prix = parseFloat(data.prix);
    if (isNaN(prix) || prix < 0) e.prix = f.errors.price;
    return e;
  }

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function ajouterFonctionnalite() {
    const val = form.nouvelleFonctionnalite.trim();
    if (!val || form.fonctionnalites.includes(val)) return;
    set("fonctionnalites", [...form.fonctionnalites, val]);
    set("nouvelleFonctionnalite", "");
  }

  function supprimerFonctionnalite(index: number) {
    set("fonctionnalites", form.fonctionnalites.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = valider(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    try {
      await onSubmit(toPayload(form));
    } catch {
      setErrors({ global: f.errors.global });
    }
  }

  function LimiteField({
    id,
    label,
    field,
  }: {
    id: string;
    label: string;
    field: keyof FormData;
  }) {
    const val = form[field] as string;
    const isIllimite = val === ILLIMITE;
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor={id} className="text-xs">
            {label}
          </Label>
          <div className="flex items-center gap-1.5">
            <Switch
              id={`${id}-illimite`}
              checked={isIllimite}
              onCheckedChange={(checked) =>
                set(field as keyof FormData, (checked ? ILLIMITE : "10") as FormData[keyof FormData])
              }
              disabled={isLoading}
            />
            <Label
              htmlFor={`${id}-illimite`}
              className="text-[11px] text-muted-foreground font-normal"
            >
              {f.unlimitedToggle}
            </Label>
          </div>
        </div>
        <Input
          id={id}
          type="number"
          min="-1"
          value={isIllimite ? "" : val}
          placeholder={isIllimite ? f.unlimitedPlaceholder : f.limitExample}
          onChange={(e) => set(field as keyof FormData, e.target.value as FormData[keyof FormData])}
          disabled={isLoading || isIllimite}
          className="h-8 text-sm"
        />
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? f.editTitle : f.createTitle}</DialogTitle>
          <DialogDescription>{isEdit ? f.editDesc : f.createDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 py-2">
          {errors.global && (
            <p className="text-sm text-destructive rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2">
              {errors.global}
            </p>
          )}

          <section className="space-y-3">
            <p className="text-sm font-semibold">{f.sectionGeneral}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="plan-nom">
                  {f.name} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="plan-nom"
                  placeholder={f.namePlaceholder}
                  value={form.nom}
                  onChange={(e) => set("nom", e.target.value)}
                  aria-invalid={!!errors.nom}
                  disabled={isLoading}
                  maxLength={60}
                />
                {errors.nom && <p className="text-xs text-destructive">{errors.nom}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="plan-type">{f.type}</Label>
                <select
                  id="plan-type"
                  value={form.typePlan}
                  onChange={(e) => set("typePlan", e.target.value as TypePlan)}
                  disabled={isLoading || isEdit}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
                >
                  <option value={TypePlan.PARTICULIER}>{f.types.particulier}</option>
                  <option value={TypePlan.PLATEFORME}>{f.types.plateforme}</option>
                </select>
                {isEdit && (
                  <p className="text-[11px] text-muted-foreground">{f.typeLocked}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="plan-desc">
                {f.description} <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="plan-desc"
                rows={2}
                placeholder={f.descriptionPlaceholder}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                disabled={isLoading}
                maxLength={300}
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
              />
              {errors.description && (
                <p className="text-xs text-destructive">{errors.description}</p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="plan-prix">
                  {f.price} <span className="text-destructive">*</span>
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="plan-prix"
                    type="number"
                    min="0"
                    step={priceStep}
                    placeholder={form.devise === DeviseAbonnement.FCFA ? "0" : "0.00"}
                    value={form.prix}
                    onChange={(e) => set("prix", e.target.value)}
                    aria-invalid={!!errors.prix}
                    disabled={isLoading}
                    className="h-8"
                  />
                  <span className="text-sm text-muted-foreground shrink-0">{priceSuffix}</span>
                </div>
                {errors.prix && <p className="text-xs text-destructive">{errors.prix}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="plan-devise">{f.currency}</Label>
                <select
                  id="plan-devise"
                  value={form.devise}
                  onChange={(e) =>
                    set("devise", e.target.value as DeviseAbonnement)
                  }
                  disabled={isLoading}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
                >
                  {DEVISES_PLAN_DISPONIBLES.map((code) => (
                    <option key={code} value={code}>
                      {f.currencies[code]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="plan-periode">{f.period}</Label>
                <select
                  id="plan-periode"
                  value={form.periodeFacturation}
                  onChange={(e) =>
                    set("periodeFacturation", e.target.value as PeriodeFacturation)
                  }
                  disabled={isLoading}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
                >
                  <option value={PeriodeFacturation.MENSUEL}>{f.periodMonthly}</option>
                  <option value={PeriodeFacturation.ANNUEL}>{f.periodAnnual}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">{f.options}</Label>
                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="plan-actif"
                      checked={form.estActif}
                      onCheckedChange={(v) => set("estActif", v)}
                      disabled={isLoading}
                    />
                    <Label htmlFor="plan-actif" className="text-xs font-normal">
                      {f.active}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="plan-recommande"
                      checked={form.estRecommande}
                      onCheckedChange={(v) => set("estRecommande", v)}
                      disabled={isLoading}
                    />
                    <Label htmlFor="plan-recommande" className="text-xs font-normal">
                      {f.recommended}
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <p className="text-sm font-semibold">{f.limitsTitle}</p>
            <p className="text-xs text-muted-foreground">{f.limitsHint}</p>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <LimiteField id="lim-objets" label={f.limits.objects} field="maxObjets" />
              <LimiteField
                id="lim-params"
                label={f.limits.parameters}
                field="maxParametresParObjet"
              />
              <LimiteField id="lim-appareils" label={f.limits.devices} field="maxAppareils" />
              <LimiteField
                id="lim-retention"
                label={f.limits.retention}
                field="retentionDonneeJours"
              />
              <LimiteField id="lim-alertes" label={f.limits.alerts} field="maxAlertesParJour" />
              <LimiteField id="lim-api" label={f.limits.api} field="limiteTauxApiParMinute" />
              {form.typePlan === TypePlan.PLATEFORME && (
                <LimiteField id="lim-users" label={f.limits.users} field="maxUtilisateurs" />
              )}
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <p className="text-sm font-semibold">{f.features}</p>
            <p className="text-xs text-muted-foreground">{f.featuresHint}</p>

            <div className="flex gap-2">
              <Input
                placeholder={f.featurePlaceholder}
                value={form.nouvelleFonctionnalite}
                onChange={(e) => set("nouvelleFonctionnalite", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    ajouterFonctionnalite();
                  }
                }}
                disabled={isLoading}
                className="h-8 text-sm"
                maxLength={100}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={ajouterFonctionnalite}
                disabled={isLoading || !form.nouvelleFonctionnalite.trim()}
                className="shrink-0 gap-1"
              >
                <Plus className="size-3.5" />
                {f.addFeature}
              </Button>
            </div>

            {form.fonctionnalites.length > 0 ? (
              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                {form.fonctionnalites.map((feat, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm"
                  >
                    <span className="flex-1 min-w-0 truncate">{feat}</span>
                    <button
                      type="button"
                      onClick={() => supprimerFonctionnalite(i)}
                      disabled={isLoading}
                      className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                      aria-label={f.removeFeatureAria(feat)}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground italic">{f.noFeatures}</p>
            )}
          </section>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              <X className="size-4 mr-1.5" />
              {f.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-4 mr-1.5 animate-spin" />
                  {f.saving}
                </>
              ) : isEdit ? (
                f.update
              ) : (
                f.create
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default PlanAbonnementForm;
