/**
 * Scène 3D du hero : une ville de nuit et, au centre, un dépôt logistique surveillé.
 *
 * Ce module dépend de Three.js : il est chargé à la demande par `HeroDemo`.
 * Repère : le sol est le plan (x, z), y monte ; la caméra regarde depuis (-x, +z),
 * donc les hautes tours sont placées au fond (z négatif) pour ne rien masquer.
 */
import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry,
  CanvasTexture, Color, DirectionalLight, DoubleSide, EdgesGeometry, Fog, Group, IcosahedronGeometry,
  InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight,
  Points, PointsMaterial, Quaternion, RepeatWrapping, Scene, ShaderMaterial, Shape,
  ShapeGeometry, SRGBColorSpace, UniformsLib, UniformsUtils, Vector3, WebGLRenderer,
} from "three";

type Point = readonly [x: number, z: number];

const NIGHT = 0x0f172a;
const CALM = new Color(0x67e3f9);
const ALERT = new Color(0xff6b00);

/** Rues nord-sud et est-ouest. Le dépôt occupe tout l'espace entre ±9,6 et -11…9. */
const STREETS_X = [-34, -27.5, -21.5, -15.5, -9.6, -3.2, 3.2, 9.6, 15.5, 21.5, 28, 35];
const STREETS_Z = [-47, -41, -35, -29, -23, -17, -11, -5, 1, 9, 15, 21, 27];
const RIVER_ROW = -23;
/** Rues qui franchissent le fleuve ; les autres s'arrêtent aux quais. */
const BRIDGES = [-21.5, -9.6, 9.6, 21.5];
const PARKS = new Set(["9.6,-17", "-15.5,-5", "21.5,1", "-3.2,9"]);
const ROAD_HALF = 0.8;

const FENCE: Point[] = [[-8.7, -10.1], [8.7, -10.1], [8.7, 8.1], [-4, 8.1], [-8.7, 3.4]];
const FENCE_HEIGHT = 2.3;

/** Le camion quitte le dépôt par z = 1, fait le tour d'un pâté de maisons et revient. */
const TRUCK_LOOP: Point[] = [[-5.5, -2.7], [-5.5, 1], [15.5, 1], [15.5, -5], [9.6, -5], [9.6, -2.7]];
/** Départ choisi pour que le camion sorte environ 4 s après l'ouverture de la page. */
const TRUCK_START = 10;
/** Il roule au pas dans le dépôt : le temps de jouer les deux autres scénarios. */
const SPEED_INSIDE = 1.95;
const SPEED_OUTSIDE = 3.1;
const LOOP_LENGTH = TRUCK_LOOP.reduce((sum, [x, z], i) => {
  const [nx, nz] = TRUCK_LOOP[(i + 1) % TRUCK_LOOP.length];
  return sum + Math.hypot(nx - x, nz - z);
}, 0);
/** Distance parcourue, sur un tour, quand le camion repasse la clôture. */
const TRUCK_RETURN = 39.8;
/** Position figée quand les animations sont désactivées : le camion vient de sortir. */
const TRUCK_STILL = 22.5;

/** Objets suivis dans le dépôt : chambre froide, puis pompe. */
const SENSORS: [number, number, number][] = [[1.4, 1.75, 5.2], [6.9, 2.1, -8.4]];

/** Volumes mis en évidence quand le capteur correspondant déclenche une alerte. */
const HIGHLIGHTS: { center: Vec; size: Vec }[] = [
  { center: [1, 0.95, 5.25], size: [6.8, 1.75, 4.1] },
  { center: [7.2, 1.1, -8.6], size: [1.9, 2.1, 1.9] },
];

/** Alerte en cours : camion hors zone, chambre froide trop chaude, pompe arrêtée. */
export type HeroScenario = "truck" | "cold" | "pump";
const SENSOR_SCENARIOS: HeroScenario[] = ["cold", "pump"];

/** Températures de la chambre froide ; la règle se déclenche au-dessus de 8 °C. */
const COLD_NORMAL = 3.8;
const COLD_PEAK = 9.2;

export interface HeroCityFrame {
  /** Alerte en cours, ou `null` quand tout va bien. */
  scenario: HeroScenario | null;
  /** Température affichée pour la chambre froide (°C). */
  temperature: number;
  /** Positions à l'écran (px) des étiquettes HTML. */
  truck: { x: number; y: number };
  sensors: { x: number; y: number }[];
}

interface Options {
  onFrame: (frame: HeroCityFrame) => void;
  still: boolean;
}

/** Générateur déterministe : la ville est identique à chaque visite. */
function createRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function alongLoop(loop: Point[], distance: number): [number, number] {
  const length = (i: number) => {
    const [p, q] = [loop[i], loop[(i + 1) % loop.length]];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  };
  const total = loop.reduce((sum, _, i) => sum + length(i), 0);
  let d = ((distance % total) + total) % total;
  for (let i = 0; i < loop.length; i++) {
    const l = length(i);
    if (d <= l) {
      const [p, q] = [loop[i], loop[(i + 1) % loop.length]];
      return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l];
    }
    d -= l;
  }
  return [loop[0][0], loop[0][1]];
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/**
 * Scénarios des capteurs, calés sur la distance parcourue par le camion depuis
 * son retour au dépôt : ils ne chevauchent donc jamais sa sortie de zone.
 */
