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

import { useState, useEffect } from "react";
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
}

// Helper component to center map on position updates
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export function GeospatialMap({
  position = { lat: 48.8566, lng: 2.3522 }, // default Paris
  historiquePositions = [],
  zones = [],
  routes = [],
  hauteur = 400,
  interactive = true,
}: GeospatialMapProps) {
  const [calculatingEta, setCalculatingEta] = useState(false);
  const [etaResult, setEtaResult] = useState<{
    distanceRestante: number;
    vitesseMoyenne: number;
    tempsEstime: string;
    arriveeEstimee: string;
  } | null>(null);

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

  // Default coordinate center
  const centerCoord: [number, number] = [position.lat, position.lng];

  // ETA Calculation function (demand-driven)
  const handleCalculateEta = () => {
    setCalculatingEta(true);
    // Simulate API or complex math call
    setTimeout(() => {
      // Find remaining distance to first route's end or some mock endpoint
      const destination = routes[0]?.points?.[routes[0].points.length - 1] || {
        lat: position.lat + 0.05,
        lng: position.lng + 0.05,
      };

      // Simple Haversine calculation for mock
      const R = 6371; // km
      const dLat = ((destination.lat - position.lat) * Math.PI) / 180;
      const dLng = ((destination.lng - position.lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((position.lat * Math.PI) / 180) *
          Math.cos((destination.lat * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = parseFloat((R * c).toFixed(2)); // km

      const speed = 45; // average speed in km/h
      const durationHours = distance / speed;
      const minutesTotal = Math.round(durationHours * 60);
      const h = Math.floor(minutesTotal / 60);
      const m = minutesTotal % 60;

      const etaTime = new Date();
      etaTime.setMinutes(etaTime.getMinutes() + minutesTotal);

      setEtaResult({
        distanceRestante: distance,
        vitesseMoyenne: speed,
        tempsEstime: h > 0 ? `${h} h ${m} min` : `${m} min`,
        arriveeEstimee: etaTime.toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
      setCalculatingEta(false);
    }, 800);
  };

  return (
    <div
      className="gf-map-mobile relative rounded-xl overflow-hidden border shadow-sm w-full"
      style={{ height: hauteur }}
    >
      <MapContainer
        center={centerCoord}
        zoom={13}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        style={{ height: "100%", width: "100%" }}
      >
        <ChangeView center={centerCoord} />

        {/* Premium Tile Layer (CartoDB Positron / Voyager is beautiful and works out-of-the-box) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {/* Current position marker */}
        <Marker position={centerCoord}>
          <Popup className="custom-leaflet-popup">
            <div className="p-1 space-y-1.5 min-w-[150px]">
              <p className="font-semibold text-sm flex items-center gap-1">
                <MapPin className="size-3.5 text-primary" />
                Position Actuelle
              </p>
              <div className="text-xs text-muted-foreground space-y-0.5">
                <p>Latitude : {position.lat.toFixed(6)}</p>
                <p>Longitude : {position.lng.toFixed(6)}</p>
              </div>
            </div>
          </Popup>
        </Marker>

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
                    {zone.nom} {zone.interdite ? "(Zone Interdite)" : "(Zone Autorisée)"}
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
                    {zone.nom} {zone.interdite ? "(Zone Interdite)" : "(Zone Autorisée)"}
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
                  Trajet Prédéfini : {route.nom} (Tolérance : {route.tolerance}m)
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

      {/* Interactive overlay controls (ETA Widget) */}
      <div className="absolute bottom-4 left-4 z-[1000] max-w-xs bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 rounded-xl border p-3.5 shadow-lg space-y-3">
        <div className="space-y-1">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <Compass className="size-3.5" />
            Navigation & ETA
          </h4>
          <p className="text-xs text-muted-foreground">
            Calculez le temps estimé d&apos;arrivée à destination.
          </p>
        </div>

        {!etaResult ? (
          <Button
            size="sm"
            className="w-full text-xs gap-1.5"
            onClick={handleCalculateEta}
            disabled={calculatingEta}
          >
            <Navigation className="size-3.5" />
            {calculatingEta ? "Calcul en cours..." : "Calculer l'ETA"}
          </Button>
        ) : (
          <div className="text-xs space-y-2 border-t pt-2.5">
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 font-medium">
              <div className="text-muted-foreground">Dist. restante</div>
              <div className="text-right">{etaResult.distanceRestante} km</div>
              <div className="text-muted-foreground">Vit. moyenne</div>
              <div className="text-right">{etaResult.vitesseMoyenne} km/h</div>
              <div className="text-muted-foreground font-semibold">Temps estimé</div>
              <div className="text-right text-primary font-semibold">
                {etaResult.tempsEstime}
              </div>
              <div className="text-muted-foreground font-semibold">H. d&apos;arrivée</div>
              <div className="text-right text-primary font-semibold">
                {etaResult.arriveeEstimee}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full h-7 text-[10px] mt-1"
              onClick={() => setEtaResult(null)}
            >
              Réinitialiser
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default GeospatialMap;
