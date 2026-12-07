import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, Vec3 } from '../../../stage/script';

/**
 * the story's look: a film, and its device the mountain across the bay at night. Vesuvius is the
 * same drawing everywhere (src/stage/kit/extra/titus.ts), with the cloud Pliny the Younger saw
 * standing on it, and the fleet's warships. Titus is the same drawing in the field and on the throne.
 */

/** Titus at thirty, in the field: bareheaded, beardless, in his general's cloak */
export const GENERAL: ArtRef = { kit: 'general', v: { helmet: false, beard: 'none' }, seed: 79 };
/** Titus as emperor, in the toga */
export const TITUS: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'none', age: 'grown', seat: 'none' }, seed: 79 };
/** at dinner, the wreath off, in his chair */
export const TITUS_SEATED: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'none', age: 'grown', seat: 'curule' }, seed: 79 };

/** n faces in a crowd, each its own drawing, so no two neighbours are twins */
export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/**
 * Vesuvius, h metres high, its foot at `at`, and the cloud on it, `tall` times the mountain's
 * height. the cloud stands a little behind, so the summit hides its root; smoke rising in front of
 * the root gives it life (one still drawing, which would jump if its frames were swapped)
 */
export function vesuvius(at: Vec3, h: number, o: { lit?: boolean; fire?: boolean; tall?: number; fall?: boolean; smoke?: boolean } = {}): { cast: CastSpec[]; fx: FxSpec[] } {
  const top: Vec3 = [at[0], at[1] + h * 0.875, at[2]];
  const ph = h * (o.tall ?? 3.4);
  const cast = [
    fig({ kit: 'titus-plume', v: { lit: !!o.lit, fall: o.fall ?? true } }, [top[0], top[1], at[2] - 4], { h: ph }),
    fig({ kit: 'titus-vesuvius', v: { fire: !!o.fire } }, at, { h, pose: o.fire ? 'burn' : 'still' }),
  ];
  const fxs: FxSpec[] = [];
  if (o.smoke !== false) {
    fxs.push(fx('smoke', [top[0], top[1] + h * 0.05, at[2] + 2], { size: h * 0.09, rise: h * 0.035, wind: h * 0.004, amount: 0.55, colour: o.lit ? 'ash' : 'smoke', height: h * 1.4 }));
  }
  if (o.lit) {
    // the glare on the summit, and the column lit from below
    fxs.push(fx('glow', [top[0], top[1] + h * 0.06, at[2] + 3], { size: h * 0.55, colour: 'ember', strength: 0.9, flicker: 0.35 }));
    fxs.push(fx('glow', [top[0], top[1] + ph * 0.3, at[2] - 2], { size: ph * 0.35, colour: 'ember', strength: 0.35, flicker: 0.2 }));
  }
  return { cast, fx: fxs };
}

/** a warship of the fleet, its oars sweeping, from a to b over the scene */
export function warship(a: Vec3, b: Vec3, t1: number, o: { face?: 1 | -1; seed?: number; sail?: boolean; h?: number } = {}): CastSpec {
  return fig({ kit: 'trireme', v: { sail: o.sail ?? false }, seed: o.seed ?? 1 }, [{ t: 0, v: a }, { t: t1, v: b }], {
    pose: 'row',
    h: o.h ?? 14,
    face: o.face ?? 1,
    // a stroke every two seconds, the hull rising a little on each
    motion: { kind: 'row', speed: 0.5 },
  });
}

/** a warship of the fleet riding at anchor, oars shipped */
export function anchored(at: Vec3, o: { face?: 1 | -1; seed?: number; h?: number } = {}): CastSpec {
  return fig({ kit: 'trireme', v: { sail: false }, seed: o.seed ?? 1 }, at, { h: o.h ?? 14, face: o.face ?? 1, motion: { kind: 'float', speed: 0.1, amount: 0.25 } });
}
