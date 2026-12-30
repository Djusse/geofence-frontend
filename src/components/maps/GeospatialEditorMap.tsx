"use client";

/** Carte où l'on place une zone (cercle, tracé libre) ou un trajet. Les points se déplacent à la souris. */

import { useEffect, useMemo, useState } from "react";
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
import { contourSansCroisement } from "@/lib/zone-shape";
import type { LatLng } from "./GeospatialMap";

export type GeospatialEditMode = "cercle" | "polygone" | "trajet";

interface GeospatialEditorMapProps {
  mode: GeospatialEditMode;
  centre?: LatLng;
  rayonMetres?: number;
  polygonePoints?: LatLng[];
  trajetPoints?: LatLng[];
  onMapClick?: (point: LatLng) => void;
  /** Déplacement d'un point ; index 0 pour le centre du cercle. */
  onMovePoint?: (index: number, point: LatLng) => void;
  hauteur?: number;
}

function MapClickHandler({ onMapClick }: { onMapClick?: (point: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onMapClick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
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

/** Cadre une fois la carte sur le tracé déjà enregistré ; ensuite, elle ne bouge plus sous la souris. */
function CadrerTrace({ points }: { points: LatLng[] }) {
  const map = useMap();
  const [initiaux] = useState(points);
  useEffect(() => {
    if (initiaux.length > 1) map.fitBounds(L.latLngBounds(initiaux), { padding: [36, 36], maxZoom: 17, animate: false });
  }, [map, initiaux]);
  return null;
}

const DEFAULT_CENTER: LatLng = { lat: 3.8634, lng: 11.5165 };
const TRAIT = { color: "#f35704", fillColor: "#f35704", fillOpacity: 0.14, weight: 2.5 };

/** Poignée ronde, numérotée quand l'ordre compte (trajet). */
function poignee(numero?: number) {
  const taille = numero ? 24 : 16;
  return L.divIcon({
    className: "",
    iconSize: [taille, taille],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${taille}px;height:${taille}px;border-radius:9999px;background:#fff;border:3px solid #f35704;box-shadow:0 1px 4px rgb(6 25 57/.35);font:600 11px/1 inherit;color:#061939">${numero ?? ""}</span>`,
  });
}

export function GeospatialEditorMap({
  mode,
  centre,
  rayonMetres = 500,
  polygonePoints = [],
  trajetPoints = [],
  onMapClick,
  onMovePoint,
  hauteur = 320,
}: GeospatialEditorMapProps) {
  const points = mode === "cercle" ? (centre ? [centre] : []) : mode === "polygone" ? polygonePoints : trajetPoints;
  const contour = useMemo(() => contourSansCroisement(polygonePoints), [polygonePoints]);
  const icones = useMemo(
    () => points.map((_, i) => poignee(mode === "trajet" ? i + 1 : undefined)),
    // Une icône par point : seule leur quantité compte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points.length, mode],
  );
  const mapCenter = points[0] ?? DEFAULT_CENTER;

  return (
    <div className="relative isolate w-full overflow-hidden rounded-xl border" style={{ height: hauteur }}>
      <MapContainer
        center={[mapCenter.lat, mapCenter.lng]}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%", cursor: "crosshair" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler onMapClick={onMapClick} />

        {mode === "cercle" && centre && (
          <>
            <CadrerCercle centre={centre} rayon={rayonMetres} />
            <Circle center={centre} radius={rayonMetres} pathOptions={TRAIT} interactive={false} />
          </>
        )}
        {mode === "polygone" && (
          <>
            <CadrerTrace points={polygonePoints} />
            {contour.length === 2 && <Polyline positions={contour} pathOptions={TRAIT} interactive={false} />}
            {contour.length > 2 && <Polygon positions={contour} pathOptions={TRAIT} interactive={false} />}
          </>
        )}
        {mode === "trajet" && (
          <>
            <CadrerTrace points={trajetPoints} />
            {trajetPoints.length > 1 && (
              <Polyline positions={trajetPoints} pathOptions={{ ...TRAIT, weight: 4 }} interactive={false} />
            )}
          </>
        )}

        {points.map((p, i) => (
          <Marker
            key={i}
            position={p}
            icon={icones[i]}
            draggable={!!onMovePoint}
            eventHandlers={{
              dragend: (e) => {
                const { lat, lng } = (e.target as L.Marker).getLatLng();
                onMovePoint?.(i, { lat, lng });
              },
            }}
          />
        ))}
      </MapContainer>
    </div>
  );
}

export default GeospatialEditorMap;