function sensorState(distance: number): { scenario: HeroScenario | null; temperature: number } {
  const laps = distance - TRUCK_RETURN;
  if (laps < 0) return { scenario: null, temperature: COLD_NORMAL };
  const u = laps % LOOP_LENGTH;
  const rise = clamp01((u - 1) / 4) - clamp01((u - 13.5) / 3);
  const temperature = COLD_NORMAL + (COLD_PEAK - COLD_NORMAL) * rise;
  const scenario = temperature > 8 ? "cold" : u > 18 && u < 28.5 ? "pump" : null;
  return { scenario, temperature };
}

function insideFence(x: number, z: number) {
  let inside = false;
  for (let i = 0, j = FENCE.length - 1; i < FENCE.length; j = i++) {
    const [xi, zi] = FENCE[i];
    const [xj, zj] = FENCE[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// ---------------------------------------------------------------------------
// Géométrie fusionnée : toute la ville tient en deux maillages et un jeu d'arêtes
// ---------------------------------------------------------------------------

type Vec = [number, number, number];

class Batch {
  private positions: number[] = [];
  private normals: number[] = [];
  private uvs: number[] = [];
  private colors: number[] = [];

  /** Quadrilatère a-b-c-d (sens antihoraire vu de face). */
  quad(a: Vec, b: Vec, c: Vec, d: Vec, normal: Vec, color: Color, uv: number[] = [0, 0, 0, 0]) {
    const [u0, v0, u1, v1] = uv;
    const corners: [Vec, number, number][] = [
      [a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1],
    ];
    for (const [p, u, v] of corners) {
      this.positions.push(...p);
      this.normals.push(...normal);
      this.uvs.push(u, v);
      this.colors.push(color.r, color.g, color.b);
    }
  }

  build() {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.positions), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(this.normals), 3));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(this.uvs), 2));
    g.setAttribute("color", new BufferAttribute(new Float32Array(this.colors), 3));
    return g;
  }
}

const WINDOW_W = 0.2;
const WINDOW_H = 0.27;
const TILE = 16;

class CityBuilder {
  /** Façades texturées (fenêtres). */
  readonly facades = new Batch();
  /** Toits, trottoirs et volumes sans fenêtre. */
  readonly solids = new Batch();
  readonly edges: number[] = [];
  readonly trees: Vec[] = [];
  readonly lamps: number[] = [];

  constructor(readonly random: () => number) {}

  /** Prisme vertical à base polygonale (sens antihoraire vu de dessus : x vers z). */
  prism(base: Point[], y0: number, y1: number, wall: Color, roof: Color, windows: boolean, outline = true) {
    const batch = windows ? this.facades : this.solids;
    const offsetU = Math.floor(this.random() * TILE);
    const offsetV = Math.floor(this.random() * TILE);
    const floors = Math.max(1, Math.round((y1 - y0) / WINDOW_H));
    const cx = base.reduce((s, p) => s + p[0], 0) / base.length;
    const cz = base.reduce((s, p) => s + p[1], 0) / base.length;
    let u = offsetU;
    base.forEach((p, i) => {
      const q = base[(i + 1) % base.length];
      const width = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const normal: Vec = [-(q[1] - p[1]) / width, 0, (q[0] - p[0]) / width];
      const bays = Math.max(1, Math.round(width / WINDOW_W));
      batch.quad(
        [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]],
        normal, wall, [u / TILE, offsetV / TILE, (u + bays) / TILE, (offsetV + floors) / TILE],
      );
      u += bays;
      // Toit en éventail
      this.solids.quad([cx, y1, cz], [p[0], y1, p[1]], [q[0], y1, q[1]], [q[0], y1, q[1]], [0, 1, 0], roof);
      if (outline) this.edges.push(p[0], y1, p[1], q[0], y1, q[1]);
    });
  }

  box(x: number, z: number, w: number, d: number, y0: number, y1: number, wall: Color, roof: Color, windows = true, outline = true) {
    const [hw, hd] = [w / 2, d / 2];
    this.prism(
      [[x - hw, z + hd], [x + hw, z + hd], [x + hw, z - hd], [x - hw, z - hd]],
      y0, y1, wall, roof, windows, outline,
    );
  }

  cylinder(x: number, z: number, r: number, y0: number, y1: number, wall: Color, roof: Color, windows: boolean, sides = 24) {
    const base = Array.from({ length: sides }, (_, i): Point => {
      const a = (-i / sides) * Math.PI * 2;
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    });
    this.prism(base, y0, y1, wall, roof, windows);
  }
}

const shade = (hex: number, k = 1) => new Color(hex).multiplyScalar(k);

const COLORS = {
  sidewalk: shade(0x33435f),
  grass: shade(0x24474f),
  yard: shade(0x2f3f5c),
  roof: shade(0x56698c),
  unit: shade(0x7f92b5),
  warehouse: shade(0xa3b2cc),
  warehouseRoof: shade(0xb9c6dc),
  metal: shade(0xd3ddec),
  accent: shade(0x4f6fa8),
  door: shade(0x1b2a45),
  paint: shade(0xe8effa),
};

