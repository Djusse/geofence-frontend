"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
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
import type { ModeleObjet, DefinitionTypeParametre } from "@/types/objects";
import { TypeParametre } from "@/types/objects";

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
}

const EMPTY_PARAM: DefinitionTypeParametre = {
  nom: "",
  type: TypeParametre.NUMERIQUE,
  obligatoire: true,
};

export function TemplateForm({
  open,
  onOpenChange,
  template,
  onSubmit,
  isLoading = false,
}: TemplateFormProps) {
  const f = useAppContent().plateforme.templates.form;
  const [nom, setNom] = useState(template?.nom ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [params, setParams] = useState<DefinitionTypeParametre[]>(
    template?.typesParametres?.length
      ? [...template.typesParametres]
      : [{ ...EMPTY_PARAM }]
  );

  function addParam() {
    setParams((p) => [...p, { ...EMPTY_PARAM }]);
  }

  function removeParam(index: number) {
    setParams((p) => p.filter((_, i) => i !== index));
  }

  function updateParam(index: number, field: keyof DefinitionTypeParametre, value: unknown) {
    setParams((p) =>
      p.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSubmit({
      nom,
      description: description || undefined,
      typesParametres: params.filter((p) => p.nom.trim()),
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
                className="grid gap-2 p-3 rounded-lg border bg-muted/30 sm:grid-cols-[1fr_auto_auto_auto]"
              >
                <Input
                  placeholder={f.paramName}
                  value={param.nom}
                  onChange={(e) => updateParam(index, "nom", e.target.value)}
                />
                <Select
                  value={param.type}
                  onValueChange={(v) => v && updateParam(index, "type", v as TypeParametre)}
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
                    onCheckedChange={(v) => updateParam(index, "obligatoire", v === true)}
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
            ))}
          </div>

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
