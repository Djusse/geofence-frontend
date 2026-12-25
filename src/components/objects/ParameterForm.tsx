"use client";

/**
 * ParameterForm — modal for adding a parameter on a monitored object.
 * Phase 2: seuil simple, chaîne (min 1 valeur), géospatial avec carte.
 */

import { useState, useEffect, useMemo } from "react";
import {
  X,
  Loader2,
  Hash,
  MapPin,
  Type,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  TrendingUp,
  Clock,
  Activity,
} from "lucide-react";
import { ParameterWizardProgress } from "./ParameterWizardProgress";
import {
  GeospatialParameterEditor,
  type GeospatialFormState,
} from "./GeospatialParameterEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DeviceKind, TypeParametre, TypeRegleAlerte } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import type {
  Parametre,
  ParametreNumerique,
  ParametreChaine,
  ParametreGeospatialComplet,
  RegleAlerteNumerique,
} from "@/types/objects";
import {
  ActionRegleZone,
  TypeRegleZone,
} from "@/types/geospatial";
import type {
  ZoneCercleAvecRegles,
  ZonePolygoneAvecRegles,
  TrajetPredefiniAvecRegles,
} from "@/types/geospatial";
import { validerFormatValeurChaine, validerPlagesHoraires } from "@/lib/validators";
import { inferCatalogSensorId } from "@/lib/mobile-qr-config";
import {
  MOBILE_APP_SENSORS,
  deduceParameterType,
  deviceAllowsCustomSimulatedSensors,
  getDeviceSensor,
} from "@/lib/device-profiles";
import type { DeviceSensorDefinition } from "@/types/devices";
import type { AppContent } from "@/i18n/app/types";

type ParameterContent = AppContent["objects"]["parameters"];
type ParameterErrors = ParameterContent["errors"];

type Etape = 1 | 2;

type RegleNumeriqueType = "SEUIL_SIMPLE" | "SEUIL_DYNAMIQUE" | "TENDANCE";

interface SeuilSimpleForm {
  minActif: boolean;
  minValeur: string;
  maxActif: boolean;
  maxValeur: string;
}

type TypeTendance = "BAISSE" | "HAUSSE" | "VARIATION";

interface TendanceForm {
  typeTendance: TypeTendance | null;
  pourcentage: string;
  dureeMinutes: string;
}

interface NumericalForm {
  nom: string;
  unite: string;
  regleType: RegleNumeriqueType;
  seuilSimple: SeuilSimpleForm;
  seuilDynamique: SeuilDynamiqueForm;
  tendance: TendanceForm;
}

interface StringValueRow {
  valeur: string;
  declencheAlerte: boolean;
}

interface StringForm {
  nom: string;
  valeurs: StringValueRow[];
  nouvelleValeur: string;
}

interface GeospatialForm extends GeospatialFormState {
  nom: string;
}

interface ErreurFormulaire {
  [key: string]: string | undefined;
}

interface ParameterDraft {
  version: 1;
  savedAt: string;  // ISO timestamp
  selectedType: TypeParametre | null;
  etape: Etape;
  numForm: NumericalForm;
  geoForm: GeospatialForm;
  strForm: StringForm;
}

const DRAFT_KEY = (objectId: string) => `param_draft_${objectId}`;

interface PlageHoraireForm {
  id: string;
  heureDebut: string;   // "HH:mm"
  heureFin: string;     // "HH:mm"
  minActif: boolean;
  minValeur: string;
  maxActif: boolean;
  maxValeur: string;
}

interface SeuilDynamiqueForm {
  plages: PlageHoraireForm[];
  plageEnEdition: PlageHoraireForm | null;
  modeEdition: "ajout" | "modification";
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

const DEFAULT_SEUIL: SeuilSimpleForm = {
  minActif: false,
  minValeur: "",
  maxActif: false,
  maxValeur: "",
};

const DEFAULT_GEO: GeospatialFormState = {
  zoneActive: false,
  zoneType: "cercle",
  rayonMetres: 5000,
  polygonePoints: [],
  zoneRestriction: "sortie",
  trajetActive: false,
  trajetPoints: [],
  toleranceMetres: 100,
  trajetNom: "",
};

function validateParamName(nom: string, er: ParameterErrors): string | undefined {
  const n = nom.trim();
  if (!n) return er.nameRequired;
  if (n.length < 2) return er.nameMin;
  if (n.length > 100) return er.nameMax;
  return undefined;
}

function buildSeuilPreview(
  nom: string,
  unite: string,
  seuil: SeuilSimpleForm,
  num: ParameterContent["numerical"],
  defaultValue: string
): string {
  const u = unite.trim() || "";
  const name = nom.trim() || defaultValue;
  const parts: string[] = [];
  if (seuil.minActif && seuil.minValeur !== "") {
    parts.push(num.previewBelow(name, seuil.minValeur, u));
  }
  if (seuil.maxActif && seuil.maxValeur !== "") {
    parts.push(num.previewAbove(name, seuil.maxValeur, u));
  }
  if (parts.length === 0) return "";
  return num.previewAlertIf(parts.join(num.previewOr));
}

function buildZoneRegles(restriction: GeospatialFormState["zoneRestriction"]) {
  return [
    {
      type:
        restriction === "sortie" ? TypeRegleZone.SORTIE : TypeRegleZone.ENTREE,
      action: ActionRegleZone.ALERTE,
      severite: "avertissement" as const,
    },
  ];
}

function buildGeospatialConfiguration(
  form: GeospatialForm,
  defaults: ParameterContent["defaults"]
) {
  const now = new Date().toISOString();
  const zonesCercle: ZoneCercleAvecRegles[] = [];
  const zonesPolygone: ZonePolygoneAvecRegles[] = [];
  let trajetPredefini: TrajetPredefiniAvecRegles | undefined;

  if (form.zoneActive && form.zoneType === "cercle" && form.centre) {
    zonesCercle.push({
      id: uid(),
      nom: defaults.mainZone,
      centre: {
        type: "Point",
        coordinates: [form.centre.lng, form.centre.lat],
      },
      rayonMetres: form.rayonMetres,
      regles: buildZoneRegles(form.zoneRestriction),
      estActive: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (
    form.zoneActive &&
    form.zoneType === "polygone" &&
    form.polygonePoints.length >= 3
  ) {
    const ring = form.polygonePoints.map((p) => [p.lng, p.lat] as [number, number]);
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([...first]);
    }
    zonesPolygone.push({
      id: uid(),
      nom: defaults.mainZone,
      polygone: { type: "Polygon", coordinates: [ring] },
      regles: buildZoneRegles(form.zoneRestriction),
      estActive: true,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (form.trajetActive && form.trajetPoints.length >= 2) {
    trajetPredefini = {
      id: uid(),
      nom: form.trajetNom.trim() || defaults.mainRoute,
      ligne: {
        type: "LineString",
        coordinates: form.trajetPoints.map((p) => [p.lng, p.lat]),
      },
      pointsPassage: form.trajetPoints.map((p, i) => ({
        position: [p.lng, p.lat],
        ordre: i + 1,
      })),
      toleranceMetres: form.toleranceMetres,
      regles: buildZoneRegles("sortie"),
      estActive: true,
      createdAt: now,
      updatedAt: now,
    };
  }

  return { zonesCercle, zonesPolygone, trajetPredefini };
}

// ---------------------------------------------------------------------------
// Sub-forms
// ---------------------------------------------------------------------------

function FormNumerique({
  form,
  setForm,
  errors,
  disabled,
}: {
  form: NumericalForm;
  setForm: React.Dispatch<React.SetStateAction<NumericalForm>>;
  errors: ErreurFormulaire;
  disabled: boolean;
}) {
  const p = useAppContent().objects.parameters;
  const preview = useMemo(
    () =>
      buildSeuilPreview(
        form.nom,
        form.unite,
        form.seuilSimple,
        p.numerical,
        p.defaults.value
      ),
    [form.nom, form.unite, form.seuilSimple, p.numerical, p.defaults.value]
  );

  const REGLE_CARDS: {
    type: RegleNumeriqueType;
    icon: React.ElementType;
    titre: string;
    description: string;
  }[] = [
    {
      type: "SEUIL_SIMPLE",
      icon: Activity,
      titre: p.rules.simple.title,
      description: p.rules.simple.description,
    },
    {
      type: "SEUIL_DYNAMIQUE",
      icon: Clock,
      titre: p.rules.dynamic.title,
      description: p.rules.dynamic.description,
    },
    {
      type: "TENDANCE",
      icon: TrendingUp,
      titre: p.rules.trend.title,
      description: p.rules.trend.description,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="p-nom">
          {p.labels.name} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="p-nom"
          placeholder={p.placeholders.nameNumeric}
          value={form.nom}
          onChange={(e) => setForm((prev) => ({ ...prev, nom: e.target.value }))}
          aria-invalid={!!errors.nom}
          disabled={disabled}
          maxLength={100}
        />
        {errors.nom && <p className="text-xs text-destructive">{errors.nom}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="p-unite">
          {p.labels.unit} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="p-unite"
          placeholder={p.placeholders.unit}
          value={form.unite}
          onChange={(e) => setForm((prev) => ({ ...prev, unite: e.target.value }))}
          disabled={disabled}
          maxLength={20}
        />
        {errors.unite && <p className="text-xs text-destructive">{errors.unite}</p>}
      </div>

      <div className="space-y-2">
        <Label>{p.labels.ruleType}</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {REGLE_CARDS.map(({ type, icon: Icon, titre, description }) => (
            <button
              key={type}
              type="button"
              disabled={disabled}
              onClick={() =>
                setForm((prev) => ({ ...prev, regleType: type }))
              }
              className={[
                "relative flex flex-col items-start gap-1 rounded-lg border-2 p-3 text-left text-xs transition-colors",
                form.regleType === type
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
              ].join(" ")}
            >
              <Icon className="size-4 text-primary" aria-hidden />
              <span className="font-medium">{titre}</span>
              <span className="text-muted-foreground">{description}</span>
            </button>
          ))}
        </div>
      </div>

      {form.regleType === "SEUIL_SIMPLE" && (
        <div className="rounded-xl border p-4 space-y-4 bg-muted/20">
          <p className="text-sm font-medium">{p.numerical.simpleTitle}</p>

          <div className="space-y-2">
            <Label htmlFor="seuil-min">{p.numerical.minThreshold}</Label>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                id="seuil-min"
                type="number"
                step="any"
                placeholder={p.placeholders.threshold}
                value={form.seuilSimple.minValeur}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    seuilSimple: { ...prev.seuilSimple, minValeur: e.target.value },
                  }))
                }
                disabled={disabled || !form.seuilSimple.minActif}
                className="h-8 w-28"
              />
              <div className="flex items-center gap-2">
                <Switch
                  id="toggle-min"
                  checked={form.seuilSimple.minActif}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      seuilSimple: {
                        ...prev.seuilSimple,
                        minActif: checked === true,
                      },
                    }))
                  }
                  disabled={disabled}
                />
                <Label htmlFor="toggle-min" className="text-xs font-normal">
                  {p.numerical.alertBelow}
                </Label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="seuil-max">{p.numerical.maxThreshold}</Label>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                id="seuil-max"
                type="number"
                step="any"
                placeholder={p.placeholders.thresholdHigh}
                value={form.seuilSimple.maxValeur}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    seuilSimple: { ...prev.seuilSimple, maxValeur: e.target.value },
                  }))
                }
                disabled={disabled || !form.seuilSimple.maxActif}
                className="h-8 w-28"
              />
              <div className="flex items-center gap-2">
                <Switch
                  id="toggle-max"
                  checked={form.seuilSimple.maxActif}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      seuilSimple: {
                        ...prev.seuilSimple,
                        maxActif: checked === true,
                      },
                    }))
                  }
                  disabled={disabled}
                />
                <Label htmlFor="toggle-max" className="text-xs font-normal">
                  {p.numerical.alertAbove}
                </Label>
              </div>
            </div>
          </div>

          {errors.seuils && (
            <p className="text-xs text-destructive">{errors.seuils}</p>
          )}

          {preview && (
            <p className="text-xs rounded-lg bg-background border px-3 py-2 text-muted-foreground">
              <span className="font-medium text-foreground">
                {p.numerical.previewPrefix}{" "}
              </span>
              {preview}
            </p>
          )}
        </div>
      )}

      {form.regleType === "SEUIL_DYNAMIQUE" && (
        <FormSeuilDynamique
          form={form.seuilDynamique}
          setForm={(updater) =>
            setForm((prev) => ({
              ...prev,
              seuilDynamique:
                typeof updater === "function"
                  ? updater(prev.seuilDynamique)
                  : updater,
            }))
          }
          errors={errors}
          disabled={disabled}
          unite={form.unite}
        />
      )}

      {form.regleType === "TENDANCE" && (
        <FormTendance
          form={form.tendance}
          setForm={(updater) =>
            setForm((prev) => ({
              ...prev,
              tendance:
                typeof updater === "function"
                  ? updater(prev.tendance)
                  : updater,
            }))
          }
          errors={errors}
          disabled={disabled}
          unite={form.unite}
        />
      )}
    </div>
  );
}

