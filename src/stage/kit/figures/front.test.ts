import { beforeAll, describe, expect, it } from 'vitest';
import { TEST_PAINTS } from '../testPaints';
import type { DrawOpts, KitArt, Paint, Pen } from '../types';

/**
 * the figures seen face on, the arena's beasts and the donkey and mule (batch 2): every pose, frame and option drawn
 * in node with a stand-in path and context that track where each point lands, so a raised spear
 * or a running ostrich that leaves its box fails here, not on the stage. and the ids, options and
 * poses the story writers were promised.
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
    this.pts.push(x, y);
  }
  bezierCurveTo(a: number, b: number, c: number, d: number, x: number, y: number) {
    fin(a, b, c, d, x, y);
    this.pts.push(x, y);
  }
  arc(x: number, y: number, r: number, a0: number, a1: number) {
    fin(x, y, r, a0, a1);
    if (r < 0) throw new Error('negative radius');
    this.pts.push(x - r, y - r, x + r, y + r);
  }
  ellipse(x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number) {
    fin(x, y, rx, ry, rot, a0, a1);
    if (rx < 0 || ry < 0) throw new Error('negative radius');
    const r = Math.max(rx, ry);
    this.pts.push(x - r, y - r, x + r, y + r);
  }
  rect(x: number, y: number, w: number, h: number) {
    fin(x, y, w, h);
    this.pts.push(x, y, x + w, y + h);
  }
  closePath() {}
  addPath() {}
}

interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function stubPen(paint: Paint, u: number, b: Bounds, stats: { parts: number }): Pen {
  let m: M = ID;
  const stack: M[] = [];
  const take = (p: Path2D) => {
    const pts = (p as unknown as StubPath).pts;
    if (!pts) throw new Error('not a path');
    for (let i = 0; i < pts.length; i += 2) {
      const x = m[0] * pts[i] + m[2] * pts[i + 1] + m[4];
      const y = m[1] * pts[i] + m[3] * pts[i + 1] + m[5];
      fin(x, y);
      b.x0 = Math.min(b.x0, x);
      b.y0 = Math.min(b.y0, y);
      b.x1 = Math.max(b.x1, x);
      b.y1 = Math.max(b.y1, y);
    }
  };
  const target: Record<string, unknown> = {
    globalAlpha: 1,
    save: () => stack.push(m),
    restore: () => {
      m = stack.pop() ?? ID;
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
  };
  const ctx = new Proxy(target, {
    get: (t, k: string) => (k in t ? t[k] : (...a: unknown[]) => fin(...a.filter((x): x is number => typeof x === 'number'))),
    set: (t, k: string, v) => {
      t[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return {
    ctx,
    paint,
    u,
    part(p, role, o) {
      if (!paint.roles[role]) throw new Error(`unknown role ${role}`);
      if (o?.alpha !== undefined) fin(o.alpha);
      stats.parts++;
      take(p);
    },
    line(_p, o) {
      if (o?.w !== undefined) fin(o.w);
      if (o?.alpha !== undefined) fin(o.alpha);
    },
    glow(x, y, r, _c, a) {
      fin(x, y, r, a ?? 1);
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

const FRONTAL = ['emperor-front', 'empress-front', 'courtier-front', 'bishop-front', 'guard-front', 'soldier-front', 'crowd-front', 'crowd-back'];
// people in profile added in batch 2, held to the same box in the poses where what they carry
// matters (the shared rig's sit, fall and lie reach a little under the line for every person)
const PROFILE: Readonly<Record<string, readonly string[]>> = { lictor: ['stand', 'walk', 'march', 'run', 'raise', 'fight', 'kneel', 'point', 'cheer'] };
const BEASTS = ['lion', 'bull', 'goat', 'ostrich', 'donkey', 'mule'];

describe('the figures seen face on, and the arena beasts', async () => {
  const { FIGURES } = await import('./index');
  const art = (id: string) => FIGURES.find((a) => a.id === id);

  it('has every frontal figure, a figure each, with stand, raise and a slow sway', () => {
    for (const id of FRONTAL) {
      const a = art(id);
      expect(a, id).toBeDefined();
      expect(a?.kind, id).toBe('figure');
      expect(a?.poses, id).toMatchObject({ stand: 1, raise: 1, sway: 8 });
      if (id !== 'crowd-back') expect(a?.poses.hold, id).toBe(1);
    }
  });

  it('offers the emperor what the brief promised', () => {
    const o = art('emperor-front')?.options ?? {};
    expect(o.dress).toEqual(['loros', 'chlamys', 'toga']);
    expect(o.holding).toEqual(['paten', 'orb', 'labarum', 'scroll', 'none']);
    expect(o.crown).toContain('crown');
    expect(o.nimbus).toEqual([true, false]);
    expect(art('bishop-front')?.options?.cross).toEqual([true, false]);
    expect(art('guard-front')?.options?.chi).toEqual([true, false]);
  });

  it('keeps the beasts\' old poses and adds their new ones', () => {
    expect(art('lion')?.poses).toMatchObject({ stand: 1, walk: 8, roar: 1, run: 8 });
    expect(art('bull')?.poses).toMatchObject({ stand: 1, walk: 8, run: 8 });
    expect(art('goat')?.poses).toMatchObject({ stand: 1, walk: 8 });
    expect(art('ostrich')?.poses).toMatchObject({ stand: 1, walk: 8, run: 8 });
    expect(art('ostrich')?.options?.beheaded).toEqual([false, true]);
    // the boxes the stories already place them by
    expect([art('lion')?.h, art('lion')?.aspect]).toEqual([1.6, 1.8]);
    expect([art('bull')?.h, art('bull')?.aspect]).toEqual([2, 1.6]);
    expect([art('goat')?.h, art('goat')?.aspect]).toEqual([1.1, 1.3]);
    expect([art('ostrich')?.h, art('ostrich')?.aspect]).toEqual([2.7, 1]);
  });

  it('has the donkey and the mule every road needed, with their loads', () => {
    for (const id of ['donkey', 'mule']) {
      expect(art(id)?.kind, id).toBe('animal');
      expect(art(id)?.poses, id).toEqual({ stand: 1, walk: 8, bray: 1 });
      expect(art(id)?.options?.load, id).toEqual(['none', 'panniers', 'pack', 'saddle']);
    }
    // the worker keeps his pick by default; tool none frees his hands for a litter's poles
    expect(art('worker')?.options?.tool).toEqual(['pick', 'none']);
    // the lictor walks ahead of a magistrate with the fasces, in every civil pose
    expect(art('lictor')?.kind).toBe('figure');
    expect(art('lictor')?.options?.dress).toEqual(['toga', 'cloak']);
    expect(art('lictor')?.poses).toMatchObject({ stand: 1, walk: 8, march: 8 });
  });

  for (const id of [...FRONTAL, ...BEASTS, ...Object.keys(PROFILE)]) {
    it(`${id} draws in every pose, frame, option and paint, inside its box and on its feet`, () => {
      const a = art(id);
      if (!a) throw new Error(`no ${id}`);
      const W = a.aspect * 100;
      for (const [pose, frames] of Object.entries(a.poses)) {
        if (PROFILE[id] && !PROFILE[id].includes(pose)) continue;
        for (let frame = 0; frame < frames; frame++) {
          for (const [vi, v] of variants(a).entries()) {
            for (const mode of ['silhouette', 'flat', 'painted', 'line'] as const) {
              for (const seed of vi === 0 ? [0, 1, 7, 12345] : [3]) {
                const b: Bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
                const stats = { parts: 0 };
                const o: DrawOpts = { pose, frame, frames, v, seed, light: seed % 2 ? -1 : 1 };
                const where = `${id} ${pose} ${frame} ${JSON.stringify(v)} ${mode} seed ${seed}`;
                try {
                  a.draw(stubPen(TEST_PAINTS[mode], 2, b, stats), o);
                } catch (e) {
                  throw new Error(`${where}: ${(e as Error).message}`);
                }
                expect(stats.parts, where).toBeGreaterThan(8);
                expect(b.x0, where).toBeGreaterThanOrEqual(-2);
                expect(b.y0, where).toBeGreaterThanOrEqual(-2);
                expect(b.x1, where).toBeLessThanOrEqual(W + 2);
                expect(b.y1, where).toBeLessThanOrEqual(101.5);
                // standing on the ground line, unless leaping or running (a foot may be up)
                if (pose === 'stand' || pose === 'hold' || pose === 'raise' || pose === 'sway') expect(b.y1, `${where} on its feet`).toBeGreaterThanOrEqual(98);
              }
            }
          }
        }
      }
    });
  }
});

describe('the fixes the story reviews asked of these drawings', async () => {
  const { FIGURES } = await import('./index');
  const art = (id: string) => FIGURES.find((a) => a.id === id);

  it('outlines a small figure on a gold ground, and only there', async () => {
    const { STYLES } = await import('../../styles');
    // how many wide strokes (the contour) a drawing lays down: the pen's own lines are narrower
    const contours = (paint: Paint, px: number): number => {
      let n = 0;
      const target: Record<string, unknown> = { lineWidth: 1, save() {}, restore() {}, translate() {}, scale() {}, rotate() {}, fill() {} };
      target.stroke = () => {
        if ((target.lineWidth as number) > 3) n++;
      };
      const ctx = new Proxy(target, { get: (t, k: string) => (k in t ? t[k] : () => undefined), set: (t, k: string, v) => ((t[k] = v), true) }) as unknown as CanvasRenderingContext2D;
      const pen: Pen = { ctx, paint, u: px / 100, part() {}, line() {}, glow() {}, colour: (r) => paint.roles[r] };
      art('emperor-front')?.draw(pen, { pose: 'stand', frame: 0, frames: 1, v: {}, seed: 1, light: 1 });
      return n;
    };
    expect(contours(STYLES['gold-mosaic'].paint, 160)).toBeGreaterThan(10);
    expect(contours(STYLES['gold-mosaic'].paint, 512)).toBe(0);
    for (const id of ['fresco', 'mosaic', 'woodcut', 'stone', 'cinema'] as const) expect(contours(STYLES[id].paint, 160), id).toBe(0);
  });

  it('lets a courtier leave the tablion off, keeping it by default', () => {
    // the panel is the dress of Justinian's court; Domitian's walls want a court without it
    expect(art('courtier-front')?.options?.tablion).toEqual([true, false]);
    expect(art('courtier-front')?.options?.holding).toEqual(['none', 'codex', 'scroll']);
  });

  it('keeps a trumpeting trunk inside the elephant\'s box in every frame', () => {
    for (const id of ['elephant', 'elephant-rider']) {
      const a = art(id);
      if (!a) throw new Error(`no ${id}`);
      const W = a.aspect * 100;
      const frames = a.poses.trumpet;
      expect(frames, id).toBe(4);
      const bounds = (pose: string, frame: number, v: Record<string, string | number | boolean>, mode: 'silhouette' | 'flat'): Bounds => {
        const b: Bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
        a.draw(stubPen(TEST_PAINTS[mode], 2, b, { parts: 0 }), { pose, frame, frames: a.poses[pose], v, seed: 1, light: 1 });
        return b;
      };
      for (let frame = 0; frame < frames; frame++) {
        for (const v of variants(a)) {
          for (const mode of ['silhouette', 'flat'] as const) {
            const b = bounds('trumpet', frame, v, mode);
            // the raised trunk reaches no higher than what the standing beast carries (an indian
            // tower's spears already stand a little out of the top)
            const top = Math.min(-2, bounds('stand', 0, v, mode).y0);
            const where = `${id} trumpet ${frame} ${JSON.stringify(v)} ${mode}`;
            expect(b.x0, where).toBeGreaterThanOrEqual(-2);
            expect(b.y0, where).toBeGreaterThanOrEqual(top);
            expect(b.x1, where).toBeLessThanOrEqual(W + 2);
          }
        }
      }
    }
  });
});
