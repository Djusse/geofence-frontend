"use client";

/**
 * HardwareDeviceForm — association d'un dispositif physique via sa clé
 * d'activation imprimée sur l'étiquette du boîtier.
 *
 * La clé est un identifiant unique du boîtier (ex : GF-XXXX-XXXX-XXXX).
 * Elle est envoyée au backend via PATCH /v1/objets/{objetId}/appareil.
 */

import { tr } from "@/i18n/tr";
import { useState } from "react";
import { Cpu, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Appareil } from "@/types/objects";

export interface HardwareDeviceFormProps {
  objetId: string;
  /** Appareil actuel si déjà associé (mode édition depuis l'onglet Appareil). */
  appareil?: Appareil | null;
  onSuccess: (appareil: Appareil) => void;
  onModifierAppareil: (objetId: string, payload: {
    typeAppareil: "hardware_sensor";
    cleActivation: string;
  }) => Promise<Appareil>;
  disabled?: boolean;
}

export function HardwareDeviceForm({
  objetId,
  appareil,
  onSuccess,
  onModifierAppareil,
  disabled = false,
}: HardwareDeviceFormProps) {
  const isAssociated = appareil?.typeAppareil === "hardware_sensor";
  const currentKey = isAssociated
    ? (appareil?.nom ?? "").replace(/^Boîtier — /, "")
    : "";

  const [cleActivation, setCleActivation] = useState(currentKey);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = cleActivation.trim();
    if (!trimmed) {
      setError(tr("La clé d'activation est requise."));
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const updated = await onModifierAppareil(objetId, {
        typeAppareil: "hardware_sensor",
        cleActivation: trimmed,
      });
      setSuccess(true);
      onSuccess(updated);
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setError(
        apiErr?.response?.data?.message ??
          tr("Impossible d'associer le dispositif. Vérifiez la clé et réessayez.")
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
            <Cpu className="size-5 text-muted-foreground" aria-hidden />
          </div>
          <div>
            <CardTitle className="text-sm">
              {isAssociated ? tr("Modifier le dispositif physique") : tr("Associer un dispositif physique")}
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              {tr("Saisissez la clé d'activation imprimée sur l'étiquette de votre boîtier.")}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {/* Clé actuelle si déjà associé */}
          {isAssociated && currentKey && (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs">
              <CheckCircle2 className="size-3.5 text-green-600 shrink-0" aria-hidden />
              <span className="text-muted-foreground">{tr("Dispositif actuel :")}</span>
              <code className="font-mono font-medium">{currentKey}</code>
            </div>
          )}

          {/* Champ de saisie */}
          <div className="space-y-1.5">
            <Label htmlFor="cle-activation" className="text-sm">
              {tr("Clé d'activation ")}<span className="text-destructive">*</span>
            </Label>
            <Input
              id="cle-activation"
              placeholder={tr("Ex : GF-XXXX-XXXX-XXXX")}
              value={cleActivation}
              onChange={(e) => {
                setCleActivation(e.target.value);
                setError(null);
                setSuccess(false);
              }}
              disabled={isLoading || disabled}
              className={cn(
                "font-mono",
                error && "border-destructive focus-visible:ring-destructive"
              )}
              autoComplete="off"
              spellCheck={false}
            />
            <p className="text-xs text-muted-foreground">
              {tr("Clé unique imprimée sur l'étiquette de votre boîtier ou sonde.")}
            </p>
          </div>

          {/* Erreur */}
          {error && (
            <Alert variant="destructive" className="py-2">
              <AlertTriangle className="size-4" aria-hidden />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {/* Succès */}
          {success && (
            <Alert className="border-green-500/40 bg-green-500/5 py-2">
              <CheckCircle2 className="size-4 text-green-600" aria-hidden />
              <AlertDescription className="text-xs text-green-700 dark:text-green-400">
                {tr("Dispositif associé avec succès.")}
              </AlertDescription>
            </Alert>
          )}

          {/* Bouton */}
          <Button
            type="submit"
            disabled={isLoading || disabled || !cleActivation.trim()}
            className="w-full sm:w-auto gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {tr("Association en cours…")}
              </>
            ) : (
              <>
                <Cpu className="size-4" aria-hidden />
                {isAssociated ? tr("Modifier le dispositif") : tr("Associer le dispositif")}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default HardwareDeviceForm;