function FormChaine({
  form,
  setForm,
  errors,
  disabled,
}: {
  form: StringForm;
  setForm: React.Dispatch<React.SetStateAction<StringForm>>;
  errors: ErreurFormulaire;
  disabled: boolean;
}) {
  const p = useAppContent().objects.parameters;
  const sp = p.stringParam;
  const pe = p.errors;
  const valeursNormales = form.valeurs.filter((v) => !v.declencheAlerte);
  const valeursAlerte = form.valeurs.filter((v) => v.declencheAlerte);

  function addValue() {
    const val = form.nouvelleValeur.trim();
    const formatErr = validerFormatValeurChaine(val);
    if (formatErr) return;
    if (
      form.valeurs.some((v) => v.valeur.toLowerCase() === val.toLowerCase())
    ) {
      return;
    }
    setForm((prev) => ({
      ...prev,
      valeurs: [...prev.valeurs, { valeur: val, declencheAlerte: false }],
      nouvelleValeur: "",
    }));
  }

  const formatErr = form.nouvelleValeur.trim()
    ? validerFormatValeurChaine(form.nouvelleValeur.trim())
    : null;
  const isDuplicate = form.valeurs.some(
    (v) => v.valeur.toLowerCase() === form.nouvelleValeur.trim().toLowerCase()
  );

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pc-nom">
          {p.labels.name} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="pc-nom"
          placeholder={p.placeholders.nameString}
          value={form.nom}
          onChange={(e) => setForm((prev) => ({ ...prev, nom: e.target.value }))}
          aria-invalid={!!errors.nom}
          disabled={disabled}
          maxLength={100}
        />
        {errors.nom && <p className="text-xs text-destructive">{errors.nom}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="pc-valeur">{p.labels.addValue}</Label>
        <div className="flex gap-2">
          <Input
            id="pc-valeur"
            placeholder={p.placeholders.stringValue}
            value={form.nouvelleValeur}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, nouvelleValeur: e.target.value }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addValue();
              }
            }}
            disabled={disabled}
            maxLength={100}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addValue}
            disabled={
              disabled ||
              !form.nouvelleValeur.trim() ||
              !!formatErr ||
              isDuplicate
            }
            className="shrink-0 gap-1"
          >
            <Plus className="size-3.5" />
            {sp.add}
          </Button>
        </div>
        {formatErr && form.nouvelleValeur.trim() && (
          <p className="text-xs text-destructive">{pe.valueFormat}</p>
        )}
        {isDuplicate && form.nouvelleValeur.trim() && (
          <p className="text-xs text-destructive">{sp.duplicate}</p>
        )}
      </div>

      {form.valeurs.length > 0 ? (
        <div className="rounded-xl border overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] gap-2 px-3 py-2 bg-muted/40 text-xs font-medium text-muted-foreground">
            <span>{p.labels.value}</span>
            <span>{p.labels.triggersAlert}</span>
            <span />
          </div>
          <div className="max-h-44 overflow-y-auto divide-y">
            {form.valeurs.map((row) => (
              <div
                key={row.valeur}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-2 px-3 py-2 text-sm"
              >
                <span className="font-mono text-xs">{row.valeur}</span>
                <Switch
                  checked={row.declencheAlerte}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({
                      ...prev,
                      valeurs: prev.valeurs.map((v) =>
                        v.valeur === row.valeur
                          ? { ...v, declencheAlerte: checked === true }
                          : v
                      ),
                    }))
                  }
                  disabled={disabled}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      valeurs: prev.valeurs.filter((v) => v.valeur !== row.valeur),
                    }))
                  }
                  disabled={disabled}
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground italic">{sp.emptyHint}</p>
      )}

      {errors.valeurs && (
        <p className="text-xs text-destructive">{errors.valeurs}</p>
      )}

      {form.valeurs.length > 0 && (
        <div className="rounded-lg border bg-muted/20 px-3 py-2 text-xs space-y-1">
          <p className="font-medium">{p.labels.preview}</p>
          {valeursNormales.length > 0 && (
            <p>
              {sp.previewNormal(valeursNormales.map((v) => v.valeur).join(", "))}
            </p>
          )}
          {valeursAlerte.length > 0 && (
            <p className="text-destructive">
              {sp.previewAlert(valeursAlerte.map((v) => v.valeur).join(", "))}
            </p>
          )}
          {valeursAlerte.length === 0 && (
            <p className="text-muted-foreground">{sp.previewPassive}</p>
          )}
        </div>
      )}
    </div>
  );
}

