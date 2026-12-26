"use client";

import { tr } from "@/i18n/tr";
import { useState } from "react";
import { Globe, Pencil, Plus, Trash2, Copy, CheckCircle2, Webhook, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ParameterBadge } from "@/components/objects/ParameterBadge";
import { useAppContent } from "@/hooks/useAppContent";
import { ActionError } from "@/components/api/ActionError";
import { useAction } from "@/hooks/useAction";
import { copyText } from "@/lib/clipboard";
import { useConfirm } from "@/contexts/ConfirmProvider";
import { TemplateForm } from "./TemplateForm";
import { TemplateMobileMappingPreview } from "./TemplateMobileMappingPreview";
import plateformeService from "@/lib/plateforme-service";
import { resolveTemplateMobileMappings } from "@/lib/template-mobile-mapping";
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
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { error, run, clear } = useAction();
  const { confirm } = useConfirm();

  const handleCopyId = async (id: string) => {
    if (!(await copyText(id))) return;
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  async function handleSubmit(data: {
    nom: string;
    description?: string;
    typesParametres: ModeleObjet["typesParametres"];
  }) {
    setIsLoading(true);
    await run(async () => {
      if (editing) {
        const updated = await plateformeService.modifierTemplate(editing.id, data);
        onTemplatesChange(templates.map((tpl) => (tpl.id === updated.id ? updated : tpl)));
      } else {
        const created = await plateformeService.creerTemplate(data);
        onTemplatesChange([...templates, created]);
      }
      setFormOpen(false);
      setEditing(null);
    });
    setIsLoading(false);
  }

  async function handleDelete(id: string) {
    const ok = await confirm({ title: t.delete, description: t.deleteConfirm, confirmLabel: t.delete, variant: "destructive" });
    if (!ok) return;
    await run(async () => {
      await plateformeService.supprimerTemplate(id);
      onTemplatesChange(templates.filter((tpl) => tpl.id !== id));
    });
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

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex gap-4 items-start">
        <div className="mt-1 shrink-0 p-2 rounded-full bg-primary/10">
          <Code2 className="size-5 text-primary" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-semibold text-sm">{t.b2bIntegrationTitle}</h3>
          <p className="text-sm text-muted-foreground">{t.b2bIntegrationDescription}</p>
          <a href="/documentation-api" target="_blank" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline mt-2">
            {t.b2bIntegrationDocLink} <Webhook className="size-3" />
          </a>
        </div>
      </div>

      {!formOpen && <ActionError message={error} />}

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
                <div className="mb-4 flex items-center gap-2 bg-muted/30 p-2 rounded-md border border-border/50">
                  <span className="text-xs font-mono text-muted-foreground truncate" title={tr("UUID du template")}>
                    ID: {tpl.id}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="icon-sm" 
                    className="ml-auto shrink-0 h-6 w-6" 
                    onClick={() => void handleCopyId(tpl.id)}
                    title={tr("Copier l'ID")}
                  >
                    {copiedId === tpl.id ? (
                      <CheckCircle2 className="size-3 text-green-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {t.parameters(tpl.typesParametres.length)}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-3">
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
                <div className="pt-2 border-t border-border/50">
                  <p className="text-[11px] font-medium text-muted-foreground mb-1.5">
                    {t.mobileMapping.cardLabel}
                  </p>
                  <TemplateMobileMappingPreview
                    mapping={resolveTemplateMobileMappings(tpl.typesParametres)}
                    compact
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <TemplateForm
        open={formOpen}
        error={error}
        onOpenChange={(o) => {
          clear();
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
