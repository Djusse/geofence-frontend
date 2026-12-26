"use client";

/**
 * MobileSetupQrCard — QR code d'appairage mobile.
 *
 * L8.4 — le QR n'encode plus la configuration : il ne contient qu'une URL
 * courte et publique (`/v1/config-mobile/{jeton}`). L'application mobile
 * télécharge le payload complet (lien d'envoi, mappings, intervalle imposé)
 * depuis le serveur à partir de cette URL.
 *
 * C'est la correction de fond du défaut « QR lossless » : un payload inline
 * volumineux dépassait la densité scannable et perdait silencieusement des
 * paramètres et l'intervalle. Une URL courte ne peut pas grossir avec le nombre
 * de capteurs.
 *
 * Le payload inline reste utilisé dans un seul cas : quand une URL de mesure
 * locale (LAN) est forcée depuis le navigateur. Le serveur ne peut pas connaître
 * l'IP LAN du poste de développement, donc cette information ne peut voyager que
 * dans le QR lui-même.
 */

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  Download,
  Loader2,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiKeyRegenerateDialog } from "./ApiKeyRegenerateDialog";
import { useAppContent } from "@/hooks/useAppContent";
import { intlLocale, tr } from "@/i18n/tr";
import { USE_MOCKS } from "@/lib/api-client";
import { normalizeTransmissionIntervalSeconds } from "@/lib/device-profiles";
import {
  getDevMeasurementBaseOverride,
  isDevOrLanMeasurementUrl,
  normalizeMeasurementBaseUrl,
  setDevMeasurementBaseOverride,
} from "@/lib/measurement-dev-url";
import { buildMobileQrContent } from "@/lib/mobile-qr-config";
import objectsService, { type JetonConfigMobile } from "@/lib/objects-service";
import {
  TypeParametre,
  type DeviceKind,
  type Parametre,
  type ParametreChaine,
} from "@/types/objects";

/**
 * Rend un intervalle en secondes sous une forme lisible (30 s, 5 min, 2 h).
 * Sert uniquement à l'affichage : la valeur transmise reste en secondes.
 */
