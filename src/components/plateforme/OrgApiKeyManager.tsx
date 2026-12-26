"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Key, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useConfirm } from "@/contexts/ConfirmProvider";
import { useI18n } from "@/contexts/I18nProvider";
import { useAppContent } from "@/hooks/useAppContent";
import { ActionError } from "@/components/api/ActionError";
import { useAction } from "@/hooks/useAction";
import { copyText } from "@/lib/clipboard";
import { toIntlLocale } from "@/lib/locale-format";
import plateformeService from "@/lib/plateforme-service";
import type { CleApiPlateforme } from "@/types/admin";

export interface OrgApiKeyManagerProps {
  cles: CleApiPlateforme[];
  onClesChange: (cles: CleApiPlateforme[]) => void;
}

export function OrgApiKeyManager({ cles, onClesChange }: OrgApiKeyManagerProps) {
  const t = useAppContent().plateforme.apiKeys;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const { confirm } = useConfirm();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [nom, setNom] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [nouvelleCle, setNouvelleCle] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { error, run, clear } = useAction();

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    await run(async () => {
      const created = await plateformeService.genererCleApi(nom);
      onClesChange([created, ...cles]);
      if (created.cleComplete) {
        setNouvelleCle(created.cleComplete);
      }
      setNom("");
      // La clé n'est montrée qu'une fois : la boîte de dialogue ne doit pas la masquer.
      setDialogOpen(false);
    });
    setIsLoading(false);
  }

  async function handleRevoke(id: string, nomCle: string) {
    const ok = await confirm({
      title: t.revokeTitle,
      description: t.revokeDesc(nomCle),
      confirmLabel: t.revokeConfirm,
      variant: "destructive",
    });
    if (!ok) return;

    setIsRevoking(true);
    await run(async () => {
      await plateformeService.revoquerCleApi(id);
      onClesChange(
        cles.map((k) =>
          k.id === id ? { ...k, estActive: false, revokedAt: new Date().toISOString() } : k
        )
      );
    });
    setIsRevoking(false);
  }

  function copyCle() {
    if (!nouvelleCle) return;
    void copyText(nouvelleCle).then((ok) => {
      if (!ok) return;
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1.5" onClick={() => {
            clear();
            setDialogOpen(true);
          }}>
          <Plus className="size-4" aria-hidden />
          {t.generate}
        </Button>
      </div>

      {!dialogOpen && <ActionError message={error} />}

      {nouvelleCle && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-primary">{t.generatedTitle}</CardTitle>
            <CardDescription className="text-xs">{t.generatedDesc}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-muted p-2 rounded break-all font-mono">
              {nouvelleCle}
            </code>
            <Button variant="outline" size="icon-sm" onClick={copyCle} aria-label={t.copyAria}>
              {copied ? (
                <CheckCircle2 className="size-4 text-[#f35704]" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setNouvelleCle(null)}>
              {t.close}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {cles.map((cle) => (
          <Card key={cle.id}>
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Key className="size-5 text-muted-foreground shrink-0" aria-hidden />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{cle.nom}</p>
                  <p className="font-mono text-xs text-muted-foreground">{cle.clePartielle}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {t.createdOn(new Date(cle.createdAt).toLocaleDateString(intl))}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={cle.estActive ? "default" : "secondary"}>
                  {cle.estActive ? t.status.active : t.status.revoked}
                </Badge>
                {cle.estActive && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void handleRevoke(cle.id, cle.nom)}
                    disabled={isRevoking}
                    aria-label={t.revokeAria}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.dialogTitle}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleGenerate(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="key-nom">{t.nameLabel}</Label>
              <Input
                id="key-nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder={t.namePlaceholder}
                required
              />
            </div>
            <ActionError message={error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                {t.cancel}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
                {t.generateAction}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default OrgApiKeyManager;
