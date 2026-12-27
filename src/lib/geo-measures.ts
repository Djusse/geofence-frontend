/** Positions, zones et trajets d'un paramètre, sous la forme attendue par les cartes. */
import type { LatLng, RouteConfig, ZoneConfig } from "@/components/maps/GeospatialMap";
import { TypeParametre, type Parametre } from "@/types/objects";

/** Position contenue dans une mesure : `{lat,lng}` ou GeoJSON, parfois rangée sous le nom du paramètre. */
export function positionDe(valeur: unknown): LatLng | null {
  try {
    let d = typeof valeur === "string" ? JSON.parse(valeur) : valeur;
    if (d && typeof d === "object" && !("lat" in d) && !("position" in d) && !("coordinates" in d) && Object.values(d).length === 1) {
      d = Object.values(d)[0];
    }
    const c = d?.position?.coordinates ?? d?.coordinates;
    const lat = Number(c ? c[1] : d?.lat ?? NaN), lng = Number(c ? c[0] : d?.lng ?? NaN);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  } catch {
    return null;
  }
}

export function zonesDe(p: Parametre | undefined): { zones: ZoneConfig[]; routes: RouteConfig[] } {
  const c = p?.type === TypeParametre.GEOSPATIAL ? p.configuration : undefined;
  if (!c) return { zones: [], routes: [] };
  const point = ([lng, lat]: number[]): LatLng => ({ lat, lng });
  const interdite = (z: { regles?: { type: string }[] }) =>
    z.regles?.some((r) => r.type === "ENTREE" || r.type === "INTERIEUR") ?? false;
  return {
    zones: [
      ...(c.zonesCercle ?? []).filter((z) => z.estActive).map((z): ZoneConfig => ({
        type: "cercle", centre: point(z.centre.coordinates), rayon: z.rayonMetres, nom: z.nom, interdite: interdite(z),
      })),
      ...(c.zonesPolygone ?? []).filter((z) => z.estActive).map((z): ZoneConfig => ({
        type: "polygone", points: (z.polygone.coordinates[0] ?? []).map(point), nom: z.nom, interdite: interdite(z),
      })),
    ],
    routes: c.trajetPredefini?.estActive
      ? [{ nom: c.trajetPredefini.nom, points: c.trajetPredefini.ligne.coordinates.map(point), tolerance: c.trajetPredefini.toleranceMetres }]
      : [],
  };
}

/** Distance en mètres entre deux points (formule de haversine). */
function distance(a: LatLng, b: LatLng): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2
    + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(h));
}

export function dansLaZone(p: LatLng, z: ZoneConfig): boolean {
  if (z.type === "cercle") return !!z.centre && distance(p, z.centre) <= (z.rayon ?? 0);
  const c = z.points ?? [];
  let dedans = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    if (c[i].lat > p.lat !== c[j].lat > p.lat
      && p.lng < ((c[j].lng - c[i].lng) * (p.lat - c[i].lat)) / (c[j].lat - c[i].lat) + c[i].lng) dedans = !dedans;
  }
  return dedans;
}
