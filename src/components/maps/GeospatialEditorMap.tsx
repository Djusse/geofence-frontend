"use client";

import { tr } from "@/i18n/tr";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Polygon,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { LatLng } from "./GeospatialMap";

export type GeospatialEditMode = "cercle" | "polygone" | "trajet" | "view";

interface GeospatialEditorMapProps {
  mode: GeospatialEditMode;
  centre?: LatLng;
  rayonMetres?: number;
  polygonePoints?: LatLng[];
  trajetPoints?: LatLng[];
  onMapClick?: (point: LatLng) => void;
  hauteur?: number;
}

function MapClickHandler({
  mode,
  onMapClick,
}: {
  mode: GeospatialEditMode;
  onMapClick?: (point: LatLng) => void;
}) {
  useMapEvents({
    click(e) {
      if (mode === "view" || !onMapClick) return;
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/** Cadre la carte sur le cercle, pour que la zone reste visible quel que soit son rayon. */
function CadrerCercle({ centre, rayon }: { centre: LatLng; rayon: number }) {
  const map = useMap();
  const { lat, lng } = centre;
  useEffect(() => {
    map.fitBounds(L.latLng(lat, lng).toBounds(rayon * 2.4), { maxZoom: 17, animate: false });
  }, [map, lat, lng, rayon]);
  return null;
}

const DEFAULT_CENTER: LatLng = { lat: 3.8634, lng: 11.5165 };

export function GeospatialEditorMap({
  mode,
  centre,
  rayonMetres = 500,
  polygonePoints = [],
  trajetPoints = [],
  onMapClick,
  hauteur = 320,
}: GeospatialEditorMapProps) {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "/leaflet/marker-icon-2x.png",
      iconUrl: "/leaflet/marker-icon.png",
      shadowUrl: "/leaflet/marker-shadow.png",
    });
  }, []);

  const mapCenter = centre ?? trajetPoints[0] ?? polygonePoints[0] ?? DEFAULT_CENTER;

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl border"
      style={{ height: hauteur }}
    >
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler mode={mode} onMapClick={onMapClick} />

        {centre && mode === "cercle" && (
          <>
            <CadrerCercle centre={centre} rayon={rayonMetres} />
            <Marker position={[centre.lat, centre.lng]} />
            <Circle
              center={[centre.lat, centre.lng]}
              radius={rayonMetres}
              pathOptions={{
                color: "#f35704",
                fillColor: "#f35704",
                fillOpacity: 0.15,
                weight: 2,
              }}
            />
          </>
        )}

        {polygonePoints.length > 0 && (
          <>
            {polygonePoints.map((p, i) => (
              <Marker key={`poly-${i}`} position={[p.lat, p.lng]} />
            ))}
            {polygonePoints.length >= 2 && (
              <Polyline
                positions={polygonePoints.map((p) => [p.lat, p.lng])}
                pathOptions={{ color: "#f35704", weight: 2, dashArray: "4 4" }}
              />
            )}
            {polygonePoints.length >= 3 && (
              <Polygon
                positions={polygonePoints.map((p) => [p.lat, p.lng])}
                pathOptions={{
                  color: "#f35704",
                  fillColor: "#f35704",
                  fillOpacity: 0.12,
                  weight: 2,
                }}
              />
            )}
          </>
        )}

        {trajetPoints.length > 0 && (
          <>
            {trajetPoints.map((p, i) => (
              <Marker key={`route-${i}`} position={[p.lat, p.lng]} />
            ))}
            {trajetPoints.length >= 2 && (
              <Polyline
                positions={trajetPoints.map((p) => [p.lat, p.lng])}
                pathOptions={{ color: "#f35704", weight: 4, opacity: 0.85 }}
              />
            )}
          </>
        )}
      </MapContainer>

      {mode !== "view" && (
        <div className="pointer-events-none absolute bottom-2 left-2 right-2 z-[1000] rounded-lg bg-background/90 px-3 py-2 text-center text-xs text-muted-foreground backdrop-blur">
          {mode === "cercle" &&
            tr("Cliquez sur la carte pour placer le centre du cercle.")}
          {mode === "polygone" &&
            tr("Cliquez pour ajouter des points au polygone (minimum 3).")}
          {mode === "trajet" &&
            tr("Cliquez pour ajouter des points de passage dans l'ordre du trajet.")}
        </div>
      )}
    </div>
  );
}

export default GeospatialEditorMap;
