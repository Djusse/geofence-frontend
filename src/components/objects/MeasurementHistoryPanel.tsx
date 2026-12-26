"use client";

import { tr } from "@/i18n/tr";
import { useState, useMemo, useEffect } from "react";
import { Activity, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LazyTimeSeriesChart } from "@/components/charts/LazyTimeSeriesChart";
import { useThrottledValue } from "@/hooks/useThrottledValue";
import { GeospatialMapWrapper } from "@/components/maps/GeospatialMapWrapper";
import type { ZoneConfig, RouteConfig } from "@/components/maps/GeospatialMap";
import type { ParametreGeospatial } from "@/types/geospatial";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre, TypeRegleAlerte } from "@/types/objects";
import type { Parametre } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import measurementsService from "@/lib/measurements-service";
import objectsService from "@/lib/objects-service";
import type {
  MesureNumerique,
  MesureChaine,
  MesureApi,
} from "@/lib/measurements-service";

export type PeriodeHistorique = "1h" | "24h" | "7j" | "30j";

export function MeasurementHistoryPanel({
  object,
}: {
  object: MonitoredObject;
}) {
  const mh = useAppContent().objects.measurementHistory;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const parametres = object.parametres ?? [];

  // Choix explicite s'il existe encore, sinon premier paramètre : couvre aussi
  // l'arrivée asynchrone des paramètres après le premier rendu.
  const [chosenParamId, setSelectedParamId] = useState<string>("");
  const selectedParam =
    parametres.find((p) => p.id === chosenParamId) ?? parametres[0];
  const selectedParamId = selectedParam?.id ?? "";
  const [periode, setPeriode] = useState<PeriodeHistorique>("30j");

  // Measurement data state
  const [mesuresNumeriques, setMesuresNumeriques] = useState<MesureNumerique[]>(
    [],
  );
  const [mesuresChaine, setMesuresChaine] = useState<MesureChaine[]>([]);
  const [mesuresGeo, setMesuresGeo] = useState<MesureApi[]>([]);

  // Full parameter (with complete rule details) fetched from API
  const [fullParam, setFullParam] = useState<Parametre | null>(null);

  useEffect(() => {
    if (!selectedParamId) return;
    objectsService.obtenirParametre(object.id, selectedParamId)
      .then((param) => {
        setFullParam(param);
      })
      .catch(() => setFullParam(null));
  }, [object.id, selectedParamId]);

  // Chargement des mesures : `requestKey` identifie la demande courante, si bien
  // qu'une réponse tardive d'un ancien paramètre ou d'une ancienne période est ignorée.
  const [reloadId, setReloadId] = useState(0);
  const selectedType = selectedParam?.type;
  const requestKey = `${object.id}|${selectedParamId}|${selectedType}|${periode}|${reloadId}`;
  const [settled, setSettled] = useState<{ key: string; failed: boolean } | null>(null);
  const isLoading = selectedParamId !== "" && settled?.key !== requestKey;
  const error =
    settled?.key === requestKey && settled.failed
      ? (mh.loadError ?? tr("Impossible de charger l'historique."))
      : null;
  const loadMeasurements = () => setReloadId((id) => id + 1);

  useEffect(() => {
    if (!selectedParamId || !selectedType) return;
    let cancelled = false;

    async function fetchMeasurements(): Promise<() => void> {
      // Normalize the type to support both backend values (NUMERIC, STRING) and
      // frontend enum values (NUMERIQUE, CHAINE) to avoid silent data-load failures.
      switch ((selectedType as string).toUpperCase()) {
        case "NUMERIQUE":
        case "NUMERIC": {
          const data = await measurementsService.listerMesuresNumeriques(
            object.id,
            selectedParamId,
            periode,
          );
          return () => setMesuresNumeriques(data);
        }
        case "CHAINE":
        case "STRING": {
          const data = await measurementsService.listerMesuresChaine(
            object.id,
            selectedParamId,
            periode,
          );
          return () => setMesuresChaine(data);
        }
        case "GEOSPATIAL": {
          const data = await measurementsService.listerMesuresGeospatiales(
            object.id,
            selectedParamId,
            periode,
          );
          return () => setMesuresGeo(data);
        }
        default:
          return () => {};
      }
    }

    fetchMeasurements()
      .then((apply) => {
        if (cancelled) return;
        apply();
        setSettled({ key: requestKey, failed: false });
      })
      .catch(() => {
        if (!cancelled) setSettled({ key: requestKey, failed: true });
      });

    return () => {
      cancelled = true;
    };
  }, [object.id, selectedParamId, selectedType, periode, requestKey]);

  const mesuresThrottled = useThrottledValue(mesuresNumeriques, 400);

  // Threshold reference lines from the parameter's rules
  const refSeuils = useMemo(() => {
    if (!selectedParam || selectedParam.type !== TypeParametre.NUMERIQUE)
      return [];
    const rules = fullParam && "regles" in fullParam && Array.isArray(fullParam.regles)
      ? fullParam.regles
      : ("regles" in selectedParam ? selectedParam.regles : []);
    if (!rules || !Array.isArray(rules)) return [];
    return rules
      .filter(
        (r) =>
          r &&
          ((r.type as string) === "SEUIL_SIMPLE" ||
            r.type === TypeRegleAlerte.SEUIL_SIMPLE),
      )
      .map((r) => {
        const sr = r as { valeur: number; direction: string; severite: string };
        return {
          valeur: sr.valeur,
          direction: sr.direction as "min" | "max",
          severite: sr.severite as "avertissement" | "critique",
          label: `${sr.severite === "critique" ? mh.thresholdCritical : mh.thresholdWarning} (${sr.valeur})`,
        };
      });
  }, [selectedParam, fullParam, mh.thresholdCritical, mh.thresholdWarning]);

  // Parse geospatial path from measurements
  const geoPath = useMemo(() => {
    return mesuresGeo
      .map((m) => {
        try {
          const parsed =
            typeof m.valeur === "string" ? JSON.parse(m.valeur) : m.valeur;
            
          // The backend stores the raw JSON as a map: { [parameterName]: { lat, lng } }
          // We extract the actual data from the first value of the map if needed
          let data = parsed;
          if (
            parsed && 
            typeof parsed === "object" && 
            !parsed.lat && 
            !parsed.position && 
            Object.values(parsed).length === 1
          ) {
             data = Object.values(parsed)[0];
          }

          if (data?.position?.coordinates) {
            const [lng, lat] = data.position.coordinates;
            return { lat, lng };
          }
          // Try direct lat/lng format
          if (data?.lat != null && data?.lng != null) {
            return { lat: data.lat, lng: data.lng };
          }
        } catch {
          // ignore parse errors
        }
        return null;
      })
      .filter((p): p is { lat: number; lng: number } => p !== null);
  }, [mesuresGeo]);

  // Parse geospatial zones and routes from the selected parameter configuration
  const mapConfig = useMemo(() => {
    if (!selectedParam || selectedParam.type !== TypeParametre.GEOSPATIAL) {
      return { zones: [], routes: [] };
    }

    // Use full config loaded from API, fall back to selectedParam if not yet loaded.
    // The explicit annotation keeps zone/route parsing type-checked: without it
    // `config` was inferred as `any`, hiding real shape mismatches.
    const config: ParametreGeospatial | null =
      (fullParam?.type === TypeParametre.GEOSPATIAL ? fullParam.configuration : undefined) ??
      ("configuration" in selectedParam
        ? (selectedParam.configuration as ParametreGeospatial | undefined)
        : null) ??
      null;
    if (!config) return { zones: [], routes: [] };

    const zones: ZoneConfig[] = [];
    const routes: RouteConfig[] = [];

    // Map circular zones
    if (config.zonesCercle) {
      for (const z of config.zonesCercle) {
        if (!z.estActive) continue;
        const [lng, lat] = z.centre.coordinates;
        const isForbidden =
          z.regles?.some(
            (r) => r.type === "ENTREE" || r.type === "INTERIEUR",
          ) ?? false;
        zones.push({
          type: "cercle",
          centre: { lat, lng },
          rayon: z.rayonMetres,
          nom: z.nom,
          interdite: isForbidden,
        });
      }
    }

    // Map polygonal zones
    if (config.zonesPolygone) {
      for (const z of config.zonesPolygone) {
        if (!z.estActive) continue;
        const points =
          z.polygone.coordinates[0]?.map(([lng, lat]) => ({ lat, lng })) ?? [];
        const isForbidden =
          z.regles?.some(
            (r) => r.type === "ENTREE" || r.type === "INTERIEUR",
          ) ?? false;
        zones.push({
          type: "polygone",
          points,
          nom: z.nom,
          interdite: isForbidden,
        });
      }
    }

    // Map routes
    if (config.trajetPredefini && config.trajetPredefini.estActive) {
      const tp = config.trajetPredefini;
      const points = tp.ligne.coordinates.map(([lng, lat]) => ({ lat, lng }));
      routes.push({
        nom: tp.nom,
        points,
        tolerance: tp.toleranceMetres,
      });
    }

    return { zones, routes };
  }, [selectedParam, fullParam]);

  const lastGeoPosition =
    geoPath.length > 0 ? geoPath[geoPath.length - 1] : null;

  if (parametres.length === 0) {
    return (
      <Card className="py-12">
        <div className="flex flex-col items-center gap-3 text-center text-muted-foreground">
          <Activity className="size-10 opacity-30" />
          <p className="text-sm font-medium">{mh.emptyTitle}</p>
          <p className="text-xs max-w-xs">{mh.emptyDesc}</p>
        </div>
      </Card>
    );
  }

  const stats =
    mesuresThrottled.length > 0 &&
    selectedParam?.type === TypeParametre.NUMERIQUE
      ? {
          min: Math.min(...mesuresThrottled.map((m) => m.valeur)),
          max: Math.max(...mesuresThrottled.map((m) => m.valeur)),
          moy:
            mesuresThrottled.reduce((s, m) => s + m.valeur, 0) /
            mesuresThrottled.length,
        }
      : null;

  const PERIODE_LABELS: Record<PeriodeHistorique, string> = {
    "1h": mh.periods?.["1h"] ?? "1h",
    "24h": mh.periods?.["24h"] ?? "24h",
    "7j": mh.periods?.["7j"] ?? "7j",
    "30j": mh.periods?.["30j"] ?? "30j",
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-semibold">
                {mh.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {mh.description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Period selector */}
              <div className="flex rounded-lg border p-0.5 bg-muted/30">
                {(["1h", "24h", "7j", "30j"] as PeriodeHistorique[]).map(
                  (p) => (
                    <Button
                      key={p}
                      type="button"
                      variant={periode === p ? "secondary" : "ghost"}
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => setPeriode(p)}
                    >
                      {PERIODE_LABELS[p]}
                    </Button>
                  ),
                )}
              </div>
              {/* Parameter selector */}
              <Select
                value={selectedParamId}
                onValueChange={(val) => {
                  if (val) setSelectedParamId(val);
                }}
              >
                <SelectTrigger className="w-[200px] h-8 text-xs">
                  <SelectValue placeholder={mh.parameterPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {parametres.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs">
                      {p.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* Refresh button */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={loadMeasurements}
                disabled={isLoading}
                aria-label={tr("Actualiser")}
              >
                <RefreshCw
                  className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </div>

          {/* Stats row */}
          {stats && (
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-muted-foreground">
              <span>
                {mh.min} :{" "}
                <strong className="text-foreground">
                  {stats.min.toFixed(2)}
                </strong>
              </span>
              <span>
                {mh.max} :{" "}
                <strong className="text-foreground">
                  {stats.max.toFixed(2)}
                </strong>
              </span>
              <span>
                {mh.avg} :{" "}
                <strong className="text-foreground">
                  {stats.moy.toFixed(2)}
                </strong>
              </span>
              <span>{mh.points(mesuresThrottled.length)}</span>
            </div>
          )}

          {/* Config reminder block */}
          {fullParam && (
            <div className="mt-3 p-3 rounded-lg border bg-muted/20 text-xs space-y-2">
              <div className="font-semibold text-muted-foreground flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {tr("Règles de surveillance configurées :")}
              </div>
              
              {/* String parameter configuration */}
              {fullParam.type === TypeParametre.CHAINE && fullParam.configuration && (
                <div className="flex flex-col gap-1.5">
                  {fullParam.configuration.valeursAutorisees && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-muted-foreground">{tr("Valeurs normales :")}</span>
                      {fullParam.configuration.valeursAutorisees
                        .filter((val: string) => !fullParam.configuration.valeursDeclenchantes?.includes(val))
                        .map((val: string) => (
                          <Badge
                            key={val}
                            variant="outline"
                            className="text-[10px] py-0 px-1.5 bg-gf-success-muted text-gf-success border-gf-success/20"
                          >
                            {val}
                          </Badge>
                        ))}
                    </div>
                  )}
                  {fullParam.configuration.valeursDeclenchantes && fullParam.configuration.valeursDeclenchantes.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-muted-foreground">{tr("Valeurs d'alerte :")}</span>
                      {fullParam.configuration.valeursDeclenchantes.map((val: string) => (
                        <Badge
                          key={val}
                          variant="outline"
                          className="text-[10px] py-0 px-1.5 bg-destructive/10 text-destructive border-destructive/30 font-semibold"
                        >
                          {val}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Numeric parameter configuration */}
              {fullParam.type === TypeParametre.NUMERIQUE && Array.isArray(fullParam.regles) && (
                <div className="flex flex-wrap gap-3">
                  {fullParam.regles.length === 0 ? (
                    <span className="text-muted-foreground italic">{tr("Aucun seuil défini pour ce paramètre.")}</span>
                  ) : (
                    fullParam.regles.map((r, idx) => {
                      if (r.type === "SEUIL_SIMPLE") {
                        const directionLabel = r.direction === "min" ? tr("inférieur à") : tr("supérieur à");
                        return (
                          <div key={idx} className="flex items-center gap-1.5">
                            <span className="text-muted-foreground capitalize">{r.direction} :</span>
                            <Badge 
                              variant="outline" 
                              className={`text-[10px] py-0 px-1.5 ${
                                r.severite === "critique"
                                  ? "bg-destructive/15 text-destructive border-destructive/30 font-semibold"
                                  : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                              }`}
                            >
                              {tr("Alerte si ")}{directionLabel} {r.valeur} ({r.severite})
                            </Badge>
                          </div>
                        );
                      }
                      if (r.type === "SEUIL_DYNAMIQUE") {
                        return (
                          <div key={idx} className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">{tr("Seuils dynamiques :")}</span>
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20">
                              {r.plagesHoraires?.length || 0}{tr(" plages horaires définies")}
                            </Badge>
                          </div>
                        );
                      }
                      if (r.type === "TENDANCE") {
                        return (
                          <div key={idx} className="flex items-center gap-1.5">
                            <span className="text-muted-foreground">{tr("Tendance :")}</span>
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20">
                              {tr("{0} de {1} % sur {2} min", r.direction === "hausse" ? tr("Hausse") : r.direction === "baisse" ? tr("Baisse") : tr("Variation"), r.deltaValeur, r.fenetreSecondes / 60)}
                            </Badge>
                          </div>
                        );
                      }
                      return null;
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent>
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="size-5 animate-spin" />
              <span className="text-sm">{mh.loading ?? tr("Chargement…")}</span>
            </div>
          )}

          {/* Error state */}
          {!isLoading && error && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertCircle className="size-8 text-destructive/60" />
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={loadMeasurements}
              >
                <RefreshCw className="size-3.5 mr-1.5" />
                {tr("Réessayer")}
              </Button>
            </div>
          )}

          {/* Empty state */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.NUMERIQUE &&
            mesuresThrottled.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                <Activity className="size-8 opacity-30" />
                <p className="text-sm">
                  {mh.noData ?? tr("Aucune mesure sur cette période.")}
                </p>
              </div>
            )}

          {/* Numeric chart */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.NUMERIQUE &&
            mesuresThrottled.length > 0 && (
              <LazyTimeSeriesChart
                mesures={mesuresThrottled}
                seuils={refSeuils}
                unite={
                  "unite" in selectedParam ? selectedParam.unite : undefined
                }
                couleur="#061939"
              />
            )}

          {/* Geospatial map */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.GEOSPATIAL && (
              <GeospatialMapWrapper
                position={lastGeoPosition ?? { lat: 0, lng: 0 }}
                historiquePositions={geoPath}
                zones={mapConfig.zones}
                routes={mapConfig.routes}
                objetId={object.id}
                parametreId={selectedParamId}
              />
            )}

          {/* String table */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.CHAINE && (
              <>
                {mesuresChaine.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                    <Activity className="size-8 opacity-30" />
                    <p className="text-sm">
                      {mh.noData ?? tr("Aucune mesure sur cette période.")}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg border overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted text-muted-foreground text-xs uppercase">
                        <tr>
                          <th className="p-3">{mh.timestamp}</th>
                          <th className="p-3">{mh.value}</th>
                          <th className="p-3">{mh.status}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {mesuresChaine
                          .slice(-20)
                          .reverse()
                          .map((m, i) => {
                            const triggerValues =
                              fullParam?.type === TypeParametre.CHAINE &&
                              fullParam.configuration?.valeursDeclenchantes
                                ? fullParam.configuration.valeursDeclenchantes
                                : [];
                            // Match exact value OR substring (e.g. 'en_marche_surchauffe' contains 'surchauffe')
                            const isAlert =
                              triggerValues.length > 0 &&
                              triggerValues.some(
                                (v: string) => m.valeur === v || m.valeur.includes(v)
                              );
                            return (
                              <tr key={i}>
                                <td className="p-3 text-xs text-muted-foreground">
                                  {new Date(m.timestamp).toLocaleString(intl)}
                                </td>
                                <td className="p-3 font-semibold text-xs font-mono">
                                  {m.valeur}
                                </td>
                                <td className="p-3">
                                  {isAlert ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] bg-destructive/10 text-destructive border-destructive/20"
                                    >
                                      {tr("Alerte")}
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] bg-[#f35704]/10 text-[#e04e03] border-[#f35704]/20"
                                    >
                                      {mh.compliant}
                                    </Badge>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

export default MeasurementHistoryPanel;