/** Immeuble dont la silhouette dépend de sa hauteur. */
function addBuilding(city: CityBuilder, x: number, z: number, w: number, d: number, h: number) {
  const { random } = city;
  const wall = shade([0x8596b4, 0x7487aa, 0x9aa7bd][Math.floor(random() * 3)], 0.7 + random() * 0.45);
  const roof = COLORS.roof.clone().multiplyScalar(0.8 + random() * 0.5);
  const units = (cx: number, cz: number, rw: number, rd: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const [uw, ud] = [0.14 + random() * 0.22, 0.14 + random() * 0.22];
      city.box(
        cx + (random() - 0.5) * (rw - uw - 0.15), cz + (random() - 0.5) * (rd - ud - 0.15),
        uw, ud, y, y + 0.08 + random() * 0.14, COLORS.unit, COLORS.unit, false, false,
      );
    }
  };

  if (h > 3.4) {
    // Tour : socle, fût, retraits successifs, couronnement
    const podium = 0.5 + random() * 0.4;
    city.box(x, z, w, d, 0.08, podium, wall, roof);
    const side = Math.min(w, d);
    if (random() < 0.24) {
      const r = side * 0.4;
      city.cylinder(x, z, r, podium, h, wall, roof, true);
      city.cylinder(x, z, r * 0.55, h, h + 0.3, COLORS.unit, roof, false);
    } else {
      const [sw, sd] = [w * 0.8, d * 0.8];
      const step = podium + (h - podium) * (0.55 + random() * 0.25);
      const [dx, dz] = [(random() - 0.5) * w * 0.12, (random() - 0.5) * d * 0.12];
      city.box(x, z, sw, sd, podium, step, wall, roof);
      city.box(x + dx, z + dz, sw * 0.72, sd * 0.72, step, h, wall, roof);
      units(x + dx, z + dz, sw * 0.7, sd * 0.7, h, 2);
    }
    if (random() < 0.5) city.edges.push(x, h, z, x, h + 0.7 + random() * 0.9, z);
    return;
  }

  if (h > 1.2 && Math.min(w, d) > 1.3 && random() < 0.45) {
    // Plan en L autour d'une cour
    const t = 0.52;
    city.box(x, z - (d * (1 - t)) / 2, w, d * t, 0.08, h, wall, roof);
    city.box(x - (w * (1 - t)) / 2, z + (d * t) / 2, w * t, d * (1 - t), 0.08, h * 0.78, wall, roof);
    units(x, z - (d * (1 - t)) / 2, w, d * t, h, 2);
    return;
  }
  city.box(x, z, w, d, 0.08, h, wall, roof);
  if (h > 1.4 && random() < 0.5) city.box(x, z, w * 0.62, d * 0.62, h, h + 0.35, wall, roof);
  else units(x, z, w, d, h, 1 + Math.floor(random() * 3));
}

/** Découpe récursive d'un îlot en parcelles de tailles variées. */
function subdivide(random: () => number, x0: number, z0: number, x1: number, z1: number, out: number[][]) {
  const [w, d] = [x1 - x0, z1 - z0];
  const longest = Math.max(w, d);
  if (longest < 1.9 || (longest < 2.9 && random() < 0.45)) {
    out.push([x0, z0, x1, z1]);
    return;
  }
  const t = 0.36 + random() * 0.28;
  const gap = 0.09;
  if (w > d) {
    subdivide(random, x0, z0, x0 + w * t - gap, z1, out);
    subdivide(random, x0 + w * t + gap, z0, x1, z1, out);
  } else {
    subdivide(random, x0, z0, x1, z0 + d * t - gap, out);
    subdivide(random, x0, z0 + d * t + gap, x1, z1, out);
  }
}

function buildingHeight(random: () => number, x: number, z: number) {
  const hill = (cx: number, cz: number, spread: number) =>
    Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / spread);
  const downtown = 11 * hill(10, -32, 150) + 5.5 * hill(29, -13, 60);
  let h = 0.65 + random() * 1.15 + downtown * (0.35 + random() * 0.75);
  // Rien ne doit masquer le dépôt ni le trajet du camion
  if (z > 8 || x < -9) h = Math.min(h, 0.6 + random() * 0.9);
  if (z > -6 && x > 9 && x < 22) h = Math.min(h, 0.55 + random() * 0.6);
  return h;
}

function addBlock(city: CityBuilder, x0: number, z0: number, x1: number, z1: number, park: boolean) {
  const { random } = city;
  const [cx, cz, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  city.box(cx, cz, w, d, 0, 0.08, COLORS.sidewalk, park ? COLORS.grass : COLORS.sidewalk, false, false);

  for (let t = 0.6; t < w; t += 1.9) city.lamps.push(x0 + t, 0.5, z0 + 0.08, x0 + t, 0.5, z1 - 0.08);
  for (let t = 1.2; t < d; t += 1.9) city.lamps.push(x0 + 0.08, 0.5, z0 + t, x1 - 0.08, 0.5, z0 + t);

  if (park) {
    for (let i = 0; i < 70; i++) {
      const s = 0.14 + random() * 0.17;
      city.trees.push([x0 + 0.3 + random() * (w - 0.6), s, z0 + 0.3 + random() * (d - 0.6)]);
    }
    return;
  }
  for (let t = 0.9; t < w; t += 1.15) {
    if (random() < 0.7) city.trees.push([x0 + t, 0.13 + random() * 0.05, z1 - 0.17]);
  }
  const lots: number[][] = [];
  subdivide(random, x0 + 0.34, z0 + 0.34, x1 - 0.34, z1 - 0.34, lots);
  for (const [a, b, c, e] of lots) {
    addBuilding(city, (a + c) / 2, (b + e) / 2, c - a, e - b, buildingHeight(random, (a + c) / 2, (b + e) / 2));
  }
}

/** Entrepôt à toiture en sheds (dents de scie). */
function addWarehouse(city: CityBuilder, x0: number, z0: number, x1: number, z1: number, h: number, sheds: number) {
  city.box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0.08, h, COLORS.warehouse, COLORS.warehouseRoof, false);
  const step = (x1 - x0) / sheds;
  for (let i = 0; i < sheds; i++) {
    const [a, b, top] = [x0 + i * step, x0 + (i + 1) * step, h + 0.42];
    const slope = Math.hypot(step, 0.42);
    const n: Vec = [0.42 / slope, step / slope, 0];
    city.solids.quad([a, top, z1], [b, h, z1], [b, h, z0], [a, top, z0], n, COLORS.warehouseRoof);
    city.solids.quad([a, h, z0], [a, h, z1], [a, top, z1], [a, top, z0], [-1, 0, 0], COLORS.metal);
    city.solids.quad([a, h, z1], [b, h, z1], [a, top, z1], [a, top, z1], [0, 0, 1], COLORS.warehouse);
    city.edges.push(a, top, z0, a, top, z1, a, top, z1, b, h, z1);
  }
  // Portes de quai
  for (let x = x0 + 0.7; x < x1 - 0.4; x += 1.05) {
    city.solids.quad([x, 0.1, z1 + 0.01], [x + 0.6, 0.1, z1 + 0.01], [x + 0.6, 0.72, z1 + 0.01], [x, 0.72, z1 + 0.01], [0, 0, 1], COLORS.door);
  }
}

