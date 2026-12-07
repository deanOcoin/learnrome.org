import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Track, Vec3 } from '../../../stage/script';

/**
 * the shadow play's own pieces. the story is told as puppets pressed to a lamp-lit screen: what
 * stands within a few metres of the screen's plane is sharp and black, what is held back toward
 * the lamp goes soft and pale (the shadow look's post pass does that by depth). so every scene
 * keeps its puppets on one plane near z = 0, a dark strip of ground along the screen's foot, and
 * its scenery held back behind them.
 */

/** the set every scene shares: the shadow look draws no sky and no ground, only the lamp's cloth */
export const SCREEN: SetSpec = {
  sky: { preset: 'night' },
  ground: { kind: 'none' },
  fog: { density: 0 },
  light: { from: 'left' },
};

/**
 * the strip of ground along the foot of the screen, three tiles wide (each 30 m), its line at
 * y = 0. it hangs just behind the puppets, so their feet sink into it rather than float over its
 * edge. one drawing for all three, so the strip costs one texture. thin: a ledge with the lit
 * screen under it, where the listeners' heads show
 */
export function ground(edge: 'grass' | 'bank' | 'rock' | 'water' = 'grass', z = -2.6, x = 0, seed = 1, thin = false, y = 0): CastSpec[] {
  const art = { kit: 'romulus-ground', v: { edge, ...(thin ? { thin } : {}) }, seed };
  const strip = [-30.4, 0, 30.4].map((dx) => fig(art, [x + dx, y, z], { flat: true }));
  if (thin) return strip;
  // the same drawing again below, its edge hidden behind the first: a tall phone sees deep
  return [...strip, ...[-30.4, 0, 30.4].map((dx) => fig(art, [x + dx, y - 8.2, z - 0.05], { flat: true }))];
}

/**
 * a hill held back toward the lamp: far off and huge, so the post pass draws it soft and pale,
 * like a puppet held near the light. its foot fades into a mist at the horizon, behind the
 * puppets, so they stand against the bright cloth
 */
export function hill(x: number, o: { far?: number; h?: number; tops?: 1 | 2; seed?: number; face?: 1 | -1 } = {}): CastSpec {
  const far = o.far ?? 290;
  return fig({ kit: 'romulus-hill', v: { tops: o.tops ?? 1, mist: true }, seed: o.seed ?? 1 }, [x, -2, -far], { h: o.h ?? 72 * (far / 290), flat: true, ...(o.face ? { face: o.face } : {}) });
}

/** the listeners in front of the screen, seen from behind, a row of heads along the bottom */
export function audience(at: Vec3, seed = 1): CastSpec[] {
  return [
    fig({ kit: 'romulus-audience', seed }, [at[0], at[1], at[2]], { flat: true }),
    fig({ kit: 'romulus-audience', seed: seed + 1 }, [at[0] + 5.3, at[1] + 0.03, at[2] + 0.05], { flat: true, face: -1 }),
    fig({ kit: 'romulus-audience', seed: seed + 1 }, [at[0] - 5.3, at[1] - 0.02, at[2] - 0.04], { flat: true, face: -1 }),
  ];
}

/**
 * the rod a puppet is worked by: fixed at `pin` (a place, or keys that follow the puppet), slanting
 * down out of the picture by `slant` degrees. what makes the device plain: these are puppets
 */
export function rod(pin: Track<Vec3>, slant = 0, length = 4, more: Partial<CastSpec> = {}): CastSpec {
  return fig('romulus-rod', pin, { h: length, flat: true, turn: slant, ...more });
}

/** the twins as young men: herdsmen in tunics, each his own drawing */
export const ROMULUS: ArtRef = { kit: 'citizen', seed: 4 };
export const REMUS: ArtRef = { kit: 'citizen', seed: 9 };

/** Romulus as king, helmeted as his coin shows him */
export const KING: ArtRef = { kit: 'general', v: { beard: 'full' }, seed: 3 };

/** warriors of the eighth century as the story imagines them: crested helmets, round shields, spears */
export const ROMAN: ArtRef = { kit: 'hoplite', seed: 2 };
export const SABINE: ArtRef = { kit: 'hoplite', seed: 7 };
