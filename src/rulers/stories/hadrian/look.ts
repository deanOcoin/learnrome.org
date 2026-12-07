import { fx } from '../../../stage/dsl';
import type { ArtRef, FxSpec, SetSpec, Track, Vec3 } from '../../../stage/script';

/**
 * the story's look: an architect's sheets in blueprint, pale lines on cyanotype blue. its device
 * is the drawing itself: a section or a plan is inked while you watch (the hadrian-draft effect,
 * src/stage/fx/special/hadrian-draft.ts), and a building rises on its line as if built course by
 * course. the drawings the kit lacked are in src/stage/kit/extra/hadrian.ts.
 */

export const HADRIAN: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'laurel', beard: 'full', age: 'grown', seat: 'none' }, seed: 76 };
export const YOUNG_HADRIAN: ArtRef = { kit: 'citizen', seed: 76 };
export const TRAJAN: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'none', age: 'grown', seat: 'none' }, seed: 53 };
export const APOLLODORUS: ArtRef = { kit: 'scholar', seed: 9 };

/** a sheet on the drawing board: no sky, no ground, nothing but the paper */
export function sheet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left' }, ...more };
}

/** out of doors, drawn: a ground line and the paper for a sky */
export function site(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'afternoon', sun: { az: -40, el: 20 } }, ground: { kind: 'dry' }, fog: { density: 0 }, light: { from: 'left' }, ...more };
}

/**
 * a kit drawing inked while you watch (right, or round a centre), or built up from the ground (up).
 * opts are the art's own options as name=value pairs
 */
export function draft(
  art: string,
  at: Track<Vec3>,
  o: { h?: number; mode?: 'right' | 'up' | 'down' | 'radial'; dur?: number; from?: number; to?: number; opts?: string; seed?: number; cx?: number; cy?: number; start?: number; ghost?: number; glow?: number; band?: number; erase?: boolean } = {},
): FxSpec {
  const p: Record<string, number | string | boolean> = { art };
  for (const k of ['h', 'mode', 'dur', 'opts', 'seed', 'cx', 'cy', 'start', 'ghost', 'glow', 'band', 'erase'] as const) {
    const v = o[k];
    if (v !== undefined) p[k] = v;
  }
  return fx('hadrian-draft', at, p, { ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) });
}