function formatInterval(totalSeconds: number): string {
  if (totalSeconds < 60) {
    return `${totalSeconds} s`;
  }
  if (totalSeconds % 3600 === 0) {
    return `${totalSeconds / 3600} h`;
  }
  if (totalSeconds % 60 === 0) {
    return `${totalSeconds / 60} min`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} s`;
}

/** Date lisible dans la langue de l'interface. */
function formatExpiry(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleString(intlLocale(), {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function needsChaineConfiguration(parametre: Parametre): boolean {
  if (parametre.type !== TypeParametre.CHAINE) {
    return false;
  }
  const config = (parametre as ParametreChaine).configuration;
  return !config?.valeursAutorisees?.length;
}

async function enrichParametresForQr(
  objetId: string,
  parametres: Parametre[],
): Promise<Parametre[]> {
  const targets = parametres.filter(needsChaineConfiguration);
  if (targets.length === 0) {
    return parametres;
  }

  const enrichedById = new Map<string, Parametre>();
  await Promise.all(
    targets.map(async (parametre) => {
      try {
        enrichedById.set(parametre.id, await objectsService.obtenirParametre(objetId, parametre.id));
      } catch {
        enrichedById.set(parametre.id, parametre);
      }
    }),
  );

  return parametres.map((parametre) => enrichedById.get(parametre.id) ?? parametre);
}

/** État du jeton d'appairage ; `error` est explicite, jamais un QR vide. */
type TokenState =
  | { status: "loading" }
  | { status: "ready"; token: JetonConfigMobile }
  | { status: "error"; message: string };

export interface MobileSetupQrCardProps {
  objetId: string;
  objetNom: string;
  cleApi: string;
  parametres: Parametre[];
  /** Type du dispositif ciblé ; le QR ne concerne que `mobile_app` (A8). */
  typeAppareil?: DeviceKind;
  /**
   * L6 — intervalle d'envoi imposé par le dispositif, en secondes.
   * Il est porté par le dispositif côté serveur et n'est plus modifiable
   * côté mobile : la carte ne fait que l'afficher.
   */
  transmissionIntervalSeconds: number;
  /**
   * L9.3 — régénération de la clé API depuis cette carte.
   *
   * La vue Particulier n'affiche plus le panneau « clé API » isolé : la
   * régénération doit rester accessible là où l'utilisateur agit vraiment,
   * c'est-à-dire devant le QR d'appairage. Laissée indéfinie, la carte
   * n'affiche simplement pas le bouton (vue opérateur, panneau complet).
   */
  onRegenerateApiKey?: () => Promise<void>;
  /** État de la régénération, piloté par le parent qui porte l'appel réseau. */
  isRegeneratingApiKey?: boolean;
  /** Particulier : seulement le QR code et les trois gestes à faire, sans détail technique. */
  simple?: boolean;
}

const noSubscription = () => () => {};
const readDevBaseUrl = () => getDevMeasurementBaseOverride() ?? "";

export function MobileSetupQrCard({
  objetId,
  objetNom,
  cleApi,
  parametres,
  typeAppareil,
  transmissionIntervalSeconds,
  onRegenerateApiKey,
  isRegeneratingApiKey = false,
  simple = false,
}: MobileSetupQrCardProps) {
  const m = useAppContent().devices.mobileQr;
  const k = useAppContent().devices.apiKey;
  const qrRef = useRef<SVGSVGElement>(null);

  const storedDevBaseUrl = useSyncExternalStore(noSubscription, readDevBaseUrl, () => "");
  const [devBaseUrlDraft, setDevBaseUrl] = useState<string | null>(null);
  const devBaseUrl = devBaseUrlDraft ?? storedDevBaseUrl;
  const [devOverrideVersion, setDevOverrideVersion] = useState(0);
  const [qrParametres, setQrParametres] = useState(parametres);
  const [tokenRequestId, setTokenRequestId] = useState(0);
  // Chaque réponse est liée à sa demande : tant que la clé courante n'a pas de
  // réponse, l'état est « chargement ».
  const tokenKey = `${objetId}:${tokenRequestId}`;
  const [tokenResult, setTokenResult] = useState<{ key: string; state: TokenState } | null>(null);
  const tokenState: TokenState =
    tokenResult?.key === tokenKey ? tokenResult.state : { status: "loading" };
  const [regenerateDialogOpen, setRegenerateDialogOpen] = useState(false);

  const imposedInterval = normalizeTransmissionIntervalSeconds(
    transmissionIntervalSeconds,
  );

  useEffect(() => {
    let cancelled = false;

    void enrichParametresForQr(objetId, parametres).then((next) => {
      if (!cancelled) {
        setQrParametres(next);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [objetId, parametres]);

  /**
   * Aperçu local des mappings. Ce n'est plus ce qui est encodé dans le QR :
   * il sert à montrer, avant impression, quels capteurs natifs seront activés
   * et quels capteurs fictifs seront créés sur le téléphone.
   */
  const inlineContent = useMemo(
    () =>
      buildMobileQrContent({
        objetId,
        objetNom,
        cleApi,
        parametres: qrParametres,
        typeAppareil,
        transmissionIntervalSeconds: imposedInterval,
      }),
    [
      objetId,
      objetNom,
      cleApi,
      qrParametres,
      typeAppareil,
      imposedInterval,
      devOverrideVersion,
    ],
  );

  const preview = inlineContent.payload;

  /**
   * Deux cas seulement retombent sur le payload inline :
   *  - une base d'ingestion locale (LAN) que seul le navigateur connaît ;
   *  - le mode mocks, où aucun jeton ne peut être émis par le serveur.
   */
  const usesInlinePayload =
    USE_MOCKS || isDevOrLanMeasurementUrl(preview.lienEnvoi);

  useEffect(() => {
    if (usesInlinePayload) {
      return;
    }

    let cancelled = false;

    void objectsService
      .genererJetonConfigMobile(objetId)
      .then((token) => {
        if (!cancelled) {
          setTokenResult({ key: tokenKey, state: { status: "ready", token } });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        setTokenResult({ key: tokenKey, state: { status: "error", message } });
      });

    return () => {
      cancelled = true;
    };
  }, [usesInlinePayload, objetId, tokenKey]);

  const showDevBaseUrlConfig =
    Boolean(getDevMeasurementBaseOverride()) || isDevOrLanMeasurementUrl(preview.lienEnvoi);
  const catalogue = preview.capteursCatalogue;
  const fictifs = preview.capteursFictifs;

  function catalogLabel(capteurId: string): string {
    return m.catalogLabels[capteurId] ?? capteurId;
  }

  const applyDevBaseUrl = () => {
    const normalized = devBaseUrl.trim();
    setDevMeasurementBaseOverride(normalized || null);
    setDevBaseUrl(normalized ? normalizeMeasurementBaseUrl(normalized) : "");
    setDevOverrideVersion((value) => value + 1);
  };

  const requestNewToken = useCallback(() => {
    setTokenRequestId((value) => value + 1);
  }, []);

  /**
   * L9.3 — la clé API est régénérée ici pour que la vue Particulier ne perde
   * pas la fonction. Une fois la clé changée, le QR doit être réémis : le
   * payload inline embarque la clé, et le jeton court pointe vers un lien
   * d'envoi qui contient lui aussi la clé.
   */
  const handleRegenerateApiKey = async () => {
    if (!onRegenerateApiKey) {
      return;
    }
    await onRegenerateApiKey();
    setRegenerateDialogOpen(false);
    requestNewToken();
  };

  const downloadPng = useCallback(() => {
    const svg = qrRef.current;
    if (!svg) {
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const image = new Image();

    image.onload = () => {
      canvas.width = image.width;
      canvas.height = image.height;
      context?.drawImage(image, 0, 0);
      const link = document.createElement("a");
      link.download = `yowfencer-mobile-${objetId.slice(0, 8)}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    image.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  }, [objetId]);

  /**
   * L8.6 — un contenu compact est bien plus dense qu'une URL de jeton : on
   * passe en correction d'erreur `L` (capacité maximale) et on agrandit le
   * rendu. Un module trop petit est la première cause d'échec de scan sur un
   * payload long, à densité d'information identique.
   */
  function renderQrCode(value: string, encoding: "full" | "compact" = "full") {
    if (!value) {
      return (
        <p className="text-xs text-muted-foreground">{m.previewUnavailable}</p>
      );
    }

    const isCompact = encoding === "compact";

    return (
      <>
        <QRCodeSVG
          ref={qrRef}
          value={value}
          size={isCompact ? 288 : 224}
          level={isCompact ? "L" : "M"}
          includeMargin
          aria-label={m.qrAriaLabel}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={downloadPng}
          className="gap-1.5"
        >
          <Download className="size-3.5" aria-hidden />
          {m.downloadPng}
        </Button>
      </>
    );
  }

  function renderQrSection() {
    // Repli local : le payload inline transporte l'URL LAN, que le serveur ignore.
    if (usesInlinePayload) {
      if (inlineContent.kind === "config") {
        return (
          <div className="space-y-3">
            {inlineContent.encoding === "compact" ? (
              <Alert className="border-amber-500/40 bg-amber-500/5">
                <AlertTriangle className="size-4 text-amber-600" aria-hidden />
                <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
                  {m.qrCompactNotice}
                </AlertDescription>
              </Alert>
            ) : null}
            <div className="flex flex-col items-center gap-3 rounded-lg border bg-white p-4">
              {renderQrCode(inlineContent.content, inlineContent.encoding)}
            </div>
          </div>
        );
      }
      return (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" aria-hidden />
          <AlertTitle className="text-xs font-medium">{m.qrTooLargeTitle}</AlertTitle>
          <AlertDescription className="text-xs space-y-1">
            <p>{m.qrTooLargeDescription(inlineContent.observedBytes, inlineContent.maxBytes)}</p>
            <p>{m.qrTooLargeHint}</p>
          </AlertDescription>
        </Alert>
      );
    }

    if (tokenState.status === "loading") {
      return (
        <div className="flex items-center justify-center gap-2 rounded-lg border bg-muted/20 p-8 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {m.tokenLoading}
        </div>
      );
    }

    if (tokenState.status === "error") {
      // Repli hors ligne : un QR inline complet vaut mieux qu'aucun QR, à
      // condition d'annoncer qu'il embarque la clé API et qu'il doit être
      // régénéré dès que le serveur redevient joignable.
      return (
        <div className="space-y-3">
          <Alert variant="destructive">
            <AlertTriangle className="size-4" aria-hidden />
            <AlertTitle className="text-xs font-medium">{m.tokenErrorTitle}</AlertTitle>
            <AlertDescription className="space-y-2 text-xs">
              <p>{m.tokenErrorDescription(tokenState.message)}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={requestNewToken}
                className="gap-1.5"
              >
                <RefreshCw className="size-3.5" aria-hidden />
                {m.tokenRetry}
              </Button>
            </AlertDescription>
          </Alert>

          <Alert className="border-amber-500/40 bg-amber-500/5">
            <AlertTriangle className="size-4 text-amber-600" aria-hidden />
            <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
              {m.tokenFallbackNotice}
            </AlertDescription>
          </Alert>

          {inlineContent.kind === "config" ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border bg-white p-4">
              {renderQrCode(inlineContent.content, inlineContent.encoding)}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              {m.qrTooLargeDescription(inlineContent.observedBytes, inlineContent.maxBytes)}
            </p>
          )}
        </div>
      );
    }

    if (simple) {
      return (
        <div className="flex flex-col items-center gap-1">
          <QRCodeSVG ref={qrRef} value={tokenState.token.urlConfiguration} size={208} level="M" includeMargin aria-label={m.qrAriaLabel} />
          <p className="text-xs text-muted-foreground">{m.tokenExpiresAt(formatExpiry(tokenState.token.expireLe))}</p>
          <Button type="button" variant="link" size="sm" onClick={requestNewToken}>{m.tokenRegenerate}</Button>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex flex-col items-center gap-3 rounded-lg border bg-white p-4">
          {renderQrCode(tokenState.token.urlConfiguration)}
        </div>

        <div className="space-y-1.5 rounded-md border bg-muted/20 px-3 py-2">
          <p className="text-[11px] font-medium">{m.tokenLinkLabel}</p>
          <p className="font-mono text-[11px] break-all text-muted-foreground">
            {tokenState.token.urlConfiguration}
          </p>
          <p className="text-[11px] text-muted-foreground">{m.tokenPayloadHint}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">
            {m.tokenExpiresAt(formatExpiry(tokenState.token.expireLe))}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={requestNewToken}
            className="gap-1.5"
          >
            <RefreshCw className="size-3.5" aria-hidden />
            {m.tokenRegenerate}
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">{m.tokenExpiresHint}</p>
      </div>
    );
  }

  const lanConfig = showDevBaseUrlConfig ? (
          <Alert>
            <AlertTriangle className="size-4" aria-hidden />
            <AlertTitle className="text-xs font-medium">{m.localhostTitle}</AlertTitle>
            <AlertDescription className="text-xs space-y-2">
              <p>{m.localhostDescription}</p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1">
                  <Label htmlFor="dev-measurement-base" className="text-xs">
                    {m.devBaseUrlLabel}
                  </Label>
                  <Input
                    id="dev-measurement-base"
                    value={devBaseUrl}
                    onChange={(event) => setDevBaseUrl(event.target.value)}
                    placeholder="http://192.168.1.42:8080/v1/mesures"
                    className="h-8 text-xs font-mono"
                  />
                  <p className="text-[10px] text-muted-foreground">{m.devBaseUrlHint}</p>
                </div>
                <Button type="button" size="sm" variant="secondary" onClick={applyDevBaseUrl}>
                  {m.devBaseUrlApply}
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : null;

  if (simple) {
    return (
      <div className="space-y-4">
        <div className="grid items-center gap-4 sm:grid-cols-[auto_1fr] sm:gap-8">
          <div className="min-w-0 sm:min-w-52">{renderQrSection()}</div>
          <ol className="space-y-3 text-sm">
            {[
              tr("Ouvrez l'application Yowfencer sur le téléphone à laisser avec l'objet."),
              tr("Touchez « Scanner QR code » et visez ce code."),
              tr("Attendez la confirmation : cette page se met à jour toute seule."),
            ].map((etape, i) => (
              <li key={etape} className="flex gap-3">
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-[#061939]">{i + 1}</span>
                <span>{etape}</span>
              </li>
            ))}
          </ol>
        </div>
        {lanConfig}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Smartphone className="size-4 text-muted-foreground" aria-hidden />
          <CardTitle className="text-sm">{m.title}</CardTitle>
        </div>
        <CardDescription className="text-xs">{m.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <ol className="list-decimal list-inside space-y-1 text-xs text-muted-foreground">
          {m.instructions.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        {renderQrSection()}

        <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/20 px-3 py-2">
          <div className="space-y-0.5">
            <p className="text-xs font-medium">{m.imposedIntervalLabel}</p>
            <p className="text-[11px] text-muted-foreground">{m.imposedIntervalHint}</p>
          </div>
          <span
            className="shrink-0 rounded-md border bg-background px-2.5 py-1 font-mono text-xs font-medium tabular-nums"
            aria-label={m.imposedIntervalAriaLabel}
          >
            {formatInterval(imposedInterval)}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <section className="space-y-2">
            <h4 className="text-xs font-medium">{m.catalogueTitle}</h4>
            {catalogue.length === 0 ? (
              <p className="text-xs text-muted-foreground">{m.catalogueEmpty}</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {catalogue.map((entry) => (
                  <li
                    key={entry.parametreId}
                    className="rounded-md border bg-muted/30 px-2.5 py-1.5"
                  >
                    <span className="font-medium">{entry.parametreNom}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      → {catalogLabel(entry.capteurId)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-2">
            <h4 className="text-xs font-medium">{m.fictifsTitle}</h4>
            {fictifs.length === 0 ? (
              <p className="text-xs text-muted-foreground">{m.fictifsEmpty}</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {fictifs.map((entry) => (
                  <li
                    key={entry.parametreId}
                    className="rounded-md border bg-muted/30 px-2.5 py-1.5"
                  >
                    <span className="font-medium">{entry.parametreNom}</span>
                    <span className="text-muted-foreground">
                      {" "}
                      ({entry.type}
                      {entry.unite ? `, ${entry.unite}` : ""})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Le discours sécurité suit ce qui est réellement encodé : une URL de
            jeton (aucun secret embarqué) ou le payload inline (clé API). */}
        <Alert className="border-amber-500/40 bg-amber-500/5">
          <AlertTriangle className="size-4 text-amber-600" aria-hidden />
          <AlertTitle className="text-xs font-medium text-amber-800 dark:text-amber-300">
            {m.securityTitle}
          </AlertTitle>
          <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
            {usesInlinePayload ? m.securityDescription : m.securityDescriptionToken}
          </AlertDescription>
        </Alert>

        {lanConfig}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted-foreground">{m.regenerateHint}</p>
          {onRegenerateApiKey ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setRegenerateDialogOpen(true)}
              disabled={isRegeneratingApiKey}
            >
              <RefreshCw
                className={isRegeneratingApiKey ? "size-3.5 animate-spin" : "size-3.5"}
                aria-hidden
              />
              {k.regenerate}
            </Button>
          ) : null}
        </div>
      </CardContent>

      {/* Le dialogue est porté par la carte : base-ui le rend dans un portail,
          il ne participe donc pas à la mise en page du contenu. */}
      {onRegenerateApiKey ? (
        <ApiKeyRegenerateDialog
          open={regenerateDialogOpen}
          onOpenChange={setRegenerateDialogOpen}
          onConfirm={handleRegenerateApiKey}
          isLoading={isRegeneratingApiKey}
        />
      ) : null}
    </Card>
  );
}

export default MobileSetupQrCard;
