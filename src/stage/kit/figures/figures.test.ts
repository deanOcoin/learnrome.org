import { describe, expect, it } from 'vitest';
import { ROLES, type Paint, type Pen, type Role } from '../types';

/**
 * every figure drawn in node: every pose, every frame, every option, a few seeds and all four
 * paints, with a stand-in Path2D and Pen that throw on a non-finite number. a drawer that
 * divides by nought or reaches for a missing joint fails here rather than on someone's phone.
 */

const finite = (where: string, args: readonly unknown[]) => {
  for (const a of args) {
    if (typeof a === 'number' && !Number.isFinite(a)) throw new Error(`${where}: non-finite ${a} in (${args.join(', ')})`);
  }
};

class StubPath {
  ops = 0;
  constructor(_p?: unknown) {}
  moveTo(...a: number[]) {
    finite('moveTo', a);
    this.ops++;
  }
  lineTo(...a: number[]) {
    finite('lineTo', a);
    this.ops++;
  }
  bezierCurveTo(...a: number[]) {
    finite('bezierCurveTo', a);
    this.ops++;
  }
  quadraticCurveTo(...a: number[]) {
    finite('quadraticCurveTo', a);
    this.ops++;
  }
  arc(...a: (number | boolean)[]) {
    finite('arc', a);
    if ((a[2] as number) < 0) throw new Error(`arc: negative radius ${a[2]}`);
    this.ops++;
  }
  arcTo(...a: number[]) {
    finite('arcTo', a);
    this.ops++;
  }
  ellipse(...a: (number | boolean)[]) {
    finite('ellipse', a);
    if ((a[2] as number) < 0 || (a[3] as number) < 0) throw new Error('ellipse: negative radius');
    this.ops++;
  }
  rect(...a: number[]) {
    finite('rect', a);
    this.ops++;
  }
  closePath() {}
  addPath(p: StubPath) {
    if (!(p instanceof StubPath)) throw new Error('addPath: not a path');
    this.ops += p.ops;
  }
}

(globalThis as unknown as { Path2D: unknown }).Path2D = StubPath;