function addParkedTruck(city: CityBuilder, x: number, z: number) {
  city.box(x, z, 0.4, 1.15, 0.2, 0.72, COLORS.metal, COLORS.paint, false);
  city.box(x, z + 0.78, 0.38, 0.3, 0.16, 0.56, COLORS.warehouse, COLORS.metal, false);
}

function addDepot(city: CityBuilder) {
  const outline = [...FENCE].map(([x, z]): Point => [x * 1.02, z * 1.02]).reverse();
  city.prism(outline, 0, 0.08, COLORS.sidewalk, COLORS.yard, false, false);

  addWarehouse(city, -7.8, -9.4, 3.6, -5.2, 1.35, 6);
  addWarehouse(city, -2.2, 3.4, 4.2, 7.1, 1.25, 4);
  // Cuves et station de pompage
  for (const [x, z, r, h] of [[5.4, -8.5, 0.75, 1.5], [7.2, -8.6, 0.75, 1.9], [6.4, -6.7, 0.6, 1.2]]) {
    city.cylinder(x, z, r, 0.08, h, COLORS.metal, COLORS.paint, false);
    city.cylinder(x, z, r * 0.3, h, h + 0.12, COLORS.unit, COLORS.metal, false, 12);
  }
  city.box(6.4, -7.7, 2, 0.12, 0.5, 0.62, COLORS.metal, COLORS.metal, false, false);
  // Bureaux
  city.box(6.8, 5.8, 2.4, 2.6, 0.08, 1.9, COLORS.warehouse, COLORS.roof, true);
  city.box(6.8, 5.8, 1.3, 1.5, 1.9, 2.3, COLORS.warehouse, COLORS.roof, true);
  // Remorques à quai et conteneurs
  for (const x of [-6.8, -5.7, -3.6, -2.5, -0.4, 1.7]) addParkedTruck(city, x, -4.5);
  const containers = [COLORS.accent, COLORS.metal, COLORS.warehouse, COLORS.unit];
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 2; column++) {
      const levels = 1 + ((row * 2 + column * 3) % 3);
      for (let level = 0; level < levels; level++) {
        const color = containers[(row + column * 2 + level) % 4];
        city.box(-7.75 + column * 1.1, -1.9 + row * 0.62, 1, 0.42, 0.08 + level * 0.38, 0.45 + level * 0.38, color, color, false);
      }
    }
  }
  // Marquage : places de stationnement, voie de circulation, passage piéton
  const paint = (x: number, z: number, w: number, d: number) =>
    city.solids.quad([x, 0.095, z + d], [x + w, 0.095, z + d], [x + w, 0.095, z], [x, 0.095, z], [0, 1, 0], COLORS.paint);
  for (let x = -7.3; x < 3.6; x += 1.05) paint(x, -5.1, 0.05, 1.7);
  for (let x = -4.4; x < 8.4; x += 1) paint(x, -0.88, 0.55, 0.06);
  for (let i = 0; i < 6; i++) paint(4.75 + i * 0.32, 2.2, 0.16, 0.9);
  for (let x = -2.2; x < 4.3; x += 0.8) paint(x, 2.1, 0.05, 1.1);
  // Voitures garées devant l'entrepôt frigorifique
  for (const x of [-1.8, -1, 0.6, 1.4, 3]) {
    city.box(x, 2.65, 0.34, 0.74, 0.12, 0.27, containers[Math.abs(Math.round(x)) % 4], COLORS.metal, false, false);
    city.box(x, 2.7, 0.3, 0.4, 0.27, 0.38, COLORS.door, containers[Math.abs(Math.round(x)) % 4], false, false);
  }
  // Poste de garde
  city.box(8, 2.3, 0.7, 0.9, 0.08, 0.7, COLORS.metal, COLORS.accent, false);
  // Mâts d'éclairage
  for (const [x, z] of [[-8.2, -3.6], [-8.2, 2.6], [8.2, -4], [8.2, 0], [4.6, -4], [-3, 7.6], [4.7, 7.6]]) {
    city.box(x, z, 0.05, 0.05, 0.08, 1.5, COLORS.metal, COLORS.metal, false, false);
    city.lamps.push(x, 1.5, z);
  }
  for (let t = 0; t < 7; t++) city.trees.push([-3.4 - t * 0.68, 0.22, 7.3 - t * 0.68]);
}

