"use client";

import { useState } from "react";
import { Globe, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ParameterBadge } from "@/components/objects/ParameterBadge";
import { useAppContent } from "@/hooks/useAppContent";
import { TemplateForm } from "./TemplateForm";
import plateformeService from "@/lib/plateforme-service";
import type { ModeleObjet } from "@/types/objects";

export interface TemplateManagerProps {
  templates: ModeleObjet[];
  onTemplatesChange: (templates: ModeleObjet[]) => void;
}

export function TemplateManager({ templates, onTemplatesChange }: TemplateManagerProps) {
  const t = useAppContent().plateforme.templates;
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ModeleObjet | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(data: {
    nom: string;
    description?: string;
    typesParametres: ModeleObjet["typesParametres"];
  }) {
    setIsLoading(true);
    try {
      if (editing) {
        const updated = await plateformeService.modifierTemplate(editing.id, data);
        onTemplatesChange(templates.map((tpl) => (tpl.id === updated.id ? updated : tpl)));
      } else {
        const created = await plateformeService.creerTemplate(data);
        onTemplatesChange([...templates, created]);
      }
      setFormOpen(false);
      setEditing(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t.deleteConfirm)) {
      return;
    }
    await plateformeService.supprimerTemplate(id);
    onTemplatesChange(templates.filter((tpl) => tpl.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{t.summary(templates.length)}</p>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="size-4" aria-hidden />
          {t.create}
        </Button>
      </div>

      {templates.length === 0 ? (
        <Card className="py-12 text-center text-muted-foreground">
          <Globe className="size-10 mx-auto mb-3 opacity-40" aria-hidden />
          <p className="text-sm">{t.empty}</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((tpl) => (
            <Card key={tpl.id}>
              <CardHeader className="pb-2 flex flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{tpl.nom}</CardTitle>
                  {tpl.description && (
                    <p className="text-xs text-muted-foreground mt-1">{tpl.description}</p>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      setEditing(tpl);
                      setFormOpen(true);
                    }}
                    aria-label={t.edit}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void handleDelete(tpl.id)}
                    aria-label={t.delete}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-2">
                  {t.parameters(tpl.typesParametres.length)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {tpl.typesParametres.map((p) => (
                    <div key={p.nom} className="flex items-center gap-1">
                      <ParameterBadge type={p.type} />
                      <span className="text-xs">{p.nom}</span>
                      {p.obligatoire && (
                        <Badge variant="outline" className="text-[10px] px-1">
                          {t.requiredShort}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <TemplateForm
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
        template={editing}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  );
}

export default TemplateManager;
