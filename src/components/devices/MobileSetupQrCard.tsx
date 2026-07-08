"use client";

/**
 * MobileSetupQrCard — QR code de configuration mobile (payload v1 ou lien seul).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Download, Smartphone } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { useAppContent } from "@/hooks/useAppContent";
import {
  getDevMeasurementBaseOverride,
  isDevOrLanMeasurementUrl,
  normalizeMeasurementBaseUrl,
  setDevMeasurementBaseOverride,
} from "@/lib/measurement-dev-url";
import { buildMobileQrContent } from "@/lib/mobile-qr-config";
import objectsService from "@/lib/objects-service";
import { TypeParametre, type Parametre, type ParametreChaine } from "@/types/objects";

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

export interface MobileSetupQrCardProps {
  objetId: string;
  objetNom: string;
  cleApi: string;
  parametres: Parametre[];
}

export function MobileSetupQrCard({
  objetId,
  objetNom,
  cleApi,
  parametres,
}: MobileSetupQrCardProps) {
  const m = useAppContent().devices.mobileQr;
  const qrRef = useRef<SVGSVGElement>(null);

  const [devBaseUrl, setDevBaseUrl] = useState("");
  const [devOverrideVersion, setDevOverrideVersion] = useState(0);
  const [includeInterval, setIncludeInterval] = useState(false);
  const [qrParametres, setQrParametres] = useState(parametres);

  useEffect(() => {
    setDevBaseUrl(getDevMeasurementBaseOverride() ?? "");
  }, []);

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

  const qrData = useMemo(
    () =>
      buildMobileQrContent({
        objetId,
        objetNom,
        cleApi,
        parametres: qrParametres,
        includeTransmissionIntervalSeconds: includeInterval,
        suggestedTransmissionIntervalSeconds: 30,
      }),
    [objetId, objetNom, cleApi, qrParametres, includeInterval, devOverrideVersion],
  );

  const payload = qrData.kind === "config" ? qrData.payload : null;
  const lienEnvoi = payload?.lienEnvoi ?? qrData.content;
  const showDevBaseUrlConfig =
    Boolean(getDevMeasurementBaseOverride()) || isDevOrLanMeasurementUrl(lienEnvoi);
  const catalogue = payload?.capteursCatalogue ?? [];
  const fictifs = payload?.capteursFictifs ?? [];

  function catalogLabel(capteurId: string): string {
    return m.catalogLabels[capteurId] ?? capteurId;
  }

  const applyDevBaseUrl = useCallback(() => {
    const normalized = devBaseUrl.trim();
    setDevMeasurementBaseOverride(normalized || null);
    setDevBaseUrl(normalized ? normalizeMeasurementBaseUrl(normalized) : "");
    setDevOverrideVersion((value) => value + 1);
  }, [devBaseUrl]);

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
      link.download = `geofence-mobile-${objetId.slice(0, 8)}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    image.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  }, [objetId]);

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

        <div className="flex flex-col items-center gap-3 rounded-lg border bg-white p-4">
          <QRCodeSVG
            ref={qrRef}
            value={qrData.content}
            size={200}
            level="M"
            includeMargin
            aria-label={m.qrAriaLabel}
          />
          <Button type="button" variant="outline" size="sm" onClick={downloadPng} className="gap-1.5">
            <Download className="size-3.5" aria-hidden />
            {m.downloadPng}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/20 px-3 py-2">
          <div className="space-y-0.5">
            <Label htmlFor="include-interval" className="text-xs font-medium">
              {m.includeIntervalLabel}
            </Label>
            <p className="text-[11px] text-muted-foreground">{m.includeIntervalHint}</p>
          </div>
          <Switch
            id="include-interval"
            checked={includeInterval}
            onCheckedChange={setIncludeInterval}
          />
        </div>

        {qrData.kind === "link-only" ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">{m.linkOnlyFallback}</p>
        ) : null}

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

        <Alert className="border-amber-500/40 bg-amber-500/5">
          <AlertTriangle className="size-4 text-amber-600" aria-hidden />
          <AlertTitle className="text-xs font-medium text-amber-800 dark:text-amber-300">
            {m.securityTitle}
          </AlertTitle>
          <AlertDescription className="text-xs text-amber-700 dark:text-amber-400">
            {m.securityDescription}
          </AlertDescription>
        </Alert>

        {showDevBaseUrlConfig ? (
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
        ) : null}

        <p className="text-[11px] text-muted-foreground">{m.regenerateHint}</p>
      </CardContent>
    </Card>
  );
}

export default MobileSetupQrCard;
