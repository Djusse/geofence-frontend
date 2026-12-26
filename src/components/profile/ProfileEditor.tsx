"use client";

/**
 * ProfileEditor — personal information editing.
 * Requirements: 9.1, 9.2, 15.1
 */

import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Save, User } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";
import { useAppContent } from "@/hooks/useAppContent";

export function ProfileEditor() {
  const pe = useAppContent().profile.editor;
  const { utilisateur } = useAuth();
  const dispatch = useAppDispatch();

  const [prenom, setPrenom] = useState(utilisateur?.prenom ?? "");
  const [nom, setNom] = useState(utilisateur?.nom ?? "");
  const [nouvelEmail, setNouvelEmail] = useState("");
  const [motDePasseEmail, setMotDePasseEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  if (!utilisateur) return null;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setErreur(null);
    setMessage(null);
    try {
      const updated = await profileService.mettreAJourProfil(
        { prenom, nom },
        utilisateur
      );
      dispatch(mettreAJourUtilisateur(updated));
      setMessage(pe.updated);
    } catch (err) {
      setErreur(err instanceof Error ? err.message : pe.updateError);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!nouvelEmail || !motDePasseEmail) {
      setErreur(pe.emailPasswordRequired);
      return;
    }
    setIsSaving(true);
    setErreur(null);
    setMessage(null);
    try {
      await profileService.changerEmail({
        nouvelEmail,
        motDePasse: motDePasseEmail,
      });
      if (utilisateur) dispatch(mettreAJourUtilisateur({ ...utilisateur, email: nouvelEmail.trim().toLowerCase() }));
      setMessage(pe.emailConfirmationSent);
      setNouvelEmail("");
      setMotDePasseEmail("");
    } catch (err) {
      setErreur(err instanceof Error ? err.message : pe.emailChangeError);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card className="overflow-visible">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="size-5 text-primary" aria-hidden />
          {pe.title}
        </CardTitle>
        <CardDescription>{pe.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {(message || erreur) && (
          <Alert
            variant={erreur ? "destructive" : "default"}
            className={!erreur ? "border-gf-success/30 bg-gf-success-muted text-gf-success" : undefined}
          >
            {!erreur && <CheckCircle2 aria-hidden />}
            <AlertDescription>{erreur ?? message}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={(e) => void handleSaveProfile(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="prenom">{pe.firstName}</Label>
              <Input
                id="prenom"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nom">{pe.lastName}</Label>
              <Input
                id="nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email-actuel">{pe.currentEmail}</Label>
            <Input
              id="email-actuel"
              value={utilisateur.email}
              disabled
              className="bg-muted/60"
            />
          </div>
          <Button type="submit" disabled={isSaving} className="gap-1.5">
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            {pe.save}
          </Button>
        </form>

        <Separator />

        <div className="space-y-4">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="size-4 text-primary" aria-hidden />
              {pe.changeEmailTitle}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{pe.changeEmailDesc}</p>
          </div>

          <form onSubmit={(e) => void handleChangeEmail(e)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nouvel-email">{pe.newEmail}</Label>
              <Input
                id="nouvel-email"
                type="email"
                placeholder={pe.newEmailPlaceholder}
                value={nouvelEmail}
                onChange={(e) => setNouvelEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mdp-email">{pe.currentPassword}</Label>
              <Input
                id="mdp-email"
                type="password"
                value={motDePasseEmail}
                onChange={(e) => setMotDePasseEmail(e.target.value)}
              />
            </div>
            <Button type="submit" variant="outline" disabled={isSaving}>
              {pe.requestChange}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

export default ProfileEditor;
