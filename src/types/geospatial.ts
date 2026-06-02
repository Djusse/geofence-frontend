/**
 * PostGIS-compatible geospatial types following the GeoJSON standard.
 *
 * Coordinate order: [longitude, latitude] as per GeoJSON RFC 7946.
 * All geometry types map directly to PostGIS geometry columns.
 *
 * Requirements: 4.3, 4.6, 4.7
 */

// ---------------------------------------------------------------------------
// GeoJSON primitive coordinate types
// ---------------------------------------------------------------------------

/**
 * A GeoJSON position: [longitude, latitude] with optional altitude.
 * Longitude: -180 to 180, Latitude: -90 to 90.
 */
export type PositionGeoJSON =
  | [longitude: number, latitude: number]
  | [longitude: number, latitude: number, altitude: number];

// ---------------------------------------------------------------------------
// PostGIS-compatible geometry types
// ---------------------------------------------------------------------------

/**
 * GeoJSON Point geometry — maps to PostGIS `geometry(Point, 4326)`.
 * Used for device positions and zone centres.
 */
export interface PointGeoJSON {
  type: "Point";
  coordinates: PositionGeoJSON;
}

/**
 * GeoJSON Polygon geometry — maps to PostGIS `geometry(Polygon, 4326)`.
 * The first and last positions of each ring MUST be identical (closed ring).
 * The first ring is the exterior; subsequent rings are holes.
 */
export interface PolygoneGeoJSON {
  type: "Polygon";
  coordinates: PositionGeoJSON[][];
}

/**
 * GeoJSON LineString geometry — maps to PostGIS `geometry(LineString, 4326)`.
 * Used for predefined routes (trajets prédéfinis).
 */
export interface LigneGeoJSON {
  type: "LineString";
  coordinates: PositionGeoJSON[];
}

// ---------------------------------------------------------------------------
// Domain geospatial types
// ---------------------------------------------------------------------------

/**
 * Circular zone: a centre point + radius in metres.
 * Maps to PostGIS `ST_Buffer(ST_GeomFromGeoJSON(centre), rayon)`.
 */
export interface ZoneCercle {
  /** GeoJSON Point representing the centre of the circle. */
  centre: PointGeoJSON;
  /** Radius in metres (must be > 0). */
  rayonMetres: number;
}

/**
 * Polygonal zone: an arbitrary closed polygon.
 * Maps to PostGIS `geometry(Polygon, 4326)`.
 */
export interface ZonePolygone {
  /** GeoJSON Polygon representing the zone boundary. */
  polygone: PolygoneGeoJSON;
}

/**
 * A single waypoint on a predefined route.
 */
export interface PointPassage {
  /** Position of the waypoint. */
  position: PositionGeoJSON;
  /** 1-based order index along the route. */
  ordre: number;
  /** Optional expected arrival time at this waypoint (ISO 8601). */
  heureAttendue?: string;
}

/**
 * Predefined route: an ordered sequence of waypoints with a proximity tolerance.
 * Maps to PostGIS `geometry(LineString, 4326)`.
 */
export interface TrajetPredefini {
  /** GeoJSON LineString connecting all waypoints in order. */
  ligne: LigneGeoJSON;
  /** Ordered waypoints with optional timing information. */
  pointsPassage: PointPassage[];
  /** Acceptable deviation from the route in metres (must be > 0). */
  toleranceMetres: number;
}

/**
 * A geospatial measurement value: the current position of a monitored object.
 * Maps to PostGIS `geometry(Point, 4326)`.
 */
export interface MesureGeospatiale {
  /** GeoJSON Point representing the measured position. */
  position: PointGeoJSON;
  /** Altitude in metres above sea level (optional). */
  altitudeMetres?: number;
  /** Horizontal accuracy in metres (optional). */
  precisionMetres?: number;
  /** Speed in km/h at the time of measurement (optional). */
  vitesseKmh?: number;
  /** Heading in degrees (0–360, optional). */
  capDegres?: number;
}

// ---------------------------------------------------------------------------
// Zone / route rule types
// ---------------------------------------------------------------------------

/** The type of spatial event that triggers an alert. */
export enum TypeRegleZone {
  ENTREE = "ENTREE",
  SORTIE = "SORTIE",
  INTERIEUR = "INTERIEUR",
  EXTERIEUR = "EXTERIEUR",
}

/** What action to take when a zone rule is triggered. */
export enum ActionRegleZone {
  ALERTE = "ALERTE",
  JOURNAL = "JOURNAL",
  LES_DEUX = "LES_DEUX",
}

/** A single rule attached to a zone or route. */
export interface RegleZone {
  type: TypeRegleZone;
  action: ActionRegleZone;
  severite: "info" | "avertissement" | "critique";
}

// ---------------------------------------------------------------------------
// Geospatial parameter configuration
// ---------------------------------------------------------------------------

/**
 * Full configuration for a GEOSPATIAL parameter.
 * A parameter may have multiple zones and/or a predefined route.
 */
export interface ParametreGeospatial {
  /** Circular zones associated with this parameter. */
  zonesCercle: ZoneCercleAvecRegles[];
  /** Polygonal zones associated with this parameter. */
  zonesPolygone: ZonePolygoneAvecRegles[];
  /** Optional predefined route for this parameter. */
  trajetPredefini?: TrajetPredefiniAvecRegles;
}

export interface ZoneCercleAvecRegles extends ZoneCercle {
  id: string;
  nom: string;
  regles: RegleZone[];
  estActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ZonePolygoneAvecRegles extends ZonePolygone {
  id: string;
  nom: string;
  regles: RegleZone[];
  estActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TrajetPredefiniAvecRegles extends TrajetPredefini {
  id: string;
  nom: string;
  regles: RegleZone[];
  estActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// ETA estimation
// ---------------------------------------------------------------------------

/**
 * Estimated Time of Arrival calculation result.
 * Displayed in the geospatial map component on demand.
 */
export interface EstimationETA {
  /** Distance remaining to the destination in metres. */
  distanceRestanteMetres: number;
  /** Average speed calculated from recent measurements in km/h. */
  vitesseMoyenneKmh: number;
  /** Estimated arrival time (ISO 8601). */
  heureArriveeEstimee: string;
  /** Confidence level of the estimate (0–1). */
  niveauConfiance: number;
  /** Timestamp when the estimate was calculated (ISO 8601). */
  calculeAt: string;
}
