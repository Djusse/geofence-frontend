"use client";

/** NumberAlert — quand alerter pour une mesure chiffrée. */

import { Plus, Trash2 } from "lucide-react";
import { tr } from "@/i18n/tr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { nouvellePlage, type MeasureForm, type ModeAlerte, type PlageForm, type SensVariation } from "@/lib/measure-form";
import { cn } from "@/lib/utils";

interface Props {
  form: MeasureForm;
  onChange: (partiel: Partial<MeasureForm>) => void;
  erreur?: string;
  disabled: boolean;
}

function ChampNombre({ label, value, onChange, suffixe, className, ...props }: {
  label: string; value: string; onChange: (v: string) => void; suffixe?: string;
} & Omit<React.ComponentProps<typeof Input>, "value" | "onChange">) {
  return (
    <div className="relative">
      <Input aria-label={label} inputMode="decimal" autoComplete="off" value={value}
        onChange={(e) => onChange(e.target.value)} className={cn("h-10", suffixe && "pr-12", className)} {...props} />
      {suffixe && (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground" aria-hidden>{suffixe}</span>
      )}
    </div>
  );
}

function Choix<T extends string>({ label, value, options, onChange, disabled, className }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; disabled: boolean; className?: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v as T)} items={options} disabled={disabled}>
      <SelectTrigger aria-label={label} className={cn("h-10! w-full", className)}><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function NumberAlert({ form, onChange, erreur, disabled }: Props) {
  const unite = form.unite.trim();
  const modes: { value: ModeAlerte; label: string }[] = [
    { value: "limite", label: tr("Quand une limite est dépassée") },
    { value: "horaire", label: tr("Quand une limite est dépassée, selon l'heure") },
    { value: "variation", label: tr("Quand la valeur change trop vite") },
    { value: "aucune", label: tr("Jamais, seulement l'enregistrer") },
  ];
  const sens: { value: SensVariation; label: string }[] = [
    { value: "baisse", label: tr("baisse") },
    { value: "hausse", label: tr("monte") },
    { value: "variation", label: tr("change") },
  ];
  const majPlage = (id: string, p: Partial<PlageForm>) =>
    onChange({ plages: form.plages.map((x) => (x.id === id ? { ...x, ...p } : x)) });

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label>{tr("M'alerter")}</Label>
        <Choix label={tr("M'alerter")} value={form.mode} options={modes} onChange={(mode) => onChange({ mode })} disabled={disabled} />
      </div>

      {form.mode === "limite" && (
        <div className="grid grid-cols-2 gap-3">
          {(["min", "max"] as const).map((borne) => {
            const label = borne === "min" ? tr("En dessous de") : tr("Au-dessus de");
            return (
              <div key={borne} className="space-y-1.5">
                <Label className="font-normal text-muted-foreground" htmlFor={`limite-${borne}`}>{label}</Label>
                <ChampNombre id={`limite-${borne}`} label={label} suffixe={unite} value={form[borne]} placeholder="—"
                  onChange={(v) => onChange({ [borne]: v })} disabled={disabled} aria-invalid={!!erreur} />
              </div>
            );
          })}
          <p className="col-span-2 text-xs text-muted-foreground">{tr("Une seule limite suffit.")}</p>
        </div>
      )}

      {form.mode === "horaire" && (
        <div className="space-y-2">
          {form.plages.map((p, i) => (
            <div key={p.id} className="space-y-2 rounded-xl border p-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {tr("De")}
                <Input type="time" aria-label={tr("Début de l'horaire {0}", i + 1)} value={p.debut} className="h-9 w-28"
                  onChange={(e) => majPlage(p.id, { debut: e.target.value })} disabled={disabled} />
                {tr("à")}
                <Input type="time" aria-label={tr("Fin de l'horaire {0}", i + 1)} value={p.fin} className="h-9 w-28"
                  onChange={(e) => majPlage(p.id, { fin: e.target.value })} disabled={disabled} />
                {form.plages.length > 1 && (
                  <Button type="button" variant="ghost" size="icon-sm" className="ml-auto" disabled={disabled}
                    aria-label={tr("Supprimer l'horaire {0}", i + 1)}
                    onClick={() => onChange({ plages: form.plages.filter((x) => x.id !== p.id) })}>
                    <Trash2 aria-hidden />
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <ChampNombre label={tr("En dessous de")} placeholder={tr("En dessous de")} suffixe={unite} value={p.min}
                  onChange={(min) => majPlage(p.id, { min })} disabled={disabled} />
                <ChampNombre label={tr("Au-dessus de")} placeholder={tr("Au-dessus de")} suffixe={unite} value={p.max}
                  onChange={(max) => majPlage(p.id, { max })} disabled={disabled} />
              </div>
            </div>
          ))}
          <Button type="button" variant="ghost" size="sm" disabled={disabled}
            onClick={() => onChange({ plages: [...form.plages, { ...nouvellePlage(), debut: form.plages.at(-1)?.fin ?? "08:00", fin: form.plages[0]?.debut ?? "18:00" }] })}>
            <Plus aria-hidden />{tr("Ajouter un horaire")}
          </Button>
        </div>
      )}

      {form.mode === "variation" && (
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <span>{tr("Si elle")}</span>
          <Choix label={tr("Sens de la variation")} value={form.sens} options={sens} onChange={(s) => onChange({ sens: s })} disabled={disabled} />
          <span>{tr("de plus de")}</span>
          <ChampNombre label={tr("Pourcentage")} suffixe="%" placeholder="—" value={form.pourcentage}
            onChange={(pourcentage) => onChange({ pourcentage })} disabled={disabled} aria-invalid={!!erreur} />
          <span>{tr("en moins de")}</span>
          <ChampNombre label={tr("Durée en minutes")} suffixe="min" placeholder="—" value={form.minutes}
            onChange={(minutes) => onChange({ minutes })} disabled={disabled} aria-invalid={!!erreur} />
        </div>
      )}

      {erreur && <p className="text-xs text-destructive" role="alert">{erreur}</p>}
      {form.autresRegles.length > 0 && form.mode !== "aucune" && (
        <p className="text-xs text-muted-foreground">{tr("Cette mesure a aussi une autre règle d'alerte : elle est conservée.")}</p>
      )}
    </div>
  );
}
