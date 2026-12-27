/** Forme d'une zone tracée librement : relie les points placés sans que les côtés se croisent. */
import type { Point } from "@/lib/measure-form";

const cote = (a: Point, b: Point, c: Point) =>
  Math.sign((b.lng - a.lng) * (c.lat - a.lat) - (b.lat - a.lat) * (c.lng - a.lng));

/** Vrai si les segments [a,b] et [c,d] se coupent ailleurs qu'à une extrémité. */
const seCroisent = (a: Point, b: Point, c: Point, d: Point) =>
  cote(a, b, c) * cote(a, b, d) < 0 && cote(c, d, a) * cote(c, d, b) < 0;

/** Premier couple de côtés qui se croisent, repérés par leur point de départ. */
function croisement(p: Point[]): [number, number] | null {
  const n = p.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 2; j < n; j++) {
      if (seCroisent(p[i], p[i + 1], p[j], p[(j + 1) % n])) return [i, j];
    }
  }
  return null;
}

/**
 * Contour à dessiner et à enregistrer. L'ordre des clics est gardé s'il forme déjà une zone ;
 * sinon les côtés qui se croisent sont dénoués un à un, ce qui raccourcit le tour à chaque fois.
 */
export function contourSansCroisement(points: Point[]): Point[] {
  const p = points.filter((a, i) => points.findIndex((b) => b.lat === a.lat && b.lng === a.lng) === i);
  for (let essai = 0; essai < 1000; essai++) {
    const trouve = croisement(p);
    if (!trouve) break;
    const [i, j] = trouve;
    p.splice(i + 1, j - i, ...p.slice(i + 1, j + 1).reverse());
  }
  return p;
}