function facadeTextures() {
  const random = createRandom(7);
  const cell = 16;
  const make = (paint: (c: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = TILE * cell;
    paint(canvas.getContext("2d")!);
    const texture = new CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  };
  const each = (fn: (x: number, y: number) => void) => {
    for (let x = 0; x < TILE; x++) for (let y = 0; y < TILE; y++) fn(x * cell, y * cell);
  };
  const map = make((c) => {
    c.fillStyle = "#c3cde0";
    c.fillRect(0, 0, TILE * cell, TILE * cell);
    each((x, y) => {
      c.fillStyle = "#5e6f92";
      c.fillRect(x + 3, y + 3, 10, 10);
    });
  });
  const lights = make((c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, TILE * cell, TILE * cell);
    each((x, y) => {
      const r = random();
      if (r > 0.3) return;
      c.fillStyle = r < 0.11 ? "#ffe9cc" : r < 0.2 ? "#cfe0ff" : "#5f7fb5";
      c.fillRect(x + 3, y + 3, 10, 10);
    });
  });
  return { map, lights };
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const c = canvas.getContext("2d")!;
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function createTruck() {
  const truck = new Group();
  const part = (w: number, h: number, d: number, x: number, y: number, z: number, color: number) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), new MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.35 }));
    mesh.position.set(x, y, z);
    truck.add(mesh);
  };
  part(1.15, 0.62, 0.56, -0.24, 0.55, 0, 0xffffff);
  part(1.17, 0.12, 0.58, -0.24, 0.5, 0, 0xf35704);
  part(0.4, 0.46, 0.52, 0.6, 0.44, 0, 0xe6eefc);
  part(0.06, 0.2, 0.44, 0.79, 0.54, 0, 0x14305e);
  part(1.6, 0.1, 0.48, 0, 0.2, 0, 0x14305e);
  for (const x of [-0.6, -0.3, 0.58]) part(0.2, 0.2, 0.6, x, 0.14, 0, 0x0a1c3d);
  return truck;
}

// ---------------------------------------------------------------------------
// Scène
// ---------------------------------------------------------------------------

/**
 * Démarre la scène dans `container` ; renvoie la fonction d'arrêt.
 * Lève une erreur si WebGL n'est pas disponible.
 */
