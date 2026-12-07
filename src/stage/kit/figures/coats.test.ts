import { beforeAll, describe, expect, it } from 'vitest';
import { STYLES } from '../../styles';
import type { KitArt, Paint, Pen, Role } from '../types';
import { coatsOf } from './coats';

/**
 * the fixed coats (a black, white or grey horse, the grey elephant) in the looks with a palette of
 * their own: drawn there in the paint's own colours where the palette lacks them, and left exactly
 * as they were everywhere else, so the stories already drawn don't change
 */

class StubPath {
  moveTo() {}
  lineTo() {}
  bezierCurveTo() {}
  quadraticCurveTo() {}
  arc() {}
  arcTo() {}
  ellipse() {}
  rect() {}
  closePath() {}
  addPath() {}
}

beforeAll(() => {
  (globalThis as unknown as { Path2D: unknown }).Path2D = StubPath;
});

const ctx = new Proxy({} as Record<string, unknown>, {
  get: (t, k: string) => (k in t ? t[k] : () => undefined),
  set: (t, k: string, v) => {
    t[k] = v;
    return true;
  },
}) as unknown as CanvasRenderingContext2D;

/** every pigment the drawing asked for, by role */
function pigmentsOf(art: KitArt, paint: Paint, v: Record<string, string | boolean>): Set<string> {
  const used = new Set<string>();
  const pen: Pen = {
    ctx,
    paint,
    u: 2,
    part(_p, role: Role, o) {
      if (o?.pigment) used.add(`${role}:${o.pigment}`);
    },
    line() {},
    glow() {},
    colour: (r) => paint.roles[r],
  };
  art.draw(pen, { pose: 'stand', frame: 0, frames: 1, v, seed: 1, light: 1 });
  return used;
}

const OWN = ['vase-red', 'fresco', 'papyrus', 'mosaic', 'gold-mosaic'];
const COAT_PIGMENTS = ['elephant', 'horse-black', 'linen', 'marble-shadow', 'ash', 'black-glaze'];

describe('coats in a palette of their own', async () => {
  const { FIGURES } = await import('./index');
  const art = (id: string) => {
    const a = FIGURES.find((x) => x.id === id);
    if (!a) throw new Error(`no ${id}`);
    return a;
  };

  it('knows the five looks that paint in a palette of their own, and only them', () => {
    const own = Object.entries(STYLES)
      .filter(([, s]) => coatsOf(s.paint))
      .map(([id]) => id)
      .sort();
    expect(own).toEqual([...OWN].sort());
    // what a first-person viewer holds is never repainted
    for (const s of Object.values(STYLES)) if (s.held) expect(coatsOf(s.held)).toBeNull();
  });

  it('draws grey horses and elephants in the paint where the palette has no such grey', () => {
    for (const id of OWN) {
      const paint = STYLES[id as keyof typeof STYLES].paint;
      for (const [a, v] of [
        ['horse', { colour: 'grey' }],
        ['cavalry', { colour: 'grey' }],
        ['elephant', { kind: 'african' }],
        ['elephant-rider', { kind: 'epirus' }],
      ] as const) {
        const used = [...pigmentsOf(art(a), paint, v)].filter((p) => COAT_PIGMENTS.some((c) => p.endsWith(`:${c}`)));
        expect(used, `${a} in ${id}`).toEqual([]);
      }
    }
  });

  it('keeps black and white where the palette has them, and redraws them on a red-figure pot', () => {
    const black = (id: string) => pigmentsOf(art('horse'), STYLES[id as keyof typeof STYLES].paint, { colour: 'black' });
    const white = (id: string) => pigmentsOf(art('horse'), STYLES[id as keyof typeof STYLES].paint, { colour: 'white' });
    for (const id of ['fresco', 'mosaic', 'papyrus', 'gold-mosaic']) {
      expect(black(id).has('beast:horse-black'), id).toBe(true);
      expect(white(id).has('pale:linen'), id).toBe(true);
    }
    // on red-figure a black horse would sink into the glaze: he is left in the clay under a wash
    expect([...black('vase-red')]).toEqual([]);
    expect([...white('vase-red')]).toEqual([]);
  });

  it('leaves every other look exactly as it drew them', () => {
    for (const [id, s] of Object.entries(STYLES)) {
      if (OWN.includes(id)) continue;
      expect(pigmentsOf(art('horse'), s.paint, { colour: 'grey' }).has('beast:marble-shadow'), id).toBe(true);
      expect(pigmentsOf(art('horse'), s.paint, { colour: 'black' }).has('beast:horse-black'), id).toBe(true);
      expect(pigmentsOf(art('elephant'), s.paint, {}).has('beast:elephant'), id).toBe(true);
    }
    // a bay horse never had a fixed coat
    expect([...pigmentsOf(art('horse'), STYLES['vase-red'].paint, { colour: 'bay' })]).toEqual([]);
  });
});