function FormGeospatial({
  form,
  setForm,
  errors,
  disabled,
}: {
  form: GeospatialForm;
  setForm: React.Dispatch<React.SetStateAction<GeospatialForm>>;
  errors: ErreurFormulaire;
  disabled: boolean;
}) {
  const p = useAppContent().objects.parameters;
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pg-nom">
          {p.labels.name} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="pg-nom"
          placeholder={p.placeholders.nameGeospatial}
          value={form.nom}
          onChange={(e) => setForm((prev) => ({ ...prev, nom: e.target.value }))}
          aria-invalid={!!errors.nom}
          disabled={disabled}
          maxLength={100}
        />
        {errors.nom && <p className="text-xs text-destructive">{errors.nom}</p>}
      </div>

      <GeospatialParameterEditor
        form={form}
        setForm={setForm}
        errors={errors}
        disabled={disabled}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// FormSeuilDynamique
// ---------------------------------------------------------------------------

/** Palette de 8 couleurs cycliques pour distinguer les plages sur la frise */
const PLAGE_COLORS = [
  "bg-blue-500",
  "bg-[#f35704]",
  "bg-amber-500",
  "bg-rose-500",
  "bg-violet-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-pink-500",
];

/** Convertit "HH:mm" en minutes depuis minuit, ou null si invalide */
function heureVersMinutes(heure: string): number | null {
  const m = heure.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function formatSeuilsTooltip(
  plage: PlageHoraireForm,
  unite: string,
  dyn: ParameterContent["dynamic"]
): string {
  const u = unite.trim() ? ` ${unite.trim()}` : "";
  const parts: string[] = [];
  if (plage.minActif && plage.minValeur !== "") {
    parts.push(dyn.tooltipMin(plage.minValeur, u));
  }
  if (plage.maxActif && plage.maxValeur !== "") {
    parts.push(dyn.tooltipMax(plage.maxValeur, u));
  }
  return parts.length > 0 ? parts.join(" | ") : dyn.noThreshold;
}

function formatSeuilsSummary(
  plage: PlageHoraireForm,
  unite: string,
  dyn: ParameterContent["dynamic"]
): string {
  const u = unite.trim() ? ` ${unite.trim()}` : "";
  const parts: string[] = [];
  if (plage.minActif && plage.minValeur !== "") {
    parts.push(dyn.summaryMin(plage.minValeur, u));
  }
  if (plage.maxActif && plage.maxValeur !== "") {
    parts.push(dyn.summaryMax(plage.maxValeur, u));
  }
  return parts.length > 0 ? parts.join(", ") : "—";
}

const EMPTY_PLAGE = (): PlageHoraireForm => ({
  id: uid(),
  heureDebut: "",
  heureFin: "",
  minActif: false,
  minValeur: "",
  maxActif: false,
  maxValeur: "",
});

function FormSeuilDynamique({
  form,
  setForm,
  errors,
  disabled,
  unite,
}: {
  form: SeuilDynamiqueForm;
  setForm: React.Dispatch<React.SetStateAction<SeuilDynamiqueForm>>;
  errors: ErreurFormulaire;
  disabled: boolean;
  unite: string;
}) {
  const p = useAppContent().objects.parameters;
  const dyn = p.dynamic;
  const num = p.numerical;
  const pe = p.errors;
  const { t } = useI18n();
  const [editionErrors, setEditionErrors] = useState<ErreurFormulaire>({});

  function validerEdition(plage: PlageHoraireForm): boolean {
    const e: ErreurFormulaire = {};

    const pattern = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!plage.heureDebut || !pattern.test(plage.heureDebut)) {
      e.heureDebut = pe.timeFormatStart;
    }
    if (!plage.heureFin || !pattern.test(plage.heureFin)) {
      e.heureFin = pe.timeFormatEnd;
    }
    if (!e.heureDebut && !e.heureFin) {
      const debut = heureVersMinutes(plage.heureDebut)!;
      const fin = heureVersMinutes(plage.heureFin)!;
      if (debut === fin) {
        e.heureFin = pe.endSameAsStart;
      }
    }
    if (!plage.minActif && !plage.maxActif) {
      e.seuils = pe.thresholdRequired;
    }
    if (plage.minActif && plage.minValeur !== "" && isNaN(parseFloat(plage.minValeur))) {
      e.minValeur = pe.minThresholdInvalid;
    }
    if (plage.maxActif && plage.maxValeur !== "" && isNaN(parseFloat(plage.maxValeur))) {
      e.maxValeur = pe.maxThresholdInvalid;
    }
    if (
      plage.minActif && plage.maxActif &&
      plage.minValeur !== "" && plage.maxValeur !== ""
    ) {
      const min = parseFloat(plage.minValeur);
      const max = parseFloat(plage.maxValeur);
      if (!isNaN(min) && !isNaN(max) && min >= max) {
        e.seuils = pe.minLessThanMax;
      }
    }

    setEditionErrors(e);
    return Object.keys(e).length === 0;
  }

  function ouvrirAjout() {
    setEditionErrors({});
    setForm((prev) => ({
      ...prev,
      plageEnEdition: EMPTY_PLAGE(),
      modeEdition: "ajout",
    }));
  }

  function ouvrirModification(plage: PlageHoraireForm) {
    setEditionErrors({});
    setForm((prev) => ({
      ...prev,
      plageEnEdition: { ...plage },
      modeEdition: "modification",
    }));
  }

  function annulerEdition() {
    setEditionErrors({});
    setForm((prev) => ({ ...prev, plageEnEdition: null }));
  }

  function enregistrerPlage() {
    if (!form.plageEnEdition) return;
    if (!validerEdition(form.plageEnEdition)) return;

    const plage = form.plageEnEdition;

    // Vérifier le chevauchement avec les autres plages (en excluant la plage en cours de modification)
    const autresPlages = form.modeEdition === "modification"
      ? form.plages.filter((p) => p.id !== plage.id)
      : form.plages;

    const toutesPlages = [...autresPlages, plage];
    const erreurChevauchement = validerPlagesHoraires(toutesPlages);
    if (erreurChevauchement) {
      setEditionErrors({ chevauchement: pe.rangeOverlap });
      return;
    }

    if (form.modeEdition === "ajout") {
      setForm((prev) => ({
        ...prev,
        plages: [...prev.plages, plage],
        plageEnEdition: null,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        plages: prev.plages.map((p) => (p.id === plage.id ? plage : p)),
        plageEnEdition: null,
      }));
    }
    setEditionErrors({});
  }

  function supprimerPlage(id: string) {
    setForm((prev) => ({
      ...prev,
      plages: prev.plages.filter((p) => p.id !== id),
    }));
  }

  function mettreAJourEdition(champ: keyof PlageHoraireForm, valeur: string | boolean) {
    setForm((prev) => ({
      ...prev,
      plageEnEdition: prev.plageEnEdition
        ? { ...prev.plageEnEdition, [champ]: valeur }
        : null,
    }));
  }

  // -------------------------------------------------------------------------
  // Frise horaire 24h
  // -------------------------------------------------------------------------
  const friseSegments: Array<{
    left: string;
    width: string;
    color: string;
    tooltip: string;
    plageId: string;
    plageIndex: number;
  }> = [];

  form.plages.forEach((plage, idx) => {
    const debut = heureVersMinutes(plage.heureDebut);
    const fin = heureVersMinutes(plage.heureFin);
    if (debut === null || fin === null) return;

    const color = PLAGE_COLORS[idx % PLAGE_COLORS.length];
    const tooltip = `${plage.heureDebut} → ${plage.heureFin}\n${formatSeuilsTooltip(plage, unite, dyn)}`;

    if (debut < fin) {
      // Plage normale
      const left = (debut / 1440) * 100;
      const width = ((fin - debut) / 1440) * 100;
      friseSegments.push({
        left: `${left.toFixed(4)}%`,
        width: `${width.toFixed(4)}%`,
        color,
        tooltip,
        plageId: plage.id,
        plageIndex: idx,
      });
    } else {
      // Plage chevauchant minuit : deux segments
      const width1 = ((1440 - debut) / 1440) * 100;
      friseSegments.push({
        left: `${((debut / 1440) * 100).toFixed(4)}%`,
        width: `${width1.toFixed(4)}%`,
        color,
        tooltip,
        plageId: plage.id,
        plageIndex: idx,
      });
      const width2 = (fin / 1440) * 100;
      friseSegments.push({
        left: "0%",
        width: `${width2.toFixed(4)}%`,
        color,
        tooltip,
        plageId: plage.id,
        plageIndex: idx,
      });
    }
  });

  return (
    <div className="space-y-4">
      {/* Frise horaire 24h */}
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">{dyn.timeline24h}</Label>
        <div className="relative h-8 rounded-md bg-muted overflow-hidden border">
          {friseSegments.map((seg, i) => (
            <button
              key={`${seg.plageId}-${i}`}
              type="button"
              title={seg.tooltip}
              disabled={disabled}
              onClick={() => {
                const plage = form.plages[seg.plageIndex];
                if (plage) ouvrirModification(plage);
              }}
              className={[
                "absolute top-0 h-full opacity-80 hover:opacity-100 transition-opacity cursor-pointer",
                seg.color,
              ].join(" ")}
              style={{ left: seg.left, width: seg.width }}
              aria-label={dyn.rangeAria(seg.plageIndex + 1, seg.tooltip)}
            />
          ))}
          {/* Marqueurs d'heures */}
          {[0, 6, 12, 18, 24].map((h) => (
            <span
              key={h}
              className="absolute top-0 h-full flex items-end pb-0.5 text-[9px] text-muted-foreground/70 pointer-events-none select-none"
              style={{ left: `${(h / 24) * 100}%`, transform: h === 24 ? "translateX(-100%)" : h > 0 ? "translateX(-50%)" : undefined }}
            >
              {dyn.hourMarker(h)}
            </span>
          ))}
        </div>
      </div>

      {/* Erreur globale sur les plages */}
      {errors.plages && (
        <p className="text-xs text-destructive">{errors.plages}</p>
      )}

      {/* Liste des plages configurées */}
      {form.plages.length > 0 && (
        <div className="rounded-xl border overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto] gap-2 px-3 py-2 bg-muted/40 text-xs font-medium text-muted-foreground">
            <span>{dyn.rangeNumber}</span>
            <span>{dyn.timeRange}</span>
            <span>{dyn.thresholds}</span>
            <span />
          </div>
          <div className="divide-y max-h-48 overflow-y-auto">
            {form.plages.map((plage, idx) => (
              <div
                key={plage.id}
                className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-2 px-3 py-2 text-sm"
              >
                <span
                  className={`inline-block size-2.5 rounded-full ${PLAGE_COLORS[idx % PLAGE_COLORS.length]}`}
                  aria-hidden
                />
                <span className="font-mono text-xs">
                  {plage.heureDebut} → {plage.heureFin}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatSeuilsSummary(plage, unite, dyn)}
                </span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    disabled={disabled}
                    onClick={() => ouvrirModification(plage)}
                  >
                    {dyn.modify}
                  </Button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => supprimerPlage(plage.id)}
                    className="text-muted-foreground hover:text-destructive p-1 transition-colors"
                    aria-label={dyn.deleteRangeAria(idx + 1)}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {form.plages.length === 0 && !form.plageEnEdition && (
        <p className="text-xs text-muted-foreground italic">{dyn.noRanges}</p>
      )}

      {form.plageEnEdition && (
        <div className="rounded-xl border p-4 space-y-4 bg-muted/20">
          <p className="text-sm font-medium">
            {form.modeEdition === "ajout" ? dyn.newRange : dyn.editRange}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="plage-debut" className="text-xs">
                {dyn.startTime} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="plage-debut"
                type="time"
                value={form.plageEnEdition.heureDebut}
                onChange={(e) => mettreAJourEdition("heureDebut", e.target.value)}
                disabled={disabled}
                className="h-8 text-sm"
                aria-invalid={!!editionErrors.heureDebut}
              />
              {editionErrors.heureDebut && (
                <p className="text-xs text-destructive">{editionErrors.heureDebut}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="plage-fin" className="text-xs">
                {dyn.endTime} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="plage-fin"
                type="time"
                value={form.plageEnEdition.heureFin}
                onChange={(e) => mettreAJourEdition("heureFin", e.target.value)}
                disabled={disabled}
                className="h-8 text-sm"
                aria-invalid={!!editionErrors.heureFin}
              />
              {editionErrors.heureFin && (
                <p className="text-xs text-destructive">{editionErrors.heureFin}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">{num.minThreshold}</Label>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                id="plage-min"
                type="number"
                step="any"
                placeholder={p.placeholders.threshold}
                value={form.plageEnEdition.minValeur}
                onChange={(e) => mettreAJourEdition("minValeur", e.target.value)}
                disabled={disabled || !form.plageEnEdition.minActif}
                className="h-8 w-28"
                aria-invalid={!!editionErrors.minValeur}
              />
              <div className="flex items-center gap-2">
                <Switch
                  id="plage-toggle-min"
                  checked={form.plageEnEdition.minActif}
                  onCheckedChange={(checked) =>
                    mettreAJourEdition("minActif", checked === true)
                  }
                  disabled={disabled}
                />
                <Label htmlFor="plage-toggle-min" className="text-xs font-normal">
                  {num.alertBelow}
                </Label>
              </div>
            </div>
            {editionErrors.minValeur && (
              <p className="text-xs text-destructive">{editionErrors.minValeur}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs">{num.maxThreshold}</Label>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                id="plage-max"
                type="number"
                step="any"
                placeholder={p.placeholders.thresholdHigh}
                value={form.plageEnEdition.maxValeur}
                onChange={(e) => mettreAJourEdition("maxValeur", e.target.value)}
                disabled={disabled || !form.plageEnEdition.maxActif}
                className="h-8 w-28"
                aria-invalid={!!editionErrors.maxValeur}
              />
              <div className="flex items-center gap-2">
                <Switch
                  id="plage-toggle-max"
                  checked={form.plageEnEdition.maxActif}
                  onCheckedChange={(checked) =>
                    mettreAJourEdition("maxActif", checked === true)
                  }
                  disabled={disabled}
                />
                <Label htmlFor="plage-toggle-max" className="text-xs font-normal">
                  {num.alertAbove}
                </Label>
              </div>
            </div>
            {editionErrors.maxValeur && (
              <p className="text-xs text-destructive">{editionErrors.maxValeur}</p>
            )}
          </div>

          {(editionErrors.seuils || editionErrors.chevauchement) && (
            <p className="text-xs text-destructive">
              {editionErrors.seuils ?? editionErrors.chevauchement}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              onClick={enregistrerPlage}
              disabled={disabled}
            >
              {dyn.saveRange}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={annulerEdition}
              disabled={disabled}
            >
              {t.common.cancel}
            </Button>
          </div>
        </div>
      )}

      {!form.plageEnEdition && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={ouvrirAjout}
          disabled={disabled}
          className="gap-1.5"
        >
          <Plus className="size-3.5" />
          {dyn.addRange}
        </Button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// FormTendance
// ---------------------------------------------------------------------------

interface FormTendanceProps {
  form: TendanceForm;
  setForm: React.Dispatch<React.SetStateAction<TendanceForm>>;
  errors: ErreurFormulaire;
  disabled: boolean;
  unite: string;
}

function buildTendancePreview(
  typeTendance: TypeTendance | null,
  pourcentage: string,
  dureeMinutes: string,
  trend: ParameterContent["trend"]
): string {
  if (!typeTendance || pourcentage.trim() === "" || dureeMinutes.trim() === "") {
    return "";
  }
  const pct = parseFloat(pourcentage);
  const duree = Number(dureeMinutes);
  if (isNaN(pct) || pct < 0.1 || pct > 100) return "";
  if (isNaN(duree) || !Number.isInteger(duree) || duree < 1) return "";

  if (typeTendance === "BAISSE") {
    return trend.previewDrop(pct, duree, duree > 1);
  }
  if (typeTendance === "HAUSSE") {
    return trend.previewRise(pct, duree, duree > 1);
  }
  return trend.previewChange(pct, duree, duree > 1);
}

function FormTendance({
  form,
  setForm,
  errors,
  disabled,
}: FormTendanceProps) {
  const p = useAppContent().objects.parameters;
  const trend = p.trend;
  const TENDANCE_OPTIONS: {
    type: TypeTendance;
    label: string;
    description: string;
  }[] = [
    { type: "BAISSE", label: trend.drop.label, description: trend.drop.description },
    { type: "HAUSSE", label: trend.rise.label, description: trend.rise.description },
    {
      type: "VARIATION",
      label: trend.variation.label,
      description: trend.variation.description,
    },
  ];

  const preview = useMemo(
    () =>
      buildTendancePreview(
        form.typeTendance,
        form.pourcentage,
        form.dureeMinutes,
        trend
      ),
    [form.typeTendance, form.pourcentage, form.dureeMinutes, trend]
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>
          {p.labels.trendType} <span className="text-destructive">*</span>
        </Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {TENDANCE_OPTIONS.map(({ type, label, description }) => (
            <button
              key={type}
              type="button"
              disabled={disabled}
              onClick={() =>
                setForm((prev) => ({ ...prev, typeTendance: type }))
              }
              className={[
                "flex flex-col items-start gap-1 rounded-lg border-2 p-3 text-left text-xs transition-colors",
                form.typeTendance === type
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
                disabled && "opacity-50 cursor-not-allowed",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="font-medium">{label}</span>
              <span className="text-muted-foreground">{description}</span>
            </button>
          ))}
        </div>
        {errors.typeTendance && (
          <p className="text-xs text-destructive">{errors.typeTendance}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tendance-pct">
          {p.labels.variation} <span className="text-destructive">*</span>
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="tendance-pct"
            type="number"
            step="0.1"
            min="0.1"
            max="100"
            placeholder={p.placeholders.variation}
            value={form.pourcentage}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, pourcentage: e.target.value }))
            }
            disabled={disabled}
            aria-invalid={!!errors.pourcentage}
            className="h-8 w-28"
          />
          <span className="text-sm text-muted-foreground">%</span>
        </div>
        {errors.pourcentage && (
          <p className="text-xs text-destructive">{errors.pourcentage}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tendance-duree">
          {p.labels.duration} <span className="text-destructive">*</span>
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="tendance-duree"
            type="number"
            step="1"
            min="1"
            placeholder={p.placeholders.duration}
            value={form.dureeMinutes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, dureeMinutes: e.target.value }))
            }
            disabled={disabled}
            aria-invalid={!!errors.dureeMinutes}
            className="h-8 w-28"
          />
          <span className="text-sm text-muted-foreground">{p.labels.minutes}</span>
        </div>
        {errors.dureeMinutes && (
          <p className="text-xs text-destructive">{errors.dureeMinutes}</p>
        )}
      </div>

      {preview && (
        <p className="text-xs rounded-lg bg-background border px-3 py-2 text-muted-foreground">
          <span className="font-medium text-foreground">
            {p.numerical.previewPrefix}{" "}
          </span>
          {preview}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Helper: build initial form state from an existing Parametre (edit mode)
// ---------------------------------------------------------------------------

function buildNumFormFromParametre(p: ParametreNumerique): NumericalForm {
  const regles = p.regles ?? [];
  // Detect rule type from the first rule
  const firstRegle = regles[0];
  let regleType: RegleNumeriqueType = "SEUIL_SIMPLE";
  let seuilSimple: SeuilSimpleForm = { ...DEFAULT_SEUIL };
  let seuilDynamique: SeuilDynamiqueForm = { plages: [], plageEnEdition: null, modeEdition: "ajout" };
  let tendance: TendanceForm = { typeTendance: null, pourcentage: "", dureeMinutes: "" };

  if (firstRegle?.type === TypeRegleAlerte.SEUIL_DYNAMIQUE) {
    regleType = "SEUIL_DYNAMIQUE";
    const plages: PlageHoraireForm[] = (firstRegle.plagesHoraires ?? []).map((ph) => ({
      id: uid(),
      heureDebut: ph.heureDebut,
      heureFin: ph.heureFin,
      minActif: ph.valeurMin !== undefined,
      minValeur: ph.valeurMin !== undefined ? String(ph.valeurMin) : "",
      maxActif: ph.valeurMax !== undefined,
      maxValeur: ph.valeurMax !== undefined ? String(ph.valeurMax) : "",
    }));
    seuilDynamique = { plages, plageEnEdition: null, modeEdition: "ajout" };
  } else if (firstRegle?.type === TypeRegleAlerte.TENDANCE) {
    regleType = "TENDANCE";
    const dir = firstRegle.direction.toUpperCase() as TypeTendance;
    tendance = {
      typeTendance: dir,
      pourcentage: String(firstRegle.deltaValeur),
      dureeMinutes: String(Math.round(firstRegle.fenetreSecondes / 60)),
    };
  } else {
    // SEUIL_SIMPLE — may have min and/or max rules
    const minRegle = regles.find((r) => r.type === TypeRegleAlerte.SEUIL_SIMPLE && "direction" in r && r.direction === "min");
    const maxRegle = regles.find((r) => r.type === TypeRegleAlerte.SEUIL_SIMPLE && "direction" in r && r.direction === "max");
    seuilSimple = {
      minActif: !!minRegle,
      minValeur: minRegle && "valeur" in minRegle ? String(minRegle.valeur) : "",
      maxActif: !!maxRegle,
      maxValeur: maxRegle && "valeur" in maxRegle ? String(maxRegle.valeur) : "",
    };
  }

  const result = {
    nom: p.nom,
    unite: p.unite ?? "",
    regleType,
    seuilSimple,
    seuilDynamique,
    tendance,
  };
  return result;
}

function buildGeoFormFromParametre(p: ParametreGeospatialComplet): GeospatialForm {
  // Defensive check: if configuration is missing, return default empty form
  const cfg = p.configuration;
  if (!cfg) {
    console.warn('[buildGeoFormFromParametre] configuration manquante, utilisation de valeurs par défaut');
    return {
      nom: p.nom,
      zoneActive: false,
      zoneType: "cercle",
      centre: undefined,
      rayonMetres: 5000,
      polygonePoints: [],
      zoneRestriction: "sortie",
      trajetActive: false,
      trajetPoints: [],
      toleranceMetres: 100,
      trajetNom: "",
    };
  }

  const premierCercle = cfg.zonesCercle?.[0];
  const premierPolygone = cfg.zonesPolygone?.[0];
  const trajet = cfg.trajetPredefini;

  let zoneActive = false;
  let zoneType: GeospatialFormState["zoneType"] = "cercle";
  let centre: GeospatialFormState["centre"] = undefined;
  let rayonMetres = 5000;
  let polygonePoints: GeospatialFormState["polygonePoints"] = [];
  let zoneRestriction: GeospatialFormState["zoneRestriction"] = "sortie";

  if (premierCercle) {
    zoneActive = true;
    zoneType = "cercle";
    centre = { lat: premierCercle.centre.coordinates[1], lng: premierCercle.centre.coordinates[0] };
    rayonMetres = premierCercle.rayonMetres;
    const regle = premierCercle.regles?.[0];
    zoneRestriction = regle?.type === TypeRegleZone.ENTREE ? "entree" : "sortie";
  } else if (premierPolygone) {
    zoneActive = true;
    zoneType = "polygone";
    const ring = premierPolygone.polygone.coordinates[0] ?? [];
    // Remove closing point (GeoJSON repeats first point)
    polygonePoints = ring.slice(0, -1).map(([lng, lat]) => ({ lat, lng }));
    const regle = premierPolygone.regles?.[0];
    zoneRestriction = regle?.type === TypeRegleZone.ENTREE ? "entree" : "sortie";
  }

  let trajetActive = false;
  let trajetPoints: GeospatialFormState["trajetPoints"] = [];
  let toleranceMetres = 100;
  let trajetNom = "";

  if (trajet) {
    trajetActive = true;
    trajetPoints = (trajet.ligne.coordinates ?? []).map(([lng, lat]) => ({ lat, lng }));
    toleranceMetres = trajet.toleranceMetres;
    trajetNom = trajet.nom;
  }

  const result = {
    nom: p.nom,
    zoneActive,
    zoneType,
    centre,
    rayonMetres,
    polygonePoints,
    zoneRestriction,
    trajetActive,
    trajetPoints,
    toleranceMetres,
    trajetNom,
  };
  return result;
}

function buildStrFormFromParametre(p: ParametreChaine): StringForm {
  // Defensive check: if configuration is missing, return default empty form
  const cfg = p.configuration;
  if (!cfg) {
    return { nom: p.nom, valeurs: [], nouvelleValeur: "" };
  }
  
  const valeurs: StringValueRow[] = (cfg.valeursAutorisees ?? []).map((v) => ({
    valeur: v,
    declencheAlerte: (cfg.valeursDeclenchantes ?? []).includes(v),
  }));
  return { nom: p.nom, valeurs, nouvelleValeur: "" };
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/** Valeur du `<select>` correspondant à l'option « Autre » (grandeur simulée). */
const SENSOR_OTHER_VALUE = "__autre__";

/** Ordre d'affichage des 8 capteurs physiques du téléphone. */
const SENSOR_DISPLAY_ORDER: readonly string[] = [
  "gps_position",
  "gps_vitesse",
  "gps_altitude",
  "gps_cap",
  "accelerometre",
  "batterie",
  "batterie_etat",
  "reseau_type",
];

/**
 * Capteurs du profil `mobile_app`, triés selon `SENSOR_DISPLAY_ORDER`
 * (parcours logique : position → mouvement → énergie → réseau).
 */
const SENSOR_DISPLAY_LIST: readonly DeviceSensorDefinition[] = (() => {
  const by_id = new Map(MOBILE_APP_SENSORS.map((sensor) => [sensor.id, sensor]));
  const ordered = SENSOR_DISPLAY_ORDER.map((id) => by_id.get(id)).filter(
    (sensor): sensor is DeviceSensorDefinition => Boolean(sensor),
  );
  const rest = MOBILE_APP_SENSORS.filter(
    (sensor) => !SENSOR_DISPLAY_ORDER.includes(sensor.id),
  );
  return [...ordered, ...rest];
})();

interface SensorSelection {
  /** Capteur physique explicitement choisi (`null` si aucun ou « Autre »). */
  sensorId: string | null;
  /** Vrai quand l'utilisateur crée une grandeur simulée (« Autre »). */
  isOther: boolean;
}

/** Vrai si la valeur correspond à un capteur physique du catalogue. */
function isCatalogSensorId(raw: string | null | undefined): boolean {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return false;
  }
  return SENSOR_DISPLAY_LIST.some((sensor) => sensor.id === trimmed);
}

/** Traduit une valeur de `<select>` (ou un `capteurMobileId` persisté) en sélection. */
function resolveSensorSelection(raw: string | null | undefined): SensorSelection {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return { sensorId: null, isOther: false };
  }
  if (isCatalogSensorId(trimmed)) {
    return { sensorId: trimmed, isOther: false };
  }
  return { sensorId: null, isOther: true };
}

/** Valeur de `<select>` à partir d'un `capteurMobileId` persisté. */
function toSensorChoiceValue(raw: string | null | undefined): string {
  const selection = resolveSensorSelection(raw);
  if (selection.sensorId) {
    return selection.sensorId;
  }
  return selection.isOther ? SENSOR_OTHER_VALUE : "";
}

interface ParameterFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  objectId: string;
  /** When provided, the form opens in edit mode pre-populated with this parameter. */
  initialData?: Parametre;
  onSubmit: (parametre: Partial<Parametre>) => Promise<void>;
  isLoading?: boolean;
}

export function ParameterForm({
  open,
  onOpenChange,
  objectId,
  initialData,
  onSubmit,
  isLoading = false,
}: ParameterFormProps) {
  const params = useAppContent().objects.parameters;
  const pd = params.dialog;
  const { t } = useI18n();
  const isEditMode = !!initialData;

  const [etape, setEtape] = useState<Etape>(1);
  const [selectedType, setSelectedType] = useState<TypeParametre | null>(null);
  const [errors, setErrors] = useState<ErreurFormulaire>({});
  const [brouillonDisponible, setBrouillonDisponible] = useState(false);
  const [parametreSauvegarde, setParametreSauvegarde] = useState<string | null>(null);

  const [numForm, setNumForm] = useState<NumericalForm>({
    nom: "",
    unite: "",
    regleType: "SEUIL_SIMPLE",
    seuilSimple: { ...DEFAULT_SEUIL },
    seuilDynamique: { plages: [], plageEnEdition: null, modeEdition: "ajout" },
    tendance: { typeTendance: null, pourcentage: "", dureeMinutes: "" },
  });
  const [geoForm, setGeoForm] = useState<GeospatialForm>({
    nom: "",
    ...DEFAULT_GEO,
  });
  const [strForm, setStrForm] = useState<StringForm>({
    nom: "",
    valeurs: [],
    nouvelleValeur: "",
  });
  // Capteur-first : la valeur du `<select>` pilote `capteurMobileId`.
  // `""` = détection automatique par nom, `SENSOR_OTHER_VALUE` = grandeur simulée.
  const [sensorChoice, setSensorChoice] = useState("");
  const sensor_selection = resolveSensorSelection(sensorChoice);
  const capteurMobileId = sensor_selection.sensorId ?? "";
  const selected_sensor = sensor_selection.sensorId
    ? getDeviceSensor(DeviceKind.MOBILE_APP, sensor_selection.sensorId)
    : undefined;

  const active_param_name =
    selectedType === TypeParametre.NUMERIQUE
      ? numForm.nom
      : selectedType === TypeParametre.GEOSPATIAL
        ? geoForm.nom
        : selectedType === TypeParametre.CHAINE
          ? strForm.nom
          : "";
  const inferred_sensor = selectedType
    ? getDeviceSensor(
        DeviceKind.MOBILE_APP,
        inferCatalogSensorId(active_param_name, selectedType),
      )
    : undefined;
  const name_provided = active_param_name.trim().length > 0;
  const sensor_is_simulated = sensor_selection.isOther
    ? true
    : sensor_selection.sensorId
      ? false
      : name_provided && !inferred_sensor;
  const sensor_is_missing =
    name_provided &&
    !sensor_selection.isOther &&
    !sensor_selection.sensorId &&
    !inferred_sensor;

  const [synced, setSynced] = useState<{
    open: boolean;
    objectId: string;
    initialData?: Parametre;
  } | null>(null);
  if (
    !synced ||
    synced.open !== open ||
    synced.objectId !== objectId ||
    synced.initialData !== initialData
  ) {
    setSynced({ open, objectId, initialData });
    syncForm();
  }

  // Remise à zéro différée : le contenu reste affiché pendant la fermeture animée.
  useEffect(() => {
    if (!open) {
      const resetTimer = setTimeout(() => {
        setEtape(1);
        setSelectedType(null);
        setErrors({});
        setNumForm({
          nom: "",
          unite: "",
          regleType: "SEUIL_SIMPLE",
          seuilSimple: { ...DEFAULT_SEUIL },
          seuilDynamique: { plages: [], plageEnEdition: null, modeEdition: "ajout" },
          tendance: { typeTendance: null, pourcentage: "", dureeMinutes: "" },
        });
        setGeoForm({ nom: "", ...DEFAULT_GEO });
        setStrForm({ nom: "", valeurs: [], nouvelleValeur: "" });
        setSensorChoice("");
      }, 200);
      return () => clearTimeout(resetTimer);
    }
  }, [open, objectId, initialData]);

  function syncForm() {
    if (!open) {
      setBrouillonDisponible(false);
      setParametreSauvegarde(null);
    } else if (initialData) {
      // Edit mode: pre-populate from existing parameter, skip to step 2
      setSelectedType(initialData.type);
      setEtape(2);
      setBrouillonDisponible(false);
      setSensorChoice(toSensorChoiceValue(initialData.capteurMobileId));
      if (initialData.type === TypeParametre.NUMERIQUE) {
        setNumForm(buildNumFormFromParametre(initialData as ParametreNumerique));
      } else if (initialData.type === TypeParametre.GEOSPATIAL) {
        setGeoForm(buildGeoFormFromParametre(initialData as ParametreGeospatialComplet));
      } else if (initialData.type === TypeParametre.CHAINE) {
        setStrForm(buildStrFormFromParametre(initialData as ParametreChaine));
      }
    } else {
      // Create mode: check for draft
      try {
        const raw = localStorage.getItem(DRAFT_KEY(objectId));
        if (raw) {
          const draft: ParameterDraft = JSON.parse(raw);
          if (draft.version === 1) {
            setBrouillonDisponible(true);
          }
        }
      } catch {
        // ignore parse errors
      }
    }
  }

  useEffect(() => {
    if (!open) return;

    const save = () => {
      try {
        const draft: ParameterDraft = {
          version: 1,
          savedAt: new Date().toISOString(),
          selectedType,
          etape,
          numForm,
          geoForm,
          strForm,
        };
        localStorage.setItem(DRAFT_KEY(objectId), JSON.stringify(draft));
      } catch {
        // ignore storage errors
      }
    };

    const interval = setInterval(save, 30_000);
    return () => clearInterval(interval);
  }, [open, selectedType, etape, numForm, geoForm, strForm, objectId]);

  function validateStep2(): boolean {
    const e: ErreurFormulaire = {};
    const pe = params.errors;

    if (selectedType === TypeParametre.NUMERIQUE) {
      const nomErr = validateParamName(numForm.nom, pe);
      if (nomErr) e.nom = nomErr;
      if (!numForm.unite.trim()) {
        e.unite = pe.unitRequired;
      } else if (numForm.unite.trim().length > 20) {
        e.unite = pe.unitMax;
      }

      if (numForm.regleType === "SEUIL_SIMPLE") {
        const { minActif, minValeur, maxActif, maxValeur } = numForm.seuilSimple;
        if (!minActif && !maxActif) {
          e.seuils = pe.thresholdRequired;
        } else {
          const min =
            minActif && minValeur !== "" ? parseFloat(minValeur) : undefined;
          const max =
            maxActif && maxValeur !== "" ? parseFloat(maxValeur) : undefined;
          if (minActif && (minValeur === "" || Number.isNaN(min!))) {
            e.seuils = pe.minThresholdInvalid;
          } else if (maxActif && (maxValeur === "" || Number.isNaN(max!))) {
            e.seuils = pe.maxThresholdInvalid;
          } else if (
            min !== undefined &&
            max !== undefined &&
            min >= max
          ) {
            e.seuils = pe.minLessThanMax;
          }
        }
      }

      if (numForm.regleType === "SEUIL_DYNAMIQUE") {
        const errPlages = validerPlagesHoraires(numForm.seuilDynamique.plages);
        if (errPlages) e.plages = pe.plagesRequired;
      }

      if (numForm.regleType === "TENDANCE") {
        const { typeTendance, pourcentage, dureeMinutes } = numForm.tendance;
        if (!typeTendance) {
          e.typeTendance = pe.trendTypeRequired;
        }
        const pct = parseFloat(pourcentage);
        if (pourcentage.trim() === "" || isNaN(pct)) {
          e.pourcentage = pe.percentageInvalid;
        } else if (pct < 0.1 || pct > 100) {
          e.pourcentage = pe.percentageRange;
        }
        const duree = Number(dureeMinutes);
        if (
          dureeMinutes.trim() === "" ||
          isNaN(duree) ||
          !Number.isInteger(duree)
        ) {
          e.dureeMinutes = pe.durationInvalid;
        } else if (duree < 1) {
          e.dureeMinutes = pe.durationMin;
        }
      }
    }

    if (selectedType === TypeParametre.CHAINE) {
      const nomErr = validateParamName(strForm.nom, pe);
      if (nomErr) e.nom = nomErr;
      if (strForm.valeurs.length === 0) {
        e.valeurs = pe.valuesRequired;
      }
    }

    if (selectedType === TypeParametre.GEOSPATIAL) {
      const nomErr = validateParamName(geoForm.nom, pe);
      if (nomErr) e.nom = nomErr;

      if (!geoForm.zoneActive && !geoForm.trajetActive) {
        e.sections = pe.sectionsRequired;
      }
      if (geoForm.zoneActive && geoForm.zoneType === "cercle" && !geoForm.centre) {
        e.zone = pe.circleCenterRequired;
      }
      if (
        geoForm.zoneActive &&
        geoForm.zoneType === "polygone" &&
        geoForm.polygonePoints.length < 3
      ) {
        e.zone = pe.polygonMinPoints;
      }
      if (geoForm.trajetActive) {
        if (!geoForm.trajetNom.trim() || geoForm.trajetNom.trim().length < 2) {
          e.trajetNom = pe.routeNameRequired;
        }
        if (geoForm.trajetPoints.length < 2) {
          e.trajet = pe.routeMinPoints;
        }
      }
    }

    if (selectedType) {
      const nomPourCapteur =
        selectedType === TypeParametre.NUMERIQUE
          ? numForm.nom
          : selectedType === TypeParametre.GEOSPATIAL
            ? geoForm.nom
            : strForm.nom;
      const capteurExplicite =
        Boolean(sensor_selection.sensorId) || sensor_selection.isOther;

      if (
        sensor_selection.isOther &&
        !deviceAllowsCustomSimulatedSensors(DeviceKind.MOBILE_APP)
      ) {
        e.capteur = pd.missingSensor;
      } else if (
        !capteurExplicite &&
        nomPourCapteur.trim() &&
        !inferCatalogSensorId(nomPourCapteur, selectedType)
      ) {
        // L3.4 : aucune grandeur ne doit devenir « fictive » par inadvertance.
        e.capteur = pd.missingSensor;
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function buildNumeriquePayload(): Partial<ParametreNumerique> {
    const now = new Date().toISOString();
    const regles: RegleAlerteNumerique[] = [];

    if (numForm.regleType === "SEUIL_SIMPLE") {
      const { minActif, minValeur, maxActif, maxValeur } = numForm.seuilSimple;
      if (minActif && minValeur !== "") {
        regles.push({
          type: TypeRegleAlerte.SEUIL_SIMPLE,
          id: uid(),
          parametreId: "",
          direction: "min",
          valeur: parseFloat(minValeur),
          severite: "avertissement",
          estActif: true,
          createdAt: now,
          updatedAt: now,
        });
      }
      if (maxActif && maxValeur !== "") {
        regles.push({
          type: TypeRegleAlerte.SEUIL_SIMPLE,
          id: uid(),
          parametreId: "",
          direction: "max",
          valeur: parseFloat(maxValeur),
          severite: "avertissement",
          estActif: true,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    if (numForm.regleType === "SEUIL_DYNAMIQUE") {
      const plagesHoraires = numForm.seuilDynamique.plages.map((p) => ({
        heureDebut: p.heureDebut,
        heureFin: p.heureFin,
        valeurMin: p.minActif && p.minValeur !== "" ? parseFloat(p.minValeur) : undefined,
        valeurMax: p.maxActif && p.maxValeur !== "" ? parseFloat(p.maxValeur) : undefined,
      }));
      regles.push({
        type: TypeRegleAlerte.SEUIL_DYNAMIQUE,
        id: uid(),
        parametreId: "",
        plagesHoraires,
        severite: "avertissement",
        estActif: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    if (numForm.regleType === "TENDANCE") {
      regles.push({
        type: TypeRegleAlerte.TENDANCE,
        id: uid(),
        parametreId: "",
        direction: numForm.tendance.typeTendance!.toLowerCase() as "hausse" | "baisse" | "variation",
        deltaValeur: parseFloat(numForm.tendance.pourcentage),
        fenetreSecondes: parseInt(numForm.tendance.dureeMinutes, 10) * 60,
        severite: "avertissement",
        estActif: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    return {
      type: TypeParametre.NUMERIQUE,
      nom: numForm.nom.trim(),
      unite: numForm.unite.trim(),
      capteurMobileId: capteurMobileId || undefined,
      regles,
      objetId: objectId,
      estActif: true,
    };
  }

  function buildChainePayload(): Partial<ParametreChaine> {
    const valeursAutorisees = strForm.valeurs.map((v) => v.valeur);
    const valeursDeclenchantes = strForm.valeurs
      .filter((v) => v.declencheAlerte)
      .map((v) => v.valeur);

    return {
      type: TypeParametre.CHAINE,
      nom: strForm.nom.trim(),
      capteurMobileId: capteurMobileId || undefined,
      objetId: objectId,
      estActif: true,
      configuration: {
        valeursAutorisees,
        valeursDeclenchantes,
        severite: "avertissement",
      },
    };
  }

  function buildGeospatialPayload(): Partial<ParametreGeospatialComplet> {
    const configuration = buildGeospatialConfiguration(geoForm, params.defaults);
    return {
      type: TypeParametre.GEOSPATIAL,
      nom: geoForm.nom.trim(),
      capteurMobileId: capteurMobileId || undefined,
      objetId: objectId,
      estActif: true,
      configuration,
    };
  }

  /** Pré-remplit unité / valeurs autorisées à partir du capteur physique choisi. */
  function prefillFromSensor(sensor: DeviceSensorDefinition | undefined) {
    if (!sensor) {
      return;
    }
    if (sensor.type === TypeParametre.NUMERIQUE && sensor.unit) {
      const unite = sensor.unit;
      setNumForm((prev) => (prev.unite.trim() ? prev : { ...prev, unite }));
    }
    const valeurs = sensor.valeursPossibles;
    if (sensor.type === TypeParametre.CHAINE && valeurs?.length) {
      setStrForm((prev) =>
        prev.valeurs.length > 0
          ? prev
          : {
              ...prev,
              valeurs: valeurs.map((valeur) => ({ valeur, declencheAlerte: false })),
            },
      );
    }
  }

  /**
   * L3.1 / L3.2 : le choix du capteur est le point d'entrée. Dès qu'un capteur
   * physique est sélectionné, le type de paramètre en est déduit et l'étape 2
   * s'ouvre directement. « Automatique » et « Autre » laissent le choix du type.
   */
  function appliquerChoixCapteur(value: string) {
    setSensorChoice(value);
    if (errors.capteur) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.capteur;
        return next;
      });
    }

    // Si "Autre" : le type est déjà sélectionné, on passe directement à l'étape 2
    if (value === SENSOR_OTHER_VALUE) {
      setEtape(2);
      return;
    }

    const deduced_type = deduceParameterType(DeviceKind.MOBILE_APP, value);
    if (!deduced_type) {
      return;
    }

    prefillFromSensor(getDeviceSensor(DeviceKind.MOBILE_APP, value));
    setSelectedType(deduced_type);
    setEtape(2);
  }

  function reprendreBrouillon() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY(objectId));
      if (!raw) return;
      const draft: ParameterDraft = JSON.parse(raw);
      if (draft.version !== 1) return;
      setSelectedType(draft.selectedType);
      setEtape(draft.etape);
      setNumForm(draft.numForm);
      setGeoForm(draft.geoForm);
      setStrForm(draft.strForm);
    } catch {
      // ignore
    }
    setBrouillonDisponible(false);
  }

  function ignorerBrouillon() {
    try {
      localStorage.removeItem(DRAFT_KEY(objectId));
    } catch {
      // ignore
    }
    setBrouillonDisponible(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateStep2() || !selectedType) return;

    let payload: Partial<Parametre>;
    if (selectedType === TypeParametre.NUMERIQUE) {
      payload = buildNumeriquePayload();
    } else if (selectedType === TypeParametre.GEOSPATIAL) {
      payload = buildGeospatialPayload();
    } else {
      payload = buildChainePayload();
    }

    await onSubmit(payload);
    try {
      localStorage.removeItem(DRAFT_KEY(objectId));
    } catch {
      // ignore
    }
    const nomParametre = payload.nom ?? params.defaultName;
    setParametreSauvegarde(nomParametre);
  }

  function ajouterAutreParametre() {
    setParametreSauvegarde(null);
    setEtape(1);
    setSelectedType(null);
    setErrors({});
    setNumForm({
      nom: "",
      unite: "",
      regleType: "SEUIL_SIMPLE",
      seuilSimple: { ...DEFAULT_SEUIL },
      seuilDynamique: { plages: [], plageEnEdition: null, modeEdition: "ajout" },
      tendance: { typeTendance: null, pourcentage: "", dureeMinutes: "" },
    });
    setGeoForm({ nom: "", ...DEFAULT_GEO });
    setStrForm({ nom: "", valeurs: [], nouvelleValeur: "" });
    setSensorChoice("");
  }

  function continuerVersDispositif() {
    setParametreSauvegarde(null);
    onOpenChange(false);
  }

  const TYPE_CARDS = [
    {
      type: TypeParametre.NUMERIQUE,
      icon: Hash,
      titre: params.types.numeric,
      description: params.typeDescriptions.numeric,
      color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30",
    },
    {
      type: TypeParametre.GEOSPATIAL,
      icon: MapPin,
      titre: params.types.geospatial,
      description: params.typeDescriptions.geospatial,
      color:
        "text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/30",
    },
    {
      type: TypeParametre.CHAINE,
      icon: Type,
      titre: params.types.string,
      description: params.typeDescriptions.string,
      color: "text-[#f35704] dark:text-[#f35704] bg-[#f35704]/10 border-[#f35704]/30",
    },
  ];

  const dialogWidth =
    selectedType === TypeParametre.GEOSPATIAL ? "sm:max-w-3xl" : "sm:max-w-lg";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${dialogWidth} max-h-[90vh] overflow-y-auto`}>
        <DialogHeader>
          <DialogTitle>
            {parametreSauvegarde !== null
              ? isEditMode ? pd.updated : pd.configured
              : isEditMode
                ? pd.edit
                : etape === 1
                  ? pd.add
                  : pd.configure}
          </DialogTitle>
          <DialogDescription>
            {parametreSauvegarde !== null
              ? isEditMode
                ? pd.updatedDesc
                : pd.savedDesc
              : isEditMode
                ? pd.editDesc
                : etape === 1
                  ? pd.selectTypeDesc
                  : pd.configureDesc}
          </DialogDescription>
        </DialogHeader>

        {parametreSauvegarde === null && (
          <ParameterWizardProgress etapeCourante={etape} />
        )}

        {parametreSauvegarde === null && brouillonDisponible && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 px-4 py-3 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                {pd.draftTitle}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                {pd.draftDesc}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7 text-xs border-amber-300 hover:bg-amber-100 dark:border-amber-700"
                onClick={reprendreBrouillon}
              >
                {pd.resume}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-amber-700 hover:text-amber-900 dark:text-amber-300"
                onClick={ignorerBrouillon}
              >
                {pd.dismiss}
              </Button>
            </div>
          </div>
        )}

        {parametreSauvegarde !== null ? (
          <div className="py-6 flex flex-col items-center gap-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff5ee] dark:bg-[#f35704]/20">
              <svg className="size-7 text-[#f35704] dark:text-[#f35704]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-base">
                {isEditMode ? pd.updated : pd.savedTitle}
              </p>
              <p className="text-sm text-muted-foreground">
                {isEditMode ? (
                  <>
                    <span className="font-medium text-foreground">{parametreSauvegarde}</span>{" "}
                    {pd.savedUpdated}
                  </>
                ) : (
                  pd.savedAdded(parametreSauvegarde)
                )}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              {!isEditMode && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={ajouterAutreParametre}
                  className="gap-2"
                >
                  <Plus className="size-4" />
                  {pd.addAnother}
                </Button>
              )}
              <Button
                type="button"
                onClick={continuerVersDispositif}
                className="gap-2"
              >
                {isEditMode ? pd.close : pd.continueToDevice}
                {!isEditMode && <ChevronRight className="size-4" />}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {etape === 1 && !isEditMode && (
              <div className="space-y-4 py-2">
                {/* Étape 1a : choisir le type de paramètre */}
                {TYPE_CARDS.map(({ type, icon: Icon, titre, description, color }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setSelectedType(type);
                      setSensorChoice("");
                    }}
                    className={[
                      "w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selectedType === type
                        ? `border-current ${color}`
                        : "border-border hover:border-primary/40",
                    ].join(" ")}
                  >
                    <div
                      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${color}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{titre}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                    </div>
                  </button>
                ))}

                {/* Étape 1b : choisir le capteur du téléphone (filtré par type) */}
                {selectedType && (
                  <div className="space-y-2 pt-2">
                    <Label htmlFor="capteur-first-id">{pd.sensorLabel}</Label>
                    <select
                      id="capteur-first-id"
                      value={sensorChoice}
                      onChange={(event) => appliquerChoixCapteur(event.target.value)}
                      disabled={isLoading}
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                    >
                      <option value="" disabled>{pd.sensorLabel}</option>
                      {SENSOR_DISPLAY_LIST.filter((sensor) => sensor.type === selectedType).map((sensor) => (
                        <option key={sensor.id} value={sensor.id}>
                          {sensor.label}
                          {sensor.unit ? ` (${sensor.unit})` : ""}
                        </option>
                      ))}
                      <option value={SENSOR_OTHER_VALUE}>{pd.sensorOther}</option>
                    </select>
                    <p className="text-xs text-muted-foreground">{pd.sensorHint}</p>
                  </div>
                )}

                {sensor_selection.isOther && (
                  <div className="rounded-lg border border-red-500/40 bg-red-500/5 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-red-500/50 bg-red-500/10 text-[11px] font-semibold text-red-600 dark:text-red-400"
                      >
                        {pd.simulatedBadge}
                      </Badge>
                      <span className="text-sm font-medium">{pd.sensorOther}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pd.sensorOtherHint}
                    </p>
                  </div>
                )}
              </div>
            )}

            {etape === 2 && selectedType && (
              <form onSubmit={handleSubmit} noValidate className="space-y-1 py-2">
                {!isEditMode && (
                  <div className="flex items-center gap-2 mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEtape(1);
                        setErrors({});
                      }}
                      className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors"
                      disabled={isLoading}
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {pd.backToType}
                    </span>
                  </div>
                )}

                {selectedType === TypeParametre.NUMERIQUE && (
                  <FormNumerique
                    form={numForm}
                    setForm={setNumForm}
                    errors={errors}
                    disabled={isLoading}
                  />
                )}
                {selectedType === TypeParametre.GEOSPATIAL && (
                  <FormGeospatial
                    form={geoForm}
                    setForm={setGeoForm}
                    errors={errors}
                    disabled={isLoading}
                  />
                )}
                {selectedType === TypeParametre.CHAINE && (
                  <FormChaine
                    form={strForm}
                    setForm={setStrForm}
                    errors={errors}
                    disabled={isLoading}
                  />
                )}

                <div className="space-y-2 pt-3 mt-3 border-t">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label htmlFor="capteur-mobile-id">{pd.sensorLabel}</Label>
                    {sensor_is_simulated && (
                      <Badge
                        variant="outline"
                        className="border-red-500/50 bg-red-500/10 text-[11px] font-semibold text-red-600 dark:text-red-400"
                      >
                        {pd.simulatedBadge}
                      </Badge>
                    )}
                  </div>
                  <select
                    id="capteur-mobile-id"
                    value={sensorChoice}
                    onChange={(event) => appliquerChoixCapteur(event.target.value)}
                    disabled={isLoading}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                  >
                    <option value="">{pd.sensorAutoOption}</option>
                    {SENSOR_DISPLAY_LIST.map((sensor) => (
                      <option key={sensor.id} value={sensor.id}>
                        {sensor.label}
                        {sensor.unit ? ` (${sensor.unit})` : ""}
                      </option>
                    ))}
                    <option value={SENSOR_OTHER_VALUE}>{pd.sensorOther}</option>
                  </select>

                  {selected_sensor ? (
                    <p className="text-xs text-muted-foreground">
                      {pd.sensorLabel} :{" "}
                      <span className="font-medium text-foreground">
                        {selected_sensor.label}
                      </span>
                    </p>
                  ) : !sensor_selection.isOther && inferred_sensor ? (
                    <p className="text-xs text-muted-foreground">
                      {pd.inferredSensor} :{" "}
                      <span className="font-medium text-foreground">
                        {inferred_sensor.label}
                      </span>
                    </p>
                  ) : null}

                  {sensor_is_missing && !errors.capteur && (
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      {pd.missingSensor}
                    </p>
                  )}
                  {sensor_is_simulated && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {pd.simulatedHint}
                    </p>
                  )}
                  {errors.capteur && (
                    <p className="text-xs text-destructive">{errors.capteur}</p>
                  )}
                </div>

                <DialogFooter className="pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={isLoading}
                  >
                    <X className="size-4 mr-1.5" />
                    {t.common.cancel}
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="size-4 mr-1.5 animate-spin" />
                        {pd.saving}
                      </>
                    ) : isEditMode ? (
                      pd.update
                    ) : (
                      pd.save
                    )}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ParameterForm;
