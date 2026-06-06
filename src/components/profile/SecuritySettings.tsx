"use client";

/**
 * SecuritySettings — login history and session management.
 * Requirements: 9.4, 9.5, 15.2
 */

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, LogOut, Monitor, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import profileService from "@/lib/profile-service";
import type { EntreeHistoriqueConnexion } from "@/types/auth";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export function SecuritySettings() {
  const sec = useAppContent().profile.security;
  const { locale } = useI18n();
  const [sessions, setSessions] = useState<EntreeHistoriqueConnexion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void profileService.obtenirHistoriqueConnexions().then((data) => {
      setSessions(data);
      setIsLoading(false);
    });
  }, []);

  async function handleDisconnectOthers() {
    setIsDisconnecting(true);
    setMessage(null);
    try {
      await profileService.deconnecterAutresSessions();
      setSessions((prev) =>
        prev.map((s) => ({ ...s, estSessionActive: s.id === "sess-1" }))
      );
      setMessage(sec.sessionsDisconnected);
    } finally {
      setIsDisconnecting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-visible">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="size-5 text-primary" aria-hidden />
            {sec.sessionsTitle}
          </CardTitle>
          <CardDescription>{sec.sessionsDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <Alert className="border-gf-success/30 bg-gf-success-muted text-gf-success">
              <CheckCircle2 aria-hidden />
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          <Button
            variant="outline"
            className="gap-1.5"
            onClick={() => void handleDisconnectOthers()}
            disabled={isDisconnecting}
          >
            {isDisconnecting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <LogOut className="size-4" aria-hidden />
            )}
            {sec.disconnectOthers}
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-visible">
        <CardHeader>
          <CardTitle>{sec.loginHistory}</CardTitle>
          <CardDescription>{sec.loginHistoryDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {sec.loadingHistory}
            </div>
          ) : sessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {sec.noSessions}
            </p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/20 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Monitor className="size-5" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium">{session.appareil}</p>
                    <p className="text-sm text-muted-foreground">
                      {session.adresseIp}
                      {session.localisationApproximative &&
                        ` · ${session.localisationApproximative}`}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(session.connectedAt).toLocaleString(toIntlLocale(locale), {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>
                {session.estSessionActive && (
                  <Badge className="w-fit shrink-0 bg-primary/10 text-primary hover:bg-primary/10">
                    {sec.currentSession}
                  </Badge>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default SecuritySettings;
