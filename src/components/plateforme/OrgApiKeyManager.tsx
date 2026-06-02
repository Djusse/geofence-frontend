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
import plateformeService from "@/lib/plateforme-service";
import type { CleApiPlateforme } from "@/types/admin";

export interface OrgApiKeyManagerProps {
  cles: CleApiPlateforme[];
  onClesChange: (cles: CleApiPlateforme[]) => void;
}

export function OrgApiKeyManager({ cles, onClesChange }: OrgApiKeyManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [nom, setNom] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [nouvelleCle, setNouvelleCle] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const created = await plateformeService.genererCleApi(nom);
      onClesChange([created, ...cles]);
      if (created.cleComplete) {
        setNouvelleCle(created.cleComplete);
      }
      setNom("");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm("Révoquer cette clé ? Les intégrations l'utilisant cesseront de fonctionner.")) {
      return;
    }
    await plateformeService.revoquerCleApi(id);
    onClesChange(
      cles.map((k) =>
        k.id === id ? { ...k, estActive: false, revokedAt: new Date().toISOString() } : k
      )
    );
  }

  function copyCle() {
    if (!nouvelleCle) return;
    void navigator.clipboard.writeText(nouvelleCle).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1.5" onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" aria-hidden />
          Générer une clé
        </Button>
      </div>

      {nouvelleCle && (
        <Card className="border-primary/50 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-primary">
              Clé générée — copiez-la maintenant
            </CardTitle>
            <CardDescription className="text-xs">
              Cette clé ne sera plus affichée en entier après fermeture.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <code className="flex-1 text-xs bg-muted p-2 rounded truncate font-mono">
              {nouvelleCle}
            </code>
            <Button variant="outline" size="icon-sm" onClick={copyCle} aria-label="Copier">
              {copied ? (
                <CheckCircle2 className="size-4 text-emerald-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setNouvelleCle(null)}>
              Fermer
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
                    Créée le {new Date(cle.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant={cle.estActive ? "default" : "secondary"}>
                  {cle.estActive ? "Active" : "Révoquée"}
                </Badge>
                {cle.estActive && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => void handleRevoke(cle.id)}
                    aria-label="Révoquer"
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
            <DialogTitle>Nouvelle clé API plateforme</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleGenerate(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="key-nom">Nom de la clé</Label>
              <Input
                id="key-nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex. Intégration ERP"
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="size-4 animate-spin mr-2" aria-hidden />}
                Générer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default OrgApiKeyManager;
