"use client";

/**
 * PasswordChangeForm — change password with current password verification.
 * Requirements: 9.3, 15.1
 */

import { useState } from "react";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import profileService from "@/lib/profile-service";
import { useAppContent } from "@/hooks/useAppContent";
import { useAuth } from "@/hooks/useAuth";

export function PasswordChangeForm() {
  const pw = useAppContent().profile.password;
  const { isSuperAdmin } = useAuth();
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (nouveau !== confirmation) {
      setErreur(pw.mismatch);
      return;
    }
    if (nouveau.length < 8) {
      setErreur(pw.minLength);
      return;
    }
    setIsSaving(true);
    setErreur(null);
    setMessage(null);
    try {
      await profileService.changerMotDePasse({
        motDePasseActuel: actuel,
        nouveauMotDePasse: nouveau,
        confirmationMotDePasse: confirmation,
      });
      setMessage(pw.success);
      setActuel("");
      setNouveau("");
      setConfirmation("");
    } catch (err) {
      setErreur(
        err instanceof Error ? err.message : pw.error
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isSuperAdmin) return null;

  return (
    <Card className="overflow-visible lg:sticky lg:top-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-5 text-primary" aria-hidden />
          {pw.title}
        </CardTitle>
        <CardDescription>{pw.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {(message || erreur) && (
            <Alert
              variant={erreur ? "destructive" : "default"}
              className={!erreur ? "border-gf-success/30 bg-gf-success-muted text-gf-success" : undefined}
            >
              {!erreur && <CheckCircle2 aria-hidden />}
              <AlertDescription>{erreur ?? message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="mdp-actuel">{pw.current}</Label>
            <Input
              id="mdp-actuel"
              type="password"
              value={actuel}
              onChange={(e) => setActuel(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mdp-nouveau">{pw.new}</Label>
            <Input
              id="mdp-nouveau"
              type="password"
              value={nouveau}
              onChange={(e) => setNouveau(e.target.value)}
              required
              autoComplete="new-password"
            />
            <p className="text-xs text-muted-foreground">
              {pw.minHint}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mdp-confirm">{pw.confirm}</Label>
            <Input
              id="mdp-confirm"
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <Button type="submit" disabled={isSaving} className="w-full gap-1.5">
            {isSaving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {pw.submit}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default PasswordChangeForm;
