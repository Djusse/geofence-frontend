import { describe, expect, it } from "vitest";
import { contourSansCroisement } from "./zone-shape";

const P = (lng: number, lat: number) => ({ lng, lat });
type Pt = ReturnType<typeof P>;

function croise(p: Pt[]) {
  const s = (a: Pt, b: Pt, c: Pt) => Math.sign((b.lng - a.lng) * (c.lat - a.lat) - (b.lat - a.lat) * (c.lng - a.lng));
  return p.some((a, i) => p.some((c, j) => {
    const b = p[(i + 1) % p.length], d = p[(j + 1) % p.length];
    return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0;
  }));
}

describe("contourSansCroisement", () => {
  it("garde l'ordre des clics quand il forme déjà une zone, même creuse", () => {
    const creuse = [P(0, 0), P(4, 0), P(4, 4), P(2, 1), P(0, 4)];
    expect(contourSansCroisement(creuse)).toEqual(creuse);
  });

  it("dénoue un carré cliqué en sablier", () => {
    const r = contourSansCroisement([P(0, 0), P(1, 1), P(1, 0), P(0, 1)]);
    expect(croise(r)).toBe(false);
    expect(r).toHaveLength(4);
  });

  it("forme une zone avec des points placés au hasard, sans en perdre", () => {
    let graine = 7;
    const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    for (let essai = 0; essai < 100; essai++) {
      const points = Array.from({ length: 4 + (essai % 12) }, () => P(11 + alea(), 3 + alea()));
      const r = contourSansCroisement(points);
      expect(croise(r)).toBe(false);
      expect(new Set(r)).toEqual(new Set(points));
    }
  });

  it("ignore un double clic au même endroit", () => {
    expect(contourSansCroisement([P(0, 0), P(0, 0), P(1, 0), P(1, 1)])).toHaveLength(3);
  });
});
