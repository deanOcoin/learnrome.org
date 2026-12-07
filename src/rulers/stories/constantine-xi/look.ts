import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, Vec3 } from '../../../stage/script';

/**
 * the story's look: a film, and its device the land walls of Constantinople in 1453, seen in first
 * person from the inner wall's walk. the battlements are held in the foreground
 * (src/stage/kit/extra/constantine-xi.ts), the outer wall below, and beyond the moat the Ottoman
 * camp. Rome's side is warm and the other cool only on the globe; on the stage both sides are
 * people of the same dusk. the coda leaves the film for the gold of Hagia Sophia's dome.
 */

/** the height of the inner wall's walk, where a first-person camera stands (eyes 1.6 m above) */
export const WALK = 12;
export const EYE = WALK + 1.6;

/** Constantine XI: in the loros at Mistra; in armour, bareheaded, on the walls */
export const EMPEROR: ArtRef = { kit: 'emperor', v: { dress: 'loros', crown: 'crown', beard: 'full', age: 'grown', seat: 'none' }, seed: 11 };
export const EMPEROR_ARMED: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'none', beard: 'full', age: 'grown', seat: 'none' }, seed: 11 };
export const SULTAN: ArtRef = { kit: 'constantine-xi-sultan' };
export const JANISSARY: ArtRef = { kit: 'janissary' };

/** n faces in a crowd, each its own drawing, so no two neighbours are twins */
export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/** how tall the battlements stand on the walk: the breastwork comes to 0.77 m, a merlon to 1.5 m */
export const PARAPET_H = 1.6;
const STRIP = PARAPET_H * 6;
/** the middle of a crenel in the strip centred at x = 0: 73 units of 600 right of a step from 6, 3 steps in */
export const CRENEL_X = ((6 + 90 * 3 + 67) / 600 - 0.5) * STRIP;
// (copies step 0.985 of a strip, so the one centred on x = 0 keeps its crenel where it was)

/**
 * the battlements in front of a camera on the walk: copies of the strip side by side at depth z, one
 * centred on x = 0. each overlaps the next a little, and the copy on the light's side stands a
 * hair nearer, so the lit edge where two meet is covered (as the Alesia lines in Caesar's story)
 */
export function parapet(z: number, light: 'left' | 'right', n = 9, from = -(n - 1) / 2): CastSpec[] {
  const step = light === 'left' ? -0.02 : 0.02;
  // three drawings in turn, so a long run of battlements costs three textures, not one a copy
  return Array.from({ length: n }, (_, i) =>
    fig({ kit: 'constantine-xi-parapet', seed: 3 + (i % 3) }, [(from + i) * STRIP * 0.985, WALK, z + i * step], { h: PARAPET_H, flat: true }),
  );
}

/**
 * the outer wall below, at depth z: stretches of 60 m, a tower in the middle of each, three to a
 * side; with a gap, the stretches stand back from the middle to leave a breach that wide
 */
export function outerWall(z: number, gap = 0): CastSpec[] {
  const out: CastSpec[] = [];
  for (let k = 0; k < 3; k++) {
    for (const side of [-1, 1]) {
      const x = gap > 0 ? side * (gap / 2 + 30 + k * 60) : side * (30 + k * 60);
      // two drawings in turn, a square tower and a round one
      out.push(fig({ kit: 'constantine-xi-outer', seed: (k + (side > 0 ? 1 : 0)) % 2 }, [x, 0, z - k * 0.2 - (side > 0 ? 0.1 : 0)], { flat: true }));
    }
  }
  return out;
}

/** the breach between, packed with the night's repairs: copies of the stockade across `width` metres */
export function stockade(z: number, width: number): CastSpec[] {
  const w = 6 * 3.4;
  const n = Math.max(1, Math.round(width / w));
  return Array.from({ length: n }, (_, i) => fig({ kit: 'constantine-xi-stockade', seed: i + 1 }, [(i - (n - 1) / 2) * w, 0, z - (i % 2) * 0.2], { h: 6, flat: true }));
}

/** a torch on its pole, and its light */
export function torch(at: Vec3, seed = 1, strength = 0.6): { cast: CastSpec; light: FxSpec } {
  return {
    cast: fig({ kit: 'torch', pose: 'burn', seed }, at, { h: 2.1 }),
    light: fx('glow', [at[0], at[1] + 2, at[2]], { size: 3, colour: 'fire', strength, flicker: 0.45 }),
  };
}

/** the Ottoman camp's nearer tents in a band across the plain at depth z, with fires among them */
export function camp(z: number, width: number, n: number, seed: number, cx = 0): { cast: CastSpec[]; fx: FxSpec[] } {
  const cast: CastSpec[] = [];
  const fxs: FxSpec[] = [];
  for (let i = 0; i < n; i++) {
    // a fixed scatter, so the same seed always pitches the same camp
    const u = (i + 0.5) / n;
    const x = cx - width / 2 + u * width + Math.sin(i * 12.9898 + seed) * (width / n) * 0.4;
    const dz = Math.cos(i * 78.233 + seed) * 18;
    cast.push(fig({ kit: 'tent', seed: seed + (i % 4) }, [x, 0, z + dz], { h: 4 + (i % 3) }));
    if (i % 2 === 0) fxs.push(fx('glow', [x + 6, 1, z + dz + 6], { size: 12, colour: 'fire', strength: 0.7, flicker: 0.4 }));
  }
  return { cast, fx: fxs };
}
