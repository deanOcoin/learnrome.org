import type { Coin } from '../../../rulers/types';
import type { KitArt, Role } from '../types';
import { coinShapes } from './coin';

/**
 * the coin as a kit drawing, for a story's card: the same shapes as the rulers list draws,
 * painted by the style (black with incised lines on a vase, gold with ink on a fresco)
 */

const OPTIONS = {
  beard: ['none', 'stubble', 'short', 'full', 'philosopher'],
  hair: ['short', 'curls', 'long', 'bald', 'veiled', 'bun'],
  crown: ['none', 'laurel', 'diadem', 'radiate', 'helmet', 'pearls', 'lion', 'elephant', 'crown'],
  nose: ['straight', 'hooked', 'snub'],
  age: ['grown', 'young', 'old'],
  face: ['lean', 'round', 'heavy'],
  woman: [false, true],
  metal: ['gold', 'silver', 'bronze'],
  grey: [false, true],
} as const;

function str<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

/** a Coin from a drawing's options */
export function coinOf(v: Readonly<Record<string, string | number | boolean>>): Coin {
  return {
    beard: str(v.beard, OPTIONS.beard, 'none'),
    hair: str(v.hair, OPTIONS.hair, 'short'),
    crown: str(v.crown, OPTIONS.crown, 'none'),
    nose: str(v.nose, OPTIONS.nose, 'straight'),
    age: str(v.age, OPTIONS.age, 'grown'),
    face: str(v.face, OPTIONS.face, 'lean'),
    woman: v.woman === true,
    metal: str(v.metal, OPTIONS.metal, 'gold'),
  };
}

export const COIN: KitArt = {
  id: 'coin',
  kind: 'emblem',
  h: 1,
  aspect: 1,
  anchor: [0.5, 0.5],
  poses: { still: 1, spin: 8 },
  options: OPTIONS,
  about: "a ruler's coin: a struck profile head with a beaded rim, with the Coin's features as options; spin turns it",
  draw(pen, o) {
    const coin = coinOf(o.v);
    const sh = coinShapes(coin);
    const ctx = pen.ctx;
    const grey = o.v.grey === true;
    const metal: Role = grey ? 'stone' : coin.metal === 'silver' ? 'metal' : 'gold';
    const pig = grey ? undefined : coin.metal === 'bronze' ? 'bronze' : undefined;
    ctx.save();
    if (o.pose === 'spin') {
      // a coin turning on its edge: squeezed, and showing its back half the turn
      const a = (o.frame / Math.max(1, o.frames)) * Math.PI * 2;
      ctx.translate(50, 0);
      ctx.scale(Math.max(0.04, Math.abs(Math.cos(a))), 1);
      ctx.translate(-50, 0);
    }
    pen.part(sh.flan, metal, pig ? { pigment: pig } : undefined);
    pen.line(sh.field, { w: 0.6, alpha: 0.5 });
    const beads = new Path2D();
    for (const [x, y] of sh.beads) {
      beads.moveTo(x + 1.6, y);
      beads.arc(x, y, 1.6, 0, Math.PI * 2);
      beads.closePath();
    }
    pen.line(beads, { w: 0.7, alpha: 0.7 });
    pen.line(sh.legend, { w: 1, alpha: 0.6 });
    ctx.save();
    ctx.translate(1.4, 1.6);
    pen.part(sh.relief, 'dark', { alpha: 0.35 });
    ctx.restore();
    pen.part(sh.relief, metal, pig ? { pigment: pig } : undefined);
    if (sh.hair) pen.part(sh.hair, 'dark', { alpha: 0.18 });
    if (sh.beard) pen.part(sh.beard, 'dark', { alpha: 0.18 });
    pen.line(sh.face, { w: 0.9, alpha: 0.9 });
    if (sh.hair) pen.line(sh.hair, { w: 0.8, alpha: 0.8 });
    if (sh.beard) pen.line(sh.beard, { w: 0.8, alpha: 0.8 });
    if (sh.crown) pen.line(sh.crown, { w: 0.8, alpha: 0.85 });
    pen.line(sh.lines, { w: 0.8, alpha: 0.8 });
    ctx.restore();
  },
};
