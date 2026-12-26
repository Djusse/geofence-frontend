"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { ActionError } from "@/components/api/ActionError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppContent } from "@/hooks/useAppContent";
import { MOBILE_CATALOG_SENSOR_IDS } from "@/lib/mobile-qr-config";
import {
  formatTemplateValeursAutorisees,
  parseTemplateValeursAutorisees,
  resolveTemplateMobileMappings,
} from "@/lib/template-mobile-mapping";
import type { ModeleObjet, DefinitionTypeParametre } from "@/types/objects";
import { TypeParametre } from "@/types/objects";
import { TemplateMobileMappingPreview } from "./TemplateMobileMappingPreview";

interface TemplateFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: ModeleObjet | null;
  onSubmit: (data: {
    nom: string;
    description?: string;
    typesParametres: DefinitionTypeParametre[];
  }) => Promise<void>;
  isLoading?: boolean;
  /** Échec du dernier enregistrement. */
  error?: string | null;
}

const EMPTY_PARAM: DefinitionTypeParametre = {
  nom: "",
  type: TypeParametre.NUMERIQUE,
  obligatoire: true,
};

function cloneParams(types: DefinitionTypeParametre[] | undefined): DefinitionTypeParametre[] {
  if (!types?.length) {
    return [{ ...EMPTY_PARAM }];
  }
  return types.map((param) => ({ ...EMPTY_PARAM, ...param }));
}

export function TemplateForm({
  open,
  onOpenChange,
  template,
  onSubmit,
  error = null,
  isLoading = false,
}: TemplateFormProps) {
  const f = useAppContent().plateforme.templates.form;
  const [nom, setNom] = useState(template?.nom ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [params, setParams] = useState<DefinitionTypeParametre[]>(cloneParams(template?.typesParametres));
  const [valeursRawByIndex, setValeursRawByIndex] = useState<Record<number, string>>({});

  // `open: false` au départ : une première ouverture initialise aussi le formulaire.
  const [synced, setSynced] = useState({ open: false, template });
  if (open !== synced.open || template !== synced.template) {
    setSynced({ open, template });
    if (open) resetForm();
  }

  function resetForm() {
    setNom(template?.nom ?? "");
    setDescription(template?.description ?? "");
    const nextParams = cloneParams(template?.typesParametres);
    setParams(nextParams);
    setValeursRawByIndex(
      Object.fromEntries(
        nextParams.map((param, index) => [
          index,
          formatTemplateValeursAutorisees(param.valeursAutorisees),
        ]),
      ),
    );
  }

  const mobileMapping = useMemo(
    () => resolveTemplateMobileMappings(params),
    [params],
  );

  function addParam() {
    setParams((current) => [...current, { ...EMPTY_PARAM }]);
  }

  function removeParam(index: number) {
    setParams((current) => current.filter((_, i) => i !== index));
    setValeursRawByIndex((current) => {
      const next: Record<number, string> = {};
      Object.entries(current).forEach(([key, value]) => {
        const i = Number(key);
        if (i < index) {
          next[i] = value;
        } else if (i > index) {
          next[i - 1] = value;
        }
      });
      return next;
    });
  }

  function updateParam(index: number, field: keyof DefinitionTypeParametre, value: unknown) {
    setParams((current) =>
      current.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function updateValeursRaw(index: number, raw: string) {
    setValeursRawByIndex((current) => ({ ...current, [index]: raw }));
    updateParam(index, "valeursAutorisees", parseTemplateValeursAutorisees(raw));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      nom,
      description: description || undefined,
      typesParametres: params
        .filter((param) => param.nom.trim())
        .map(({ nom: paramNom, type, obligatoire, unite, capteurMobileId, valeursAutorisees }) => ({
          nom: paramNom.trim(),
          type,
          obligatoire,
          ...(unite?.trim() ? { unite: unite.trim() } : {}),
          ...(capteurMobileId?.trim() ? { capteurMobileId: capteurMobileId.trim() } : {}),
          ...(type === TypeParametre.CHAINE && valeursAutorisees?.length
            ? { valeursAutorisees }
            : {}),
        })),
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{template ? f.editTitle : f.createTitle}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tpl-nom">{f.name}</Label>
            <Input
              id="tpl-nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tpl-desc">{f.description}</Label>
            <Textarea
              id="tpl-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{f.parameters}</Label>
              <Button type="button" variant="outline" size="sm" onClick={addParam}>
                <Plus className="size-4 mr-1" aria-hidden />
                {f.addParameter}
              </Button>
            </div>
            {params.map((param, index) => (
              <div
                key={index}
                className="space-y-2 p-3 rounded-lg border bg-muted/30"
              >
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
                  <Input
                    placeholder={f.paramName}
                    value={param.nom}
                    onChange={(e) => updateParam(index, "nom", e.target.value)}
                  />
                  <Select
                    value={param.type}
                    onValueChange={(value) => {
                      if (!value) {
                        return;
                      }
                      updateParam(index, "type", value as TypeParametre);
                      if (value !== TypeParametre.CHAINE) {
                        updateParam(index, "valeursAutorisees", undefined);
                        setValeursRawByIndex((current) => {
                          const next = { ...current };
                          delete next[index];
                          return next;
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={TypeParametre.NUMERIQUE}>{f.types.numeric}</SelectItem>
                      <SelectItem value={TypeParametre.GEOSPATIAL}>{f.types.geospatial}</SelectItem>
                      <SelectItem value={TypeParametre.CHAINE}>{f.types.string}</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`oblig-${index}`}
                      checked={param.obligatoire}
                      onCheckedChange={(value) => updateParam(index, "obligatoire", value === true)}
                    />
                    <Label htmlFor={`oblig-${index}`} className="text-xs">
                      {f.required}
                    </Label>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeParam(index)}
                    disabled={params.length <= 1}
                    aria-label={f.removeParameter}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                {param.type === TypeParametre.NUMERIQUE && (
                  <Input
                    placeholder={f.unitPlaceholder}
                    value={param.unite ?? ""}
                    onChange={(e) => updateParam(index, "unite", e.target.value || undefined)}
                  />
                )}

                <div className="space-y-1.5 pt-1 border-t border-border/60">
                  <Label htmlFor={`capteur-${index}`} className="text-xs">
                    {f.mobileSensorId}
                  </Label>
                  <select
                    id={`capteur-${index}`}
                    value={param.capteurMobileId ?? ""}
                    onChange={(event) =>
                      updateParam(index, "capteurMobileId", event.target.value || undefined)
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                  >
                    <option value="">{f.mobileSensorAuto}</option>
                    {[...MOBILE_CATALOG_SENSOR_IDS].sort().map((sensorId) => (
                      <option key={sensorId} value={sensorId}>
                        {sensorId}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">{f.mobileSensorIdHint}</p>
                </div>

                {param.type === TypeParametre.CHAINE && (
                  <div className="space-y-1.5">
                    <Label htmlFor={`valeurs-${index}`} className="text-xs">
                      {f.allowedValuesLabel}
                    </Label>
                    <Input
                      id={`valeurs-${index}`}
                      placeholder={f.allowedValuesPlaceholder}
                      value={valeursRawByIndex[index] ?? formatTemplateValeursAutorisees(param.valeursAutorisees)}
                      onChange={(e) => updateValeursRaw(index, e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground">{f.allowedValuesHint}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <TemplateMobileMappingPreview mapping={mobileMapping} />

          <ActionError message={error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {f.cancel}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
              {template ? f.save : f.create}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default TemplateForm;
