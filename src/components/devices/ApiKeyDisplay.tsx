"use client";

/**
 * ApiKeyDisplay — secure API key reveal, copy, and regeneration.
 * Requirements: 7.3, 7.5, 13.2
 */

import { useState } from "react";
import { CheckCircle2, Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiKeyRegenerateDialog } from "./ApiKeyRegenerateDialog";

export interface ApiKeyDisplayProps {
  cleApi: string;
  onRegenerate?: () => Promise<void>;
  isRegenerating?: boolean;
}

export function ApiKeyDisplay({
  cleApi,
  onRegenerate,
  isRegenerating = false,
}: ApiKeyDisplayProps) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  function copyKey() {
    void navigator.clipboard.writeText(cleApi).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleRegenerate() {
    if (!onRegenerate) return;
    await onRegenerate();
    setDialogOpen(false);
    setVisible(true);
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Clé API</CardTitle>
          <CardDescription className="text-xs">
            Utilisez cette clé pour authentifier les envois de mesures depuis votre
            capteur. Ne la partagez jamais publiquement.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/50 font-mono text-xs">
            <span className="flex-1 truncate" aria-live="polite">
              {visible ? cleApi : "•".repeat(Math.min(cleApi.length, 40))}
            </span>
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="text-muted-foreground hover:text-foreground p-1"
              aria-label={visible ? "Masquer la clé" : "Afficher la clé"}
            >
              {visible ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
            <button
              type="button"
              onClick={copyKey}
              className="text-muted-foreground hover:text-foreground p-1"
              aria-label="Copier la clé"
            >
              {copied ? (
                <CheckCircle2 className="size-4 text-emerald-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </div>

          {onRegenerate && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setDialogOpen(true)}
              disabled={isRegenerating}
            >
              <RefreshCw
                className={cnIcon(isRegenerating)}
                aria-hidden
              />
              Régénérer la clé
            </Button>
          )}
        </CardContent>
      </Card>

      {onRegenerate && (
        <ApiKeyRegenerateDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onConfirm={handleRegenerate}
          isLoading={isRegenerating}
        />
      )}
    </>
  );
}

function cnIcon(spin: boolean) {
  return spin ? "size-4 animate-spin" : "size-4";
}

export default ApiKeyDisplay;
