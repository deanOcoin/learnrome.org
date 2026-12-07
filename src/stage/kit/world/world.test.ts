import { beforeAll, describe, expect, it } from 'vitest';
import { TEST_PAINTS } from '../testPaints';
import type { DrawOpts, KitArt, Paint, Pen } from '../types';
import { WORLD } from './index';

/**
 * every world drawing, in every pose, frame, option and paint, at a small and a large size,
 * drawn with a stand-in Path2D and pen in node: nothing may throw, every number must be finite,
 * and everything must sit in its box, standing on its ground line.
 */

type M = [number, number, number, number, number, number];
const ID: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

function fin(...v: number[]): void {
  for (const x of v) if (!Number.isFinite(x)) throw new Error(`non-finite number ${x}`);
}

// raw points of a path; arcs sampled along their sweep
class StubPath {
  pts: number[] = [];
  moveTo(x: number, y: number) {
    fin(x, y);
    this.pts.push(x, y);
  }
  lineTo(x: number, y: number) {
    fin(x, y);
    this.pts.push(x, y);
  }
  quadraticCurveTo(a: number, b: number, x: number, y: number) {
    fin(a, b, x, y);
    // the curve stays inside its control polygon; the midpoint is a fair sample
    this.pts.push((a * 2 + x + (this.pts.at(-2) ?? x)) / 4, (b * 2 + y + (this.pts.at(-1) ?? y)) / 4, x, y);
  }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) {
    fin(a, b, c, d, x, y);
    this.pts.push(x, y);
  }
  arc(x: number, y: number, r: number, a0: number, a1: number, ccw = false) {
    fin(x, y, r, a0, a1);
    if (r < 0) throw new Error('negative radius');
    this.sweep(x, y, r, r, 0, a0, a1, ccw);
  }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw = false) {
    fin(x, y, rx, ry, rot, a0, a1);
    if (rx < 0 || ry < 0) throw new Error('negative radius');
    this.sweep(x, y, rx, ry, rot, a0, a1, ccw);
  }
  private sweep(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw: boolean) {
    let d = a1 - a0;
    if (!ccw && d < 0) d = (d % (Math.PI * 2)) + Math.PI * 2;
    if (ccw && d > 0) d = (d % (Math.PI * 2)) - Math.PI * 2;
    if (Math.abs(a1 - a0) >= Math.PI * 2) d = ccw ? -Math.PI * 2 : Math.PI * 2;
    for (let i = 0; i <= 12; i++) {
      const a = a0 + (d * i) / 12;
      const ex = Math.cos(a) * rx;
      const ey = Math.sin(a) * ry;
      this.pts.push(x + ex * Math.cos(rot) - ey * Math.sin(rot), y + ex * Math.sin(rot) + ey * Math.cos(rot));
    }
  }
  rect(x: number, y: number, w: number, h: number) {
    fin(x, y, w, h);
    this.pts.push(x, y, x + w, y + h);
  }
  closePath() {}
}

interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function stubPen(paint: Paint, u: number, b: Bounds): Pen {
  let m: M = ID;
  // what a clip lets through, as a box: points outside it never reach the canvas
  let clip: Bounds | null = null;
  const stack: { m: M; clip: Bounds | null }[] = [];
  const box = (p: Path2D): Bounds => {
    const pts = (p as unknown as StubPath).pts;
    if (!pts) throw new Error('not a path');
    const out: Bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (let i = 0; i < pts.length; i += 2) {
      const x = m[0] * pts[i] + m[2] * pts[i + 1] + m[4];
      const y = m[1] * pts[i] + m[3] * pts[i + 1] + m[5];
      fin(x, y);
      out.x0 = Math.min(out.x0, x);
      out.y0 = Math.min(out.y0, y);
      out.x1 = Math.max(out.x1, x);
      out.y1 = Math.max(out.y1, y);
    }
    return out;
  };
  const take = (p: Path2D) => {
    const k = box(p);
    if (!Number.isFinite(k.x0)) return;
    const c = clip;
    const x0 = c ? Math.max(k.x0, c.x0) : k.x0;
    const y0 = c ? Math.max(k.y0, c.y0) : k.y0;
    const x1 = c ? Math.min(k.x1, c.x1) : k.x1;
    const y1 = c ? Math.min(k.y1, c.y1) : k.y1;
    if (x0 > x1 || y0 > y1) return;
    b.x0 = Math.min(b.x0, x0);
    b.y0 = Math.min(b.y0, y0);
    b.x1 = Math.max(b.x1, x1);
    b.y1 = Math.max(b.y1, y1);
  };
  const ctx = {
    save: () => stack.push({ m, clip }),
    restore: () => {
      const s = stack.pop();
      m = s?.m ?? ID;
      clip = s?.clip ?? null;
    },
    translate: (x: number, y: number) => {
      fin(x, y);
      m = mul(m, [1, 0, 0, 1, x, y]);
    },
    scale: (x: number, y: number) => {
      fin(x, y);
      m = mul(m, [x, 0, 0, y, 0, 0]);
    },
    rotate: (a: number) => {
      fin(a);
      m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]);
    },
    clip: (p: Path2D) => {
      const k = box(p);
      clip = clip ? { x0: Math.max(clip.x0, k.x0), y0: Math.max(clip.y0, k.y0), x1: Math.min(clip.x1, k.x1), y1: Math.min(clip.y1, k.y1) } : k;
    },
    // a cut through what is drawn (light through a silhouette): it must stay finite, and it adds nothing
    fill: (p: Path2D) => {
      box(p);
    },
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  } as unknown as CanvasRenderingContext2D;
  return {
    ctx,
    paint,
    u,
    part(p, role, o) {
      if (!paint.roles[role]) throw new Error(`unknown role ${role}`);
      if (o?.alpha !== undefined) fin(o.alpha);
      take(p);
    },
    line(p, o) {
      if (o?.w !== undefined) fin(o.w);
      if (o?.alpha !== undefined) fin(o.alpha);
      take(p);
    },
    glow(x, y, r, c, a) {
      fin(x, y, r, a ?? 1);
      if (!c) throw new Error('glow without a colour');
    },
    colour: (r) => paint.roles[r],
  };
}

function variants(art: KitArt): Record<string, string | number | boolean>[] {
  const out: Record<string, string | number | boolean>[] = [{}];
  for (const [k, vs] of Object.entries(art.options ?? {})) for (const v of vs) out.push({ [k]: v });
  return out;
}

beforeAll(() => {
  (globalThis as unknown as { Path2D: unknown }).Path2D = StubPath;
});

const WANT = [
  'temple-roman', 'temple-greek', 'basilica', 'curia', 'colosseum', 'circus', 'pantheon', 'aqueduct', 'wall', 'tower', 'gate', 'arch',
  'column-trajan', 'hadrians-wall', 'palace', 'villa', 'insula', 'house-greek', 'tent', 'camp', 'bridge', 'pyramid', 'obelisk', 'pharos',
  'egyptian-palace', 'persepolis', 'ziggurat', 'ishtar-gate', 'church', 'hagia-sophia', 'statue', 'altar', 'mausoleum', 'library',
  'theatre-greek', 'harbour', 'trireme', 'quinquereme', 'liburnian', 'merchant', 'barge', 'galley-ottoman', 'boat', 'catapult', 'ballista',
  'siege-tower', 'ram', 'bombard', 'tree-cypress', 'tree-pine', 'tree-palm', 'tree-oak', 'tree-olive', 'forest', 'bush', 'reeds', 'rock',
  'cliff', 'cloud', 'wave', 'river-bank', 'throne', 'curule-chair', 'eagle-standard', 'draco-standard', 'vexillum', 'labarum', 'banner',
  'fasces', 'scroll', 'wax-tablet', 'lyre', 'amphora', 'couch', 'cart', 'campfire', 'torch', 'brazier', 'cabbage', 'roses', 'mushroom',
  'knot', 'pithos', 'black-stone', 'coin-pile', 'crown', 'laurel', 'sword', 'spears', 'chest', 'cage', 'well', 'chi-rho', 'sun-disc',
  'eagle-emblem', 'seal', 'far-hills', 'far-mountains', 'far-alps', 'far-dunes', 'far-sea', 'far-forest', 'far-city', 'far-walls', 'far-camp',
];

