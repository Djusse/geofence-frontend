"use client";

/**
 * GeospatialMap — Task 10.3
 *
 * Interactive map component using Leaflet to render:
 *  - Current object position (Marker)
 *  - Geospatial zones (Circles/Polygons)
 *  - Expected route vs actual path (Polylines)
 *  - ETA calculation panel (popup/widget)
 *
 * Safe client-side component (avoids SSR window issues).
 * Always import via GeospatialMapWrapper (dynamic import, ssr: false).
 *
 * Requirements: 5.2, 5.5, 5.6, 5.8
 */

import { intlLocale, tr } from "@/i18n/tr";
import { useState, useEffect, useMemo, useRef } from "react";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polygon,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Button } from "@/components/ui/button";
import { Navigation, Compass, MapPin } from "lucide-react";
import objectsService from "@/lib/objects-service";

// ---------------------------------------------------------------------------
// Props and interfaces
// ---------------------------------------------------------------------------

export interface LatLng {
  lat: number;
  lng: number;
}

export interface ZoneConfig {
  type: "cercle" | "polygone";
  centre?: LatLng;
  rayon?: number; // meters
  points?: LatLng[];
  nom: string;
  interdite: boolean;
}

export interface RouteConfig {
  nom: string;
  points: LatLng[];
  tolerance: number; // meters
}

interface GeospatialMapProps {
  position?: LatLng;
  historiquePositions?: LatLng[];
  zones?: ZoneConfig[];
  routes?: RouteConfig[];
  hauteur?: number;
  interactive?: boolean;
  /** Requis pour l'ETA réel via GET /v1/objets/{id}/eta */
  objetId?: string;
  parametreId?: string;
}

/** Cadre la carte sur la position et les zones (à nouveau si elles changent), puis suit la position. */
function Cadrer({ position, autres }: { position?: LatLng; autres: L.LatLngBounds[] }) {
  const map = useMap();
  const cadre = useRef<string>(null);
  const cle = autres.map((b) => b.toBBoxString()).join();
  const lat = position?.lat, lng = position?.lng;
  useEffect(() => {
    const ici = lat !== undefined && lng !== undefined ? L.latLng(lat, lng) : null;
    if (cadre.current !== cle) {
      const limites = L.latLngBounds(ici ? [ici] : []);
      autres.forEach((b) => limites.extend(b));
      if (limites.isValid()) {
        map.fitBounds(limites, { padding: [32, 32], maxZoom: 16, animate: false });
        cadre.current = cle;
      }
    } else if (ici && !map.getBounds().contains(ici)) map.panTo(ici);
  }, [map, lat, lng, autres, cle]);
  return null;
}

