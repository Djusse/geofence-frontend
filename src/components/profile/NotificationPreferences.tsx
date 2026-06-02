"use client";

/**
 * NotificationPreferences — email alerts and daily summary toggles.
 * Requirements: 9.6, 15.1
 */

import { useState } from "react";
import { Bell, Mail, Newspaper } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";

export function NotificationPreferences() {
  const { utilisateur } = useAuth();
  const dispatch = useAppDispatch();

  const [emailNotif, setEmailNotif] = useState(
    utilisateur?.preferences.notificationsEmail ?? true
  );
  const [resumeJournalier, setResumeJournalier] = useState(
    utilisateur?.preferences.resumeJournalier ?? false
  );

  if (!utilisateur) return null;

  async function updatePref(
    key: "notificationsEmail" | "resumeJournalier",
    value: boolean
  ) {
    if (!utilisateur) return;
    try {
      const prefs = await profileService.mettreAJourPreferences(
        { [key]: value },
        utilisateur.preferences
      );
      dispatch(
        mettreAJourUtilisateur({
          ...utilisateur,
          preferences: { ...utilisateur.preferences, ...prefs },
        })
      );
    } catch {
      dispatch(
        mettreAJourUtilisateur({
          ...utilisateur,
          preferences: {
            ...utilisateur.preferences,
            [key]: value,
          },
        })
      );
    }
  }

  return (
    <Card className="overflow-visible max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="size-5 text-primary" aria-hidden />
          Notifications
        </CardTitle>
        <CardDescription>
          Configurez comment vous souhaitez être alerté.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-0">
        <div className="flex items-start justify-between gap-4 py-4">
          <div className="flex gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mail className="size-4" aria-hidden />
            </div>
            <div>
              <Label htmlFor="notif-email" className="text-base font-medium">
                Alertes par email
              </Label>
              <p className="mt-1 text-sm text-muted-foreground">
                Recevoir un email lors du déclenchement d&apos;une alerte.
              </p>
            </div>
          </div>
          <Switch
            id="notif-email"
            checked={emailNotif}
            onCheckedChange={(v) => {
              setEmailNotif(v);
              void updatePref("notificationsEmail", v);
            }}
            className="shrink-0"
          />
        </div>

        <Separator />

        <div className="flex items-start justify-between gap-4 py-4">
          <div className="flex gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Newspaper className="size-4" aria-hidden />
            </div>
            <div>
              <Label htmlFor="resume-jour" className="text-base font-medium">
                Résumé journalier
              </Label>
              <p className="mt-1 text-sm text-muted-foreground">
                Recevoir un récapitulatif quotidien de l&apos;activité.
              </p>
            </div>
          </div>
          <Switch
            id="resume-jour"
            checked={resumeJournalier}
            onCheckedChange={(v) => {
              setResumeJournalier(v);
              void updatePref("resumeJournalier", v);
            }}
            className="shrink-0"
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default NotificationPreferences;
