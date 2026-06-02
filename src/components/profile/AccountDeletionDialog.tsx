"use client";

/**
 * AccountDeletionDialog — two-step account deletion with password confirmation.
 * Requirements: 9.7, 9.8, 15.3
 */

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import profileService from "@/lib/profile-service";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export function AccountDeletionDialog() {
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [confirme, setConfirme] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  function reset() {
    setStep(1);
    setConfirme(false);
    setMotDePasse("");
    setErreur(null);
  }

  async function handleDelete() {
    if (!motDePasse) {
      setErreur("Mot de passe requis.");
      return;
    }
    setIsDeleting(true);
    setErreur(null);
    try {
      await profileService.supprimerCompte(motDePasse);
      await logout();
      router.push("/");
    } catch (err) {
      setErreur(
        err instanceof Error ? err.message : "Suppression impossible."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Card className="overflow-visible border-destructive/30 bg-destructive/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="size-5" aria-hidden />
          Zone de danger
        </CardTitle>
        <CardDescription>
          La suppression de votre compte est irréversible. Toutes vos données
          seront définitivement effacées conformément à notre politique de
          rétention.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="destructive"
          size="sm"
          className="gap-1.5"
          onClick={() => setOpen(true)}
        >
          <Trash2 className="size-4" aria-hidden />
          Supprimer mon compte
        </Button>

        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) reset();
          }}
        >
          <DialogContent>
            {step === 1 ? (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="size-5 text-destructive" aria-hidden />
                    Supprimer votre compte ?
                  </DialogTitle>
                  <DialogDescription>
                    Cette action est <strong>irréversible</strong>. Vous perdrez
                    l&apos;accès à tous vos objets surveillés, paramètres,
                    historiques de mesures et alertes. Les données seront
                    supprimées sous 30 jours.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-start gap-2 py-2">
                  <Checkbox
                    id="confirm-delete"
                    checked={confirme}
                    onCheckedChange={(v) => setConfirme(v === true)}
                  />
                  <Label
                    htmlFor="confirm-delete"
                    className="text-sm leading-snug cursor-pointer"
                  >
                    Je comprends que cette action est définitive et ne peut pas
                    être annulée.
                  </Label>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Annuler
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={!confirme}
                    onClick={() => setStep(2)}
                  >
                    Continuer
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>Confirmer avec votre mot de passe</DialogTitle>
                  <DialogDescription>
                    Saisissez votre mot de passe pour confirmer la suppression
                    définitive de votre compte.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-2">
                  <Label htmlFor="mdp-delete">Mot de passe</Label>
                  <Input
                    id="mdp-delete"
                    type="password"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    autoComplete="current-password"
                  />
                  {erreur && (
                    <p className="text-sm text-destructive" role="alert">
                      {erreur}
                    </p>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Retour
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={isDeleting}
                    onClick={() => void handleDelete()}
                  >
                    {isDeleting ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    ) : (
                      "Supprimer définitivement"
                    )}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

export default AccountDeletionDialog;
