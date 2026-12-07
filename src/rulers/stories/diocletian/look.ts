import { fx } from '../../../stage/dsl';
import type { ArtRef, FxSpec, SetSpec, Track, Vec3 } from '../../../stage/script';

/**
 * the story's look: the blueprint again, as for Hadrian, but the sheets are a surveyor's and a
 * planner's, not an architect's of single buildings. its device is the empire itself drawn up and
 * redrawn: surveyed province by province, cut in four with a dashed centre line for each pair of
 * emperors, its provinces halved and gathered into dioceses, and at the end a camp-shaped palace
 * in four quarters and a garden of cabbages drawn as solemnly as a temple. the drawings are in
 * src/stage/kit/extra/diocletian.ts; the pen is the hadrian-draft effect, which inks a drawing while
 * you watch.
 */

// the face the roster strikes on his coins: heavy, stubbled, old before his time
const COIN = { beard: 'stubble', hair: 'short', crown: 'laurel', nose: 'straight', face: 'heavy' } as const;
export const COIN_DIOCLETIAN: ArtRef = { kit: 'coin', v: { ...COIN, age: 'old' } };
export const COIN_MAXIMIAN: ArtRef = { kit: 'coin', v: { ...COIN, age: 'grown' } };
// the Caesars younger, and as like their seniors as the porphyry group makes them
export const COIN_CONSTANTIUS: ArtRef = { kit: 'coin', v: { ...COIN, age: 'young', face: 'lean' } };
export const COIN_GALERIUS: ArtRef = { kit: 'coin', v: { ...COIN, age: 'young', face: 'round' } };

export const OLD_DIOCLETIAN: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'none', beard: 'stubble', age: 'old', seat: 'none' }, seed: 46 };
export const APER: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 12 };

/** a sheet on the planner's table: nothing but the paper */
export function sheet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left' }, ...more };
}

/** out of doors, drawn: a ground line and the paper for a sky */
export function site(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'afternoon', sun: { az: -40, el: 20 } }, ground: { kind: 'dry' }, fog: { density: 0 }, light: { from: 'left' }, ...more };
}

/**
 * a kit drawing inked while you watch (across, up from its foot, or round a centre as a compass
 * swings), or rubbed out with erase. opts are the art's own options as name=value pairs. px is the
 * texture's height: a figure that stands in for a cut-out wants about the cut-out's own, or its
 * lines come out finer than the figures beside it
 */
export function draft(
  art: string,
  at: Track<Vec3>,
  o: { h?: number; mode?: 'right' | 'up' | 'down' | 'radial'; dur?: number; from?: number; to?: number; opts?: string; seed?: number; pose?: string; cx?: number; cy?: number; start?: number; ghost?: number; glow?: number; band?: number; erase?: boolean; px?: number } = {},
): FxSpec {
  const p: Record<string, number | string | boolean> = { art };
  for (const k of ['h', 'mode', 'dur', 'opts', 'seed', 'pose', 'cx', 'cy', 'start', 'ghost', 'glow', 'band', 'erase', 'px'] as const) {
    const v = o[k];
    if (v !== undefined) p[k] = v;
  }
  return fx('hadrian-draft', at, p, { ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) });
}

/** a kit art's options written as the draft effect reads them */
export function opts(v: Readonly<Record<string, string | number | boolean>>): string {
  return Object.entries(v)
    .map(([k, x]) => `${k}=${x}`)
    .join(',');
}

// the survey of the empire (diocletian-map): 10 m tall at its own size, 1.30 times as wide, its
// frame from 11 west to 45 east and 24 to 57 north, on a plate carree squeezed at 40 north
const LON0 = -11;
const LON1 = 45;
const LAT0 = 24;
const LAT1 = 57;
const KX = Math.cos((40 * Math.PI) / 180);
const MAP_ASPECT = ((LON1 - LON0) * KX) / (LAT1 - LAT0);

/** where a place on the survey stands in the world, for a map `h` metres tall with its foot's middle at `foot` */
export function onMap(foot: Vec3, h: number, lon: number, lat: number, dz = 0.02): Vec3 {
  const w = h * MAP_ASPECT;
  const u = ((lon - LON0) * KX) / ((LON1 - LON0) * KX);
  const v = (lat - LAT0) / (LAT1 - LAT0);
  return [foot[0] - w / 2 + u * w, foot[1] + v * h, foot[2] + dz];
}