export function startHeroCity(container: HTMLElement, { onFrame, still }: Options) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // La ville est fixe : ses ombres sont calculées une seule fois, à la première image
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.className = "absolute inset-0 size-full";
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.fog = new Fog(NIGHT, 50, 98);
  const camera = new PerspectiveCamera(27, 1, 5, 130);

  // --- Ville
  const random = createRandom(20);
  const city = new CityBuilder(random);
  for (let i = 0; i < STREETS_X.length - 1; i++) {
    for (let j = 0; j < STREETS_Z.length - 1; j++) {
      const [x, z] = [STREETS_X[i], STREETS_Z[j]];
      if (x >= -9.6 && x < 9.6 && z >= -11 && z < 9) continue; // dépôt
      const [x0, z0, x1, z1] = [x + ROAD_HALF, z + ROAD_HALF, STREETS_X[i + 1] - ROAD_HALF, STREETS_Z[j + 1] - ROAD_HALF];
      if (z === RIVER_ROW) {
        if (!BRIDGES.includes(x)) continue;
        for (const side of [-1, 1]) {
          // Garde-corps, piles et tablier
          city.box(x + side * 0.72, (z0 + z1) / 2, 0.08, z1 - z0 + 0.6, 0.05, 0.3, COLORS.metal, COLORS.metal, false);
          for (const t of [0.12, 0.5, 0.88]) city.lamps.push(x + side * 0.72, 0.6, z0 + (z1 - z0) * t);
        }
        continue;
      }
      addBlock(city, x0, z0, x1, z1, PARKS.has(`${x},${z}`));
    }
  }
  addDepot(city);

  const textures = facadeTextures();
  const facades = new Mesh(
    city.facades.build(),
    new MeshLambertMaterial({ map: textures.map, emissiveMap: textures.lights, emissive: 0xffffff, emissiveIntensity: 1, vertexColors: true }),
  );
  const solids = new Mesh(city.solids.build(), new MeshLambertMaterial({ vertexColors: true }));
  for (const mesh of [facades, solids]) mesh.castShadow = mesh.receiveShadow = true;
  scene.add(facades, solids);

  // --- Fleuve : reflets animés, interrompus par les ponts
  const clock = { value: 0 };
  const [riverNear, riverFar] = [-17 - ROAD_HALF, RIVER_ROW + ROAD_HALF];
  const spans = [-60, ...BRIDGES, 60];
  for (let i = 0; i < spans.length - 1; i++) {
    const [x0, x1] = [spans[i] + (i ? 0.68 : 0), spans[i + 1] - (i < spans.length - 2 ? 0.68 : 0)];
    const river = new Mesh(new PlaneGeometry(x1 - x0, riverNear - riverFar), new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uTime: { value: 0 } }]),
      vertexShader: `
        #include <fog_pars_vertex>
        varying vec3 vWorld;
        void main(){
          vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
          vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        #include <fog_pars_fragment>
        varying vec3 vWorld; uniform float uTime;
        void main(){
          vec2 p = vWorld.xz;
          float wave = sin(p.x * 1.7 + uTime * 0.5 + sin(p.y * 2.3) * 1.4) * sin(p.y * 6.0 - uTime * 0.7 + sin(p.x * 0.9) * 2.0);
          float glint = smoothstep(0.72, 1.0, wave);
          float bank = smoothstep(1.6, 0.0, p.y - (${riverFar.toFixed(1)}));
          vec3 color = mix(vec3(0.012, 0.06, 0.15), vec3(0.05, 0.16, 0.34), bank) + vec3(0.32, 0.45, 0.62) * glint * 0.55;
          gl_FragColor = vec4(color, 1.0);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
      fog: true,
    }));
    river.material.uniforms.uTime = clock;
    river.rotation.x = -Math.PI / 2;
    river.position.set((x0 + x1) / 2, 0.02, (riverNear + riverFar) / 2);
    scene.add(river);
  }

  const ground = new Mesh(new PlaneGeometry(120, 120), new MeshLambertMaterial({ color: 0x1d2b45 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const edges = new BufferGeometry();
  edges.setAttribute("position", new BufferAttribute(new Float32Array(city.edges), 3));
  scene.add(new LineSegments(edges, new LineBasicMaterial({ color: 0xb9ccec, transparent: true, opacity: 0.22 })));

  // Marquage au sol
  const dashes: Matrix4[] = [];
  const flat = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
  const addDash = (x: number, z: number, along: "x" | "z") => {
    if (Math.abs(x) < 9.5 && z > -10.9 && z < 8.9) return;
    if (z > riverFar && z < riverNear && !BRIDGES.includes(x)) return;
    dashes.push(new Matrix4().compose(new Vector3(x, 0.012, z), flat, along === "x" ? new Vector3(0.42, 0.045, 1) : new Vector3(0.045, 0.42, 1)));
  };
  for (const x of STREETS_X) for (let z = -46; z < 27; z += 0.95) addDash(x, z, "z");
  for (const z of STREETS_Z) for (let x = -34; x < 35; x += 0.95) addDash(x, z, "x");
  const dashMesh = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: 0x6f92cc }), dashes.length);
  dashes.forEach((m, i) => dashMesh.setMatrixAt(i, m));
  scene.add(dashMesh);

  const treeMesh = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new MeshLambertMaterial({ color: 0x4d8088, flatShading: true }),
    city.trees.length,
  );
  city.trees.forEach(([x, s, z], i) => {
    treeMesh.setMatrixAt(i, new Matrix4().makeScale(s, s * 1.15, s).setPosition(x, 0.08 + s * 1.05, z));
  });
  treeMesh.castShadow = true;
  scene.add(treeMesh);

  const glow = glowTexture();
  const lamps = new BufferGeometry();
  lamps.setAttribute("position", new BufferAttribute(new Float32Array(city.lamps), 3));
  scene.add(new Points(lamps, new PointsMaterial({
    map: glow, color: 0xffd9ae, size: 1.5, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending,
  })));

  // --- Circulation
  const lanes = [
    ...BRIDGES.map((at) => ({ at, vertical: true })),
    ...STREETS_Z.filter((z) => z < 22 && z > -42 && z !== -5 && z !== 1).map((at) => ({ at, vertical: false })),
  ];
  const cars = Array.from({ length: 64 }, (_, i) => ({
    ...lanes[i % lanes.length],
    direction: i % 2 ? 1 : -1,
    offset: random() * 72,
    speed: 1.6 + random() * 1.6,
  }));
  const carMesh = new InstancedMesh(new BoxGeometry(0.46, 0.17, 0.22), new MeshLambertMaterial({ color: 0xc9dbfa, emissive: 0x6f8fc4, emissiveIntensity: 0.5 }), cars.length);
  carMesh.frustumCulled = false;
  const headlights = new BufferGeometry();
  headlights.setAttribute("position", new BufferAttribute(new Float32Array(cars.length * 3), 3));
  const headlightPoints = new Points(headlights, new PointsMaterial({
    map: glow, color: 0xffffff, size: 0.75, transparent: true, opacity: 0.85, depthWrite: false, blending: AdditiveBlending,
  }));
  headlightPoints.frustumCulled = false;
  scene.add(carMesh, headlightPoints);

  // --- Zone surveillée
  const tint = { value: CALM.clone() };
  const wall: number[] = [];
  const wallUv: number[] = [];
  let perimeter = 0;
  FENCE.forEach((p, i) => {
    const q = FENCE[(i + 1) % FENCE.length];
    const next = perimeter + Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (const [[x, z], u, v] of [[p, perimeter, 0], [q, next, 0], [q, next, 1], [p, perimeter, 0], [q, next, 1], [p, perimeter, 1]] as [Point, number, number][]) {
      wall.push(x, 0.08 + v * FENCE_HEIGHT, z);
      wallUv.push(u, v);
    }
    perimeter = next;
  });
  const wallGeometry = new BufferGeometry();
  wallGeometry.setAttribute("position", new BufferAttribute(new Float32Array(wall), 3));
  wallGeometry.setAttribute("uv", new BufferAttribute(new Float32Array(wallUv), 2));
  scene.add(new Mesh(wallGeometry, new ShaderMaterial({
    uniforms: { uTint: tint, uTime: clock },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uTint; uniform float uTime;
      void main(){
        float fade = pow(1.0 - vUv.y, 1.7) * 0.6;
        float px = fwidth(vUv.y);
        float base = smoothstep(max(0.035, px * 2.5), 0.0, vUv.y);
        float top = smoothstep(1.0 - max(0.02, px * 2.0), 1.0, vUv.y) * 0.8;
        float post = smoothstep(max(0.03, fwidth(vUv.x) * 1.5), 0.0, abs(fract(vUv.x / 1.5) - 0.5) * 1.5) * (1.0 - vUv.y) * 0.4;
        float sweep = smoothstep(0.09, 0.0, abs(fract(uTime * 0.22) * 1.25 - 0.1 - vUv.y)) * 0.32;
        vec3 color = mix(uTint, vec3(1.0), base * 0.55);
        gl_FragColor = vec4(color, clamp(fade + base + top + post + sweep, 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: DoubleSide,
  })));

  const zone = new Shape();
  FENCE.forEach(([x, z], i) => (i ? zone.lineTo(x, -z) : zone.moveTo(x, -z)));
  const zoneMaterial = new MeshBasicMaterial({ transparent: true, opacity: 0.12, depthWrite: false });
  const zoneMesh = new Mesh(new ShapeGeometry(zone), zoneMaterial);
  zoneMesh.rotation.x = -Math.PI / 2;
  zoneMesh.position.y = 0.1;
  scene.add(zoneMesh);

  // Halo autour du bâtiment dont le capteur déclenche une alerte
  const highlights = HIGHLIGHTS.map(({ center, size }) => {
    const box = new BoxGeometry(...size);
    const fill = new MeshBasicMaterial({ color: ALERT, transparent: true, opacity: 0, depthWrite: false });
    const line = new LineBasicMaterial({ color: ALERT, transparent: true, opacity: 0 });
    const group = new Group();
    group.add(new Mesh(box, fill), new LineSegments(new EdgesGeometry(box), line));
    group.position.set(...center);
    scene.add(group);
    return { group, fill, line, heat: 0 };
  });

  // Mâts des capteurs
  const masts = new BufferGeometry();
  masts.setAttribute("position", new BufferAttribute(new Float32Array(SENSORS.flatMap(([x, y, z]) => [x, y - 0.4, z, x, y + 0.9, z])), 3));
  scene.add(new LineSegments(masts, new LineBasicMaterial({ color: 0xffffff })));

  // --- Camion suivi
  const truck = createTruck();
  truck.scale.setScalar(1.15);
  const createPulse = (color: { value: Color }) => new Mesh(new PlaneGeometry(9, 9), new ShaderMaterial({
    uniforms: { uTint: color, uTime: clock, uHeat: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uTint; uniform float uTime; uniform float uHeat;
      float ring(float d, float t){ return smoothstep(0.035, 0.0, abs(d - t)) * (1.0 - t); }
      void main(){
        float d = length(vUv - 0.5) * 2.0 / mix(0.5, 1.0, uHeat);
        float t = uTime * 0.6;
        float a = ring(d, fract(t)) + ring(d, fract(t + 0.5)) + smoothstep(0.42, 0.0, d) * 0.5;
        gl_FragColor = vec4(uTint, a * mix(0.55, 1.0, uHeat) * step(d, 1.0));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false,
  }));
  const pulse = createPulse(tint);
  // Onde des capteurs : au-dessus des toits, donc jamais masquée par les bâtiments
  const sensorPulse = createPulse({ value: ALERT });
  sensorPulse.material.depthTest = false;
  sensorPulse.visible = false;
  pulse.rotation.x = sensorPulse.rotation.x = -Math.PI / 2;
  const beacon = new PointLight(ALERT, 0, 11, 1.4);
  const sensorBeacon = new PointLight(ALERT, 0, 12, 1.3);
  scene.add(truck, pulse, sensorPulse, beacon, sensorBeacon);

  // --- Lumières : une clé froide qui projette les ombres, un remplissage bleu
  scene.add(new AmbientLight(0x7f9fd6, 0.8));
  const moon = new DirectionalLight(0xc3d6ff, 2.9);
  moon.position.set(-30, 26, 6);
  moon.target.position.set(2, 0, -8);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.left = moon.shadow.camera.bottom = -36;
  moon.shadow.camera.right = moon.shadow.camera.top = 36;
  moon.shadow.camera.far = 100;
  moon.shadow.normalBias = 0.05;
  moon.shadow.radius = 3;
  scene.add(moon, moon.target);

  // --- Fondu vers le bleu nuit sous le texte ; le bruit évite les bandes visibles
  const veil = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { uColor: { value: new Color(NIGHT) }, uWide: { value: 1 }, uText: { value: 0.42 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }",
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uColor; uniform float uWide; uniform float uText;
      float noise(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; }
      void main(){
        // Fondu long et doux, calé sur le bord droit du texte (uText)
        float side = pow(1.0 - smoothstep(uText - 0.16, uText + 0.34, vUv.x), 1.15) * uWide;
        float top = smoothstep(mix(0.72, 0.84, uWide), 1.0, vUv.y);
        float bottom = (1.0 - smoothstep(0.0, 0.16, vUv.y)) * 0.75;
        float a = 1.0 - (1.0 - side) * (1.0 - top) * (1.0 - bottom);
        gl_FragColor = vec4(uColor, clamp(a + noise(gl_FragCoord.xy) * 0.03 * step(0.01, a) * step(a, 0.99), 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
    transparent: true, depthTest: false, depthWrite: false,
  }));
  veil.frustumCulled = false;
  veil.renderOrder = 10;
  scene.add(veil);

  // --- Animation
  let [width, height, time, last, raf, heat] = [0, 0, 0, 0, 0, still ? 1 : 0];
  let distance = still ? TRUCK_STILL : TRUCK_START;
  let speed = SPEED_INSIDE;
  let visible = true;
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  let slowFrames = 0;
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  const scratch = new Vector3();
  const matrix = new Matrix4();
  const quarter = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
  const straight = new Quaternion();
  const one = new Vector3(1, 1, 1);

  const toScreen = (x: number, y: number, z: number) => {
    scratch.set(x, y, z).project(camera);
    return { x: ((scratch.x + 1) / 2) * width, y: ((1 - scratch.y) / 2) * height };
  };

  function render() {
    const wide = width >= 1024;
    const azimuth = -0.62 + Math.sin(time * 0.1) * 0.1 + look.x * 0.06;
    const elevation = 0.56 - look.y * 0.04;
    const radius = wide ? 52 : 60;
    camera.position.set(
      1 + radius * Math.cos(elevation) * Math.sin(azimuth),
      radius * Math.sin(elevation),
      -1.5 + radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(1, 0, -1.5);

    // Moyenne de deux points de la boucle : les virages sont arrondis
    const [ahead, behind] = [alongLoop(TRUCK_LOOP, distance + 0.6), alongLoop(TRUCK_LOOP, distance - 0.6)];
    const [x, z] = [(ahead[0] + behind[0]) / 2, (ahead[1] + behind[1]) / 2];
    truck.position.set(x, 0.05, z);
    truck.rotation.y = -Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]);
    pulse.position.set(x, 0.13, z);
    beacon.position.set(x, 1.6, z);
    const breached = !insideFence(x, z);
    const sensor = sensorState(distance);
    const scenario = breached ? "truck" : sensor.scenario;

    clock.value = still ? 0.55 : time;
    tint.value.copy(CALM).lerp(ALERT, heat);
    zoneMaterial.color.copy(tint.value);
    zoneMaterial.opacity = 0.1 + heat * 0.12;
    pulse.material.uniforms.uHeat.value = heat;
    beacon.intensity = heat * 26;
    const strongest = highlights[0].heat >= highlights[1].heat ? 0 : 1;
    const { group, heat: sensorHeat } = highlights[strongest];
    highlights.forEach(({ fill, line, group: volume, heat: level }) => {
      volume.visible = level > 0.01;
      fill.opacity = level * 0.42;
      line.opacity = level;
    });
    sensorPulse.visible = sensorHeat > 0.01;
    sensorPulse.position.set(group.position.x, SENSORS[strongest][1] + 0.5, group.position.z);
    sensorPulse.material.uniforms.uHeat.value = sensorHeat;
    sensorBeacon.position.set(group.position.x - 1.5, 3.6, group.position.z + 1.5);
    sensorBeacon.intensity = sensorHeat * 11;

    const lights = headlights.getAttribute("position") as BufferAttribute;
    cars.forEach((car, i) => {
      const run = ((car.offset + time * car.speed) % 72) - 36;
      const s = car.direction * run;
      const lane = car.at + (car.vertical ? -car.direction : car.direction) * 0.34;
      const [cx, cz] = car.vertical ? [lane, s - 10] : [s, lane];
      matrix.compose(scratch.set(cx, 0.12, cz), car.vertical ? quarter : straight, one);
      carMesh.setMatrixAt(i, matrix);
      lights.setXYZ(i, cx + (car.vertical ? 0 : car.direction * 0.3), 0.16, cz + (car.vertical ? car.direction * 0.3 : 0));
    });
    carMesh.instanceMatrix.needsUpdate = lights.needsUpdate = true;

    renderer.render(scene, camera);
    onFrame({
      scenario,
      temperature: sensor.temperature,
      truck: toScreen(x, 1.5, z),
      sensors: SENSORS.map(([sx, sy, sz]) => toScreen(sx, sy + 0.9, sz)),
    });
    return scenario;
  }

  function tick(now: number) {
    const elapsed = last ? (now - last) / 1000 : 0;
    const dt = Math.min(elapsed, 0.05);
    last = now;
    time += dt;
    look.x += (pointer.x - look.x) * dt * 2.5;
    look.y += (pointer.y - look.y) * dt * 2.5;
    const scenario = render();
    const ease = Math.min(1, dt * 5);
    heat += ((scenario === "truck" ? 1 : 0) - heat) * ease;
    highlights.forEach((highlight, i) => {
      highlight.heat += ((scenario === SENSOR_SCENARIOS[i] ? 1 : 0) - highlight.heat) * ease;
    });
    speed += ((scenario === "truck" ? SPEED_OUTSIDE : SPEED_INSIDE) - speed) * Math.min(1, dt * 2);
    distance += speed * dt;
    // Machine modeste : on réduit la définition plutôt que la fluidité
    slowFrames = elapsed > 0.026 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 40 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.75);
      slowFrames = 0;
      renderer.setPixelRatio(ratio);
    }
    raf = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(raf);
    last = 0;
    if (!width || !height) return;
    if (still) render();
    else if (visible) raf = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(() => {
    width = container.clientWidth;
    height = container.clientHeight;
    if (!width || !height) return;
    const wide = width >= 1024;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = wide ? 27 : Math.min(50, 31 * Math.max(1, (height / width) * 0.95));
    // Décale le dépôt vers la droite, à côté du texte
    camera.setViewOffset(width, height, wide ? -width * 0.21 : 0, wide ? -height * 0.06 : height * 0.04, width, height);
    veil.material.uniforms.uWide.value = wide ? 1 : 0;
    // Colonne de texte : conteneur de 1280 px centré, marge de 32 px, environ 500 px de large
    veil.material.uniforms.uText.value = (Math.max(0, (width - 1280) / 2) + 532) / width;
    update();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  resize.observe(container);
  intersection.observe(container);
  window.addEventListener("pointermove", onPointer, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    resize.disconnect();
    intersection.disconnect();
    window.removeEventListener("pointermove", onPointer);
    scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof Points || object instanceof LineSegments) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
    for (const texture of [textures.map, textures.lights, glow]) texture.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