/** a context that checks every number it is given and draws nothing */
function stubContext(): CanvasRenderingContext2D {
  const gradient = { addColorStop: (o: number) => finite('addColorStop', [o]) };
  const target: Record<string, unknown> = {
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineWidth: 1,
    fillStyle: '',
    strokeStyle: '',
    lineJoin: 'round',
    lineCap: 'round',
    createRadialGradient: (...a: number[]) => {
      finite('createRadialGradient', a);
      return gradient;
    },
    createLinearGradient: (...a: number[]) => {
      finite('createLinearGradient', a);
      return gradient;
    },
  };
  return new Proxy(target, {
    get(t, k: string) {
      if (k in t) return t[k];
      return (...a: unknown[]) => finite(k, a);
    },
    set(t, k: string, v) {
      if ((k === 'globalAlpha' || k === 'lineWidth') && (typeof v !== 'number' || !Number.isFinite(v))) throw new Error(`${k} set to ${v}`);
      t[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

// written as escapes: the hidden-text check refuses Greek letters in source
const GREEK = new RegExp('[\\u0370-\\u03ff\\u1f00-\\u1fff]');

const MODES: readonly Paint['mode'][] = ['silhouette', 'flat', 'painted', 'line'];

function stubPen(mode: Paint['mode'], stats: { parts: number; lines: number }): Pen {
  const roles = Object.fromEntries(ROLES.map((r) => [r, '#808080'])) as Record<Role, string>;
  const paint: Paint = { mode, roles, body: '#000', ink: '#111', incise: '#c00', incision: 0.4, rim: '#fa0', rimWidth: 0.8, shade: '#333', paper: '#eee', outline: 0.5 };
  const ctx = stubContext();
  return {
    ctx,
    paint,
    u: 2,
    part(path, role, o) {
      if (!(path instanceof StubPath)) throw new Error('part: not a path');
      if (!ROLES.includes(role)) throw new Error(`part: unknown role ${role}`);
      if (o?.alpha !== undefined) finite('part alpha', [o.alpha]);
      stats.parts++;
    },
    line(path, o) {
      if (!(path instanceof StubPath)) throw new Error('line: not a path');
      finite('line', [o?.w ?? 1, o?.alpha ?? 1]);
      stats.lines++;
    },
    glow(x, y, r, _c, a) {
      finite('glow', [x, y, r, a ?? 1]);
    },
    colour: () => '#808080',
  };
}

// the figures import Path2D only when they draw, so they load after the stand-in is in place
const { FIGURES } = await import('./index');
const { drawCoinPortrait } = await import('./coin');

/** the ids the story writers were promised */
const PROMISED: Record<string, readonly string[]> = {
  figure: [
    'legionary',
    'centurion',
    'general',
    'emperor',
    'senator',
    'citizen',
    'woman',
    'child',
    'priest',
    'vestal',
    'hoplite',
    'phalangite',
    'persian',
    'persian-king',
    'gaul',
    'briton',
    'german',
    'dacian',
    'parthian',
    'hun',
    'egyptian',
    'guard-late',
    'janissary',
    'monk',
    'bishop',
    'gladiator',
    'worker',
    'rower',
    'archer',
    'musician',
    'scholar',
    'philosopher',
    'crowd-person',
  ],
  rider: ['cavalry', 'companion', 'cataphract', 'horse-archer', 'rider-emperor', 'chariot', 'elephant-rider', 'camel-rider'],
  animal: ['horse', 'elephant', 'camel', 'dog', 'wolf', 'eagle', 'chicken', 'ostrich', 'lion', 'bull', 'goat', 'sheep', 'snake', 'geese', 'birds'],
  hold: ['hold-reins', 'hold-sword', 'hold-pen', 'hold-scroll', 'hold-torch', 'hold-shield'],
  emblem: ['coin'],
};

describe('the figures', () => {
  it('has every promised drawing, once, of the right kind', () => {
    const ids = FIGURES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [kind, want] of Object.entries(PROMISED)) {
      for (const id of want) {
        const art = FIGURES.find((a) => a.id === id);
        expect(art, id).toBeDefined();
        expect(art?.kind, id).toBe(kind);
      }
    }
  });

  it('gives people the poses the stories rely on', () => {
    const want: Record<string, number> = { stand: 1, walk: 8, march: 8, run: 8, fight: 4, raise: 1, point: 1, kneel: 1, fall: 4, lie: 1, sit: 1, cheer: 4 };
    for (const id of PROMISED.figure) {
      if (id === 'rower' || id === 'crowd-person') continue;
      const art = FIGURES.find((a) => a.id === id);
      for (const [pose, n] of Object.entries(want)) expect(art?.poses[pose], `${id} ${pose}`).toBe(n);
    }
    for (const id of ['cavalry', 'companion', 'cataphract', 'horse-archer', 'rider-emperor', 'horse']) {
      const art = FIGURES.find((a) => a.id === id);
      expect(art?.poses, id).toMatchObject({ stand: 1, walk: 8, gallop: 8, rear: 4 });
    }
    expect(FIGURES.find((a) => a.id === 'hold-reins')?.poses).toMatchObject({ walk: 8, gallop: 8 });
  });

  it('keeps its boxes sane', () => {
    for (const a of FIGURES) {
      expect(a.h, a.id).toBeGreaterThan(0);
      expect(a.aspect, a.id).toBeGreaterThan(0);
      expect(a.anchor[0], a.id).toBeGreaterThanOrEqual(0);
      expect(a.anchor[0], a.id).toBeLessThanOrEqual(1);
      expect(Object.keys(a.poses).length, a.id).toBeGreaterThan(0);
      expect(a.about.length, a.id).toBeGreaterThan(10);
      // no Greek letters in the kit's words (the hidden-text check would refuse the build)
      expect(GREEK.test(a.about), a.id).toBe(false);
      for (const vals of Object.values(a.options ?? {})) expect(vals.length, a.id).toBeGreaterThan(0);
    }
  });

  it('draws every pose, frame and option in every paint without a throw or a bad number', () => {
    let draws = 0;
    for (const art of FIGURES) {
      const variants: Record<string, string | number | boolean>[] = [{}];
      for (const [k, vals] of Object.entries(art.options ?? {})) for (const v of vals) variants.push({ [k]: v });
      for (const [pose, frames] of Object.entries(art.poses)) {
        for (let frame = 0; frame < frames; frame++) {
          for (const [vi, v] of variants.entries()) {
            const mode = MODES[(frame + vi) % MODES.length];
            for (const seed of vi === 0 ? [0, 1, 7, 12345] : [3]) {
              const stats = { parts: 0, lines: 0 };
              const pen = stubPen(mode, stats);
              try {
                art.draw(pen, { pose, frame, frames, v, seed, light: seed % 2 ? -1 : 1 });
              } catch (e) {
                throw new Error(`${art.id} ${pose} ${frame}/${frames} ${JSON.stringify(v)} seed ${seed} ${mode}: ${(e as Error).message}`);
              }
              expect(stats.parts, `${art.id} ${pose} drew nothing`).toBeGreaterThan(0);
              draws++;
            }
          }
        }
      }
    }
    expect(draws).toBeGreaterThan(1000);
  });

  it('draws coin portraits for every feature, plain and grey', () => {
    const beards = ['none', 'stubble', 'short', 'full', 'philosopher'] as const;
    const hairs = ['short', 'curls', 'long', 'bald', 'veiled', 'bun'] as const;
    const crowns = ['none', 'laurel', 'diadem', 'radiate', 'helmet', 'pearls', 'lion', 'elephant', 'crown'] as const;
    const metals = ['gold', 'silver', 'bronze'] as const;
    let n = 0;
    for (const beard of beards)
      for (const hair of hairs)
        for (const crown of crowns) {
          const coin = { beard, hair, crown, nose: (['straight', 'hooked', 'snub'] as const)[n % 3], age: (['young', 'grown', 'old'] as const)[n % 3], face: (['lean', 'round', 'heavy'] as const)[n % 3], woman: n % 5 === 0, metal: metals[n % 3] };
          for (const px of [40, 64]) drawCoinPortrait(stubContext(), px, coin, { grey: n % 2 === 0 });
          n++;
        }
    expect(n).toBe(beards.length * hairs.length * crowns.length);
  });
});