describe('the world kit', () => {
  it('has every drawing the stories were promised, once each', () => {
    const ids = WORLD.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of WANT) expect(ids, id).toContain(id);
    for (const a of WORLD) {
      expect(a.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(a.h).toBeGreaterThan(0);
      expect(a.aspect).toBeGreaterThan(0);
      expect(Object.keys(a.poses).length).toBeGreaterThan(0);
      if (a.kind === 'far') {
        expect(a.id.startsWith('far-')).toBe(true);
        expect(a.aspect).toBeGreaterThanOrEqual(6);
        expect(a.aspect).toBeLessThanOrEqual(10);
      }
    }
  });

  it('has the general drawings made from what the first stories drew for themselves', () => {
    const art = (id: string) => WORLD.find((a) => a.id === id);
    expect(art('moon')?.options?.phase).toEqual(['full', 'crescent', 'half']);
    expect(art('stars')?.poses).toEqual({ still: 1, twinkle: 4 });
    expect(art('ground-strip')?.options?.edge).toEqual(['grass', 'reeds', 'rock', 'paving', 'sand', 'water']);
    expect(art('ground-strip')?.anchor).toEqual([0.5, 0.07]);
    // a door opens by switching poses
    expect(art('door')?.poses).toEqual({ shut: 1, ajar: 1, open: 1 });
    expect(art('bier')?.options).toEqual({ body: [true, false], poles: [false, true] });
    expect(art('litter')?.poses).toEqual({ still: 1, walk: 8 });
    expect(art('tribunal')?.options?.kind).toEqual(['stone', 'turf', 'timber']);
    expect(art('books')?.options?.kind).toEqual(['capsa', 'heap']);
    expect(art('inscription')?.options?.kind).toEqual(['stone', 'bronze', 'board']);
    expect(art('temple-round')?.options).toEqual({ roof: ['cone', 'dome'], podium: ['high', 'steps'] });
    expect(art('puppet-rod')?.anchor).toEqual([0.5, 0]);
  });

  it('dates Rome\'s skyline, keeping the whole of it by default', () => {
    const city = WORLD.find((a) => a.id === 'far-city');
    // the Colosseum, the Flavian palace, Trajan's Column and the dome are wrong before their time
    expect(city?.options?.era).toEqual(['all', 'flavian', 'republic', 'early']);
    expect(city?.options?.city?.[0]).toBe('generic');
  });

  it('lets a quinquereme leave the corvus off, keeping it by default', () => {
    expect(WORLD.find((a) => a.id === 'quinquereme')?.options).toEqual({ sail: [false, true], corvus: [true, false] });
  });

  for (const art of WORLD) {
    it(`${art.id} draws in every pose, frame, option and paint, inside its box and on its ground`, () => {
      const W = art.aspect * 100;
      for (const [pose, frames] of Object.entries(art.poses)) {
        for (let frame = 0; frame < frames; frame++) {
          for (const v of variants(art)) {
            for (const mode of ['silhouette', 'flat', 'painted', 'line'] as const) {
              for (const u of [0.6, 4]) {
                for (const light of [1, -1] as const) {
                  const b: Bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
                  const o: DrawOpts = { pose, frame, frames, v, seed: (frame * 7 + u) % 5, light };
                  const where = `${art.id} ${pose} ${frame} ${JSON.stringify(v)} ${mode} u${u} light ${light}`;
                  try {
                    art.draw(stubPen(TEST_PAINTS[mode], u, b), o);
                  } catch (e) {
                    throw new Error(`${where}: ${(e as Error).message}`);
                  }
                  expect(b.x0, where).toBeGreaterThanOrEqual(-3);
                  expect(b.y0, where).toBeGreaterThanOrEqual(-3);
                  expect(b.x1, where).toBeLessThanOrEqual(W + 3);
                  expect(b.y1, where).toBeLessThanOrEqual(101);
                  // what hangs in the sky (the moon, the stars) is placed by its middle, not its foot
                  if (art.kind !== 'emblem' && art.anchor[1] > 0.9) expect(b.y1, `${where} stands on its ground`).toBeGreaterThanOrEqual(97);
                }
              }
            }
          }
        }
      }
    });
  }
});