export function GeospatialMap({
  position,
  historiquePositions = [],
  zones = [],
  routes = [],
  hauteur = 400,
  interactive = true,
  objetId,
  parametreId,
}: GeospatialMapProps) {
  const [calculatingEta, setCalculatingEta] = useState(false);
  const [etaError, setEtaError] = useState<string | null>(null);
  const [etaResult, setEtaResult] = useState<{
    destination: string;
    distanceRestante: number;
    vitesseMoyenne: number;
    tempsEstime: string;
    arriveeEstimee: string;
    confiance: number;
  } | null>(null);

  const hasActiveRoute = routes.length > 0;

  const etaKey = `${objetId}|${parametreId}|${routes.length}`;
  const [prevEtaKey, setPrevEtaKey] = useState(etaKey);
  if (etaKey !== prevEtaKey) {
    setPrevEtaKey(etaKey);
    setEtaResult(null);
    setEtaError(null);
  }

  // Fix Leaflet default marker icons (must run client-side only)
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "/leaflet/marker-icon-2x.png",
      iconUrl: "/leaflet/marker-icon.png",
      shadowUrl: "/leaflet/marker-shadow.png",
    });
  }, []);

  const centre = position ?? zones[0]?.centre ?? zones[0]?.points?.[0] ?? routes[0]?.points[0] ?? { lat: 3.8634, lng: 11.5165 };
  const autres = useMemo(() => [
    ...zones.map((z) => z.type === "cercle" && z.centre
      ? L.latLng(z.centre).toBounds((z.rayon ?? 0) * 2) : L.latLngBounds(z.points ?? [])),
    ...routes.map((r) => L.latLngBounds(r.points)),
  ], [zones, routes]);

  // ETA : uniquement si un trajet prédéfini actif est configuré
  const handleCalculateEta = async () => {
    if (!hasActiveRoute || !objetId || !parametreId) return;

    setCalculatingEta(true);
    setEtaError(null);

    try {
      const eta = await objectsService.calculerEta(objetId, parametreId);
      const distanceKm = parseFloat((eta.distanceRestanteMetres / 1000).toFixed(2));
      const durationHours = distanceKm / Math.max(eta.vitesseMoyenneKmh, 1);
      const minutesTotal = Math.round(durationHours * 60);
      const h = Math.floor(minutesTotal / 60);
      const m = minutesTotal % 60;

      setEtaResult({
        destination: eta.destination,
        distanceRestante: distanceKm,
        vitesseMoyenne: parseFloat(eta.vitesseMoyenneKmh.toFixed(1)),
        tempsEstime: h > 0 ? `${h} h ${m} min` : `${m} min`,
        arriveeEstimee: new Date(eta.heureArriveeEstimee).toLocaleTimeString(intlLocale(), {
          hour: "2-digit",
          minute: "2-digit",
        }),
        confiance: Math.round(eta.niveauConfiance * 100),
      });
    } catch {
      setEtaError(tr("Impossible de calculer l'ETA. Vérifiez qu'une position récente existe et qu'un trajet prédéfini est actif."));
      setEtaResult(null);
    } finally {
      setCalculatingEta(false);
    }
  };

  return (
    <div
      className="gf-map-mobile relative isolate rounded-xl overflow-hidden border shadow-sm w-full"
      style={{ height: hauteur }}
    >
      <MapContainer
        center={[centre.lat, centre.lng]}
        zoom={13}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        style={{ height: "100%", width: "100%" }}
      >
        <Cadrer position={position} autres={autres} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Current position marker */}
        {position && (
        <Marker position={position}>
          <Popup className="custom-leaflet-popup">
            <div className="p-1 space-y-1.5 min-w-[150px]">
              <p className="font-semibold text-sm flex items-center gap-1">
                <MapPin className="size-3.5 text-primary" />
                {tr("Position Actuelle")}
              </p>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p>{tr("Latitude : ")}{position.lat.toFixed(6)}</p>
                <p>{tr("Longitude : ")}{position.lng.toFixed(6)}</p>
              </div>
            </div>
          </Popup>
        </Marker>
        )}

        {/* Predefined zones */}
        {zones.map((zone, idx) => {
          const color = zone.interdite ? "#ef4444" : "#10b981";
          const fillOpacity = 0.15;

          if (zone.type === "cercle" && zone.centre && zone.rayon) {
            return (
              <Circle
                key={`zone-circle-${idx}`}
                center={[zone.centre.lat, zone.centre.lng]}
                radius={zone.rayon}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs font-semibold">
                    {zone.nom} {zone.interdite ? tr("(Zone Interdite)") : tr("(Zone Autorisée)")}
                  </div>
                </Popup>
              </Circle>
            );
          } else if (zone.type === "polygone" && zone.points && zone.points.length > 0) {
            const positions: [number, number][] = zone.points.map((p) => [p.lat, p.lng]);
            return (
              <Polygon
                key={`zone-poly-${idx}`}
                positions={positions}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs font-semibold">
                    {zone.nom} {zone.interdite ? tr("(Zone Interdite)") : tr("(Zone Autorisée)")}
                  </div>
                </Popup>
              </Polygon>
            );
          }
          return null;
        })}

        {/* Predefined routes / Trajets */}
        {routes.map((route, idx) => {
          const positions: [number, number][] = route.points.map((p) => [p.lat, p.lng]);
          return (
            <Polyline
              key={`route-${idx}`}
              positions={positions}
              pathOptions={{
                color: "#6366f1",
                weight: 4,
                dashArray: "1 5",
                opacity: 0.8,
              }}
            >
              <Popup>
                <div className="text-xs font-semibold">
                  {tr("Trajet Prédéfini : ")}{route.nom}{tr(" (Tolérance : ")}{route.tolerance}m)
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {/* History / Actual path polyline */}
        {historiquePositions.length > 1 && (
          <Polyline
            positions={historiquePositions.map((p) => [p.lat, p.lng])}
            pathOptions={{
              color: "#3b82f6",
              weight: 3,
              opacity: 0.9,
            }}
          />
        )}
      </MapContainer>

      {/* ETA : visible uniquement si le paramètre a un trajet prédéfini actif */}
      {hasActiveRoute && objetId && parametreId && (
      <div className="absolute bottom-4 left-4 z-[1000] max-w-xs bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 rounded-xl border p-3.5 shadow-lg space-y-3">
        <div className="space-y-1">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Compass className="size-3.5" />
            {tr("Navigation & ETA")}
          </h4>
          <p className="text-xs text-muted-foreground">
            {tr("Distance restante jusqu'à la fin du trajet")}{" "}
            <span className="font-medium text-foreground">{routes[0]?.nom}</span>.
          </p>
        </div>

        {etaError && (
          <p className="text-xs text-destructive">{etaError}</p>
        )}

        {!etaResult ? (
          <Button
            size="sm"
            className="w-full text-xs gap-1.5"
            onClick={() => void handleCalculateEta()}
            disabled={calculatingEta || !objetId || !parametreId}
          >
            <Navigation className="size-3.5" />
            {calculatingEta ? tr("Calcul en cours...") : tr("Calculer l'ETA")}
          </Button>
        ) : (
          <div className="text-xs space-y-2 border-t pt-2.5">
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 font-medium">
              <div className="text-muted-foreground">{tr("Destination")}</div>
              <div className="text-right truncate">{etaResult.destination}</div>
              <div className="text-muted-foreground">{tr("Dist. restante")}</div>
              <div className="text-right">{etaResult.distanceRestante} km</div>
              <div className="text-muted-foreground">{tr("Vit. moyenne")}</div>
              <div className="text-right">{etaResult.vitesseMoyenne} km/h</div>
              <div className="text-muted-foreground font-semibold">{tr("Temps estimé")}</div>
              <div className="text-right text-primary font-semibold">
                {etaResult.tempsEstime}
              </div>
              <div className="text-muted-foreground font-semibold">{tr("H. d'arrivée")}</div>
              <div className="text-right text-primary font-semibold">
                {etaResult.arriveeEstimee}
              </div>
              <div className="text-muted-foreground">{tr("Confiance")}</div>
              <div className="text-right">{etaResult.confiance} %</div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full h-7 text-[10px] mt-1"
              onClick={() => {
                setEtaResult(null);
                setEtaError(null);
              }}
            >
              {tr("Réinitialiser")}
            </Button>
          </div>
        )}
      </div>
      )}
    </div>
  );
}

export default GeospatialMap;
