import { KIT } from '../kit';
import type { KitArt, Pen, Role } from '../kit/types';
import type { FarSpec } from '../script';
import { fbm1, hash1 } from '../timeline/noise';

/**
 * what the stage draws when a story names a drawing the kit doesn't have yet: the test post for a
 * cast, and for a far layer a plain ridge of the right kind, so a scene always has its depth while
 * the kit is being drawn. checkStory reports every missing id; this only keeps the picture whole.
 */

type FarKind = FarSpec['kind'];

const FAR_H: Readonly<Record<FarKind, number>> = {
  hills: 70,
  mountains: 420,
  alps: 900,
  dunes: 30,
  sea: 6,
  forest: 22,
  city: 45,
  walls: 14,
  camp: 9,
};

// a ridge line across the box: y (units from the top) at x, for each kind
function ridge(kind: FarKind, x: number, w: number, seed: number): number {
  const u = x / w;
  switch (kind) {
    case 'hills':
      return 38 + fbm1(u * 5, seed, 3) * 30 + Math.sin(u * 7 + seed) * 6;
    case 'mountains':
      return 30 + Math.abs(fbm1(u * 7, seed, 4)) * -26 + fbm1(u * 19, seed + 3, 3) * 10 + 22;
    case 'alps':
      return 18 + (1 - Math.abs(fbm1(u * 6, seed, 4))) * 30 + fbm1(u * 23, seed + 5, 3) * 8;
    case 'dunes':
      return 55 + Math.sin(u * 9 + seed) * 12 + fbm1(u * 4, seed, 2) * 14;
    case 'sea':
      return 40 + fbm1(u * 40, seed, 2) * 3;
    case 'forest':
      return 40 + fbm1(u * 6, seed, 2) * 10 - Math.abs(Math.sin(u * w * 0.35 + seed)) * 18;
    default:
      return 50;
  }
}

function drawFar(kind: FarKind) {
  return (pen: Pen, o: { seed: number }) => {
    const w = 100 * 8;
    const seed = o.seed || 7;
    const role: Role = kind === 'sea' ? 'water' : kind === 'forest' || kind === 'hills' ? 'plant' : kind === 'dunes' ? 'earth' : kind === 'camp' ? 'cloth' : 'stone';
    if (kind === 'city' || kind === 'walls' || kind === 'camp') {
      const p = new Path2D();
      p.moveTo(0, 100);
      let x = 0;
      let i = 0;
      while (x < w) {
        const r = hash1(i++, seed);
        if (kind === 'walls') {
          // a curtain wall with towers
          const tower = i % 6 === 0;
          const top = tower ? 20 : 42;
          const bw = tower ? 18 : 30;
          p.lineTo(x, top);
          for (let m = 0; m < bw; m += 6) {
            p.lineTo(x + m, top - 5);
            p.lineTo(x + m + 3, top - 5);
            p.lineTo(x + m + 3, top);
            p.lineTo(x + m + 6, top);
          }
          x += bw;
        } else if (kind === 'camp') {
          // rows of tents
          const tw = 16 + r * 10;
          p.lineTo(x, 80);
          p.lineTo(x + tw / 2, 52 + r * 12);
          p.lineTo(x + tw, 80);
          x += tw + 2;
        } else {
          // a skyline: blocks, a few gables, now and then a tall temple
          const bw = 14 + r * 30;
          const top = 30 + hash1(i, seed + 1) * 45;
          if (r > 0.82) {
            p.lineTo(x, top + 8);
            p.lineTo(x + bw / 2, top - 6);
            p.lineTo(x + bw, top + 8);
          } else {
            p.lineTo(x, top);
            p.lineTo(x + bw, top);
          }
          x += bw;
        }
      }
      p.lineTo(w, 100);
      p.closePath();
      pen.part(p, role);
      return;
    }
    const p = new Path2D();
    p.moveTo(0, 100);
    for (let x = 0; x <= w; x += 4) p.lineTo(x, Math.max(2, Math.min(98, ridge(kind, x, w, seed))));
    p.lineTo(w, 100);
    p.closePath();
    pen.part(p, role);
    if (kind === 'alps') {
      // snow on the peaks
      const s = new Path2D();
      for (let x = 0; x <= w; x += 4) {
        const y = ridge(kind, x, w, seed);
        if (x === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      for (let x = w; x >= 0; x -= 4) s.lineTo(x, Math.min(ridge(kind, x, w, seed) + 9, 40));
      s.closePath();
      pen.part(s, 'pale', { alpha: 0.9 });
    }
  };
}

const FALLBACK_FAR = new Map<string, KitArt>(
  (Object.keys(FAR_H) as FarKind[]).map((kind) => [
    `far-${kind}`,
    {
      id: `far-${kind}`,
      kind: 'far',
      h: FAR_H[kind],
      aspect: 8,
      anchor: [0.5, 1],
      poses: { still: 1 },
      about: `a stand-in ${kind} drawn by the stage until the kit has its own`,
      draw: (pen, o) => drawFar(kind)(pen, o),
    } satisfies KitArt,
  ]),
);

const missing = new Set<string>();

/**
 * the kit's drawing, or the stage's stand-in, saying once in the console what was missing. a story's
 * own drawings are in the kit by the time it plays: loadStory (src/rulers/stories) fetches both
 */
export function artFor(id: string): KitArt {
  const art = KIT.get(id);
  if (art) return art;
  if (!missing.has(id)) {
    missing.add(id);
    if (import.meta.env.DEV) console.warn(`stage: the kit has no "${id}"; standing in for it`);
  }
  const far = FALLBACK_FAR.get(id);
  if (far) return far;
  if (id.startsWith('far-')) return FALLBACK_FAR.get('far-hills')!;
  return KIT.get('test-post')!;
}
