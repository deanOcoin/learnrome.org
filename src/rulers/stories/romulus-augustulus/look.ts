import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Track, Vec3 } from '../../../stage/script';

/**
 * the founder's shadow play, played once more: the same lamp-lit cloth, the same strip of ground
 * along its foot, the same hills held back toward the lamp, the same listeners and the same rods
 * as Romulus's story (src/stage/kit/extra/romulus.ts), so the last emperor of the name is told in
 * the first one's look. puppets keep to one plane near z = -1; what is held back goes soft and pale.
 */

/** the shadow look draws no sky and no ground, only the lamp's cloth */
export const SCREEN: SetSpec = {
  sky: { preset: 'night' },
  ground: { kind: 'none' },
  fog: { density: 0 },
  light: { from: 'left' },
};

/**
 * the strip of ground along the foot of the screen, three tiles of Romulus's own, its line at y.
 * it hangs behind the puppets so their feet sink into it; the same drawing again below, for a tall
 * phone; thin is a ledge with the lit screen under it, where the listeners' heads show
 */
export function ground(edge: 'grass' | 'bank' | 'rock' | 'water' = 'grass', z = -2.6, x = 0, seed = 1, thin = false, y = 0): CastSpec[] {
  const art = { kit: 'romulus-ground', v: { edge, ...(thin ? { thin } : {}) }, seed };
  const strip = [-30.4, 0, 30.4].map((dx) => fig(art, [x + dx, y, z], { flat: true }));
  if (thin) return strip;
  return [...strip, ...[-30.4, 0, 30.4].map((dx) => fig(art, [x + dx, y - 8.2, z - 0.05], { flat: true }))];
}

/** a hill held far back toward the lamp, soft and pale, its foot lost in a mist */
export function hill(x: number, o: { far?: number; h?: number; tops?: 1 | 2; seed?: number; face?: 1 | -1 } = {}): CastSpec {
  const far = o.far ?? 290;
  return fig({ kit: 'romulus-hill', v: { tops: o.tops ?? 1, mist: true }, seed: o.seed ?? 1 }, [x, -2, -far], { h: o.h ?? 72 * (far / 290), flat: true, ...(o.face ? { face: o.face } : {}) });
}

/** the listeners in front of the screen, from behind: a row of heads along the bottom */
export function audience(at: Vec3, seed = 1): CastSpec[] {
  return [
    fig({ kit: 'romulus-audience', seed }, at, { flat: true }),
    fig({ kit: 'romulus-audience', seed: seed + 1 }, [at[0] + 5.3, at[1] + 0.03, at[2] + 0.05], { flat: true, face: -1 }),
    fig({ kit: 'romulus-audience', seed: seed + 1 }, [at[0] - 5.3, at[1] - 0.02, at[2] - 0.04], { flat: true, face: -1 }),
  ];
}

/** the rod a puppet is worked by, fixed at `pin` and slanting down out of the picture by `slant` degrees */
export function rod(pin: Track<Vec3>, slant = 0, length = 4, more: Partial<CastSpec> = {}): CastSpec {
  return fig('romulus-rod', pin, { h: length, flat: true, turn: slant, ...more });
}

/** a row of waves on the sea, three drawings to a row, as Romulus's flood is drawn */
export function sea(z: number, x0: number, n: number, seed: number, face: 1 | -1 = 1, h = 1.1): CastSpec[] {
  const w = 6 * h;
  return Array.from({ length: n }, (_, i) => fig({ kit: 'wave', seed: seed + (i % 3) }, [x0 + i * w, -0.5 * h, z], { pose: 'roll', h, face, flat: true }));
}

/* ------------------------------------------------------------------ the people */

/** the boy, the same drawing everywhere: the emperor's robe, the pearl diadem, a boy's height */
export const BOY: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'young', seat: 'none' }, seed: 76 };
/** on the throne */
export const BOY_THRONED: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'young', seat: 'throne' }, seed: 76 };
/** after 476: no diadem, no sceptre, a boy in a tunic and cloak */
export const BOY_PLAIN: ArtRef = { kit: 'citizen', seed: 76 };
/** a man's drawing scaled to a boy of fourteen or so */
export const BOY_H = 2.0;

/** his father: a Roman general, bareheaded */
export const ORESTES: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 31 };
/** the same man thirty years before, at Attila's court, a secretary with his scroll */
export const SECRETARY: ArtRef = { kit: 'scholar', seed: 31 };

export const ATTILA: ArtRef = { kit: 'hun', seed: 5 };
export const EDECO: ArtRef = { kit: 'hun', seed: 12 };

/** the army of Italy in 476: federate soldiers of many peoples */
export const FEDERATES: readonly ArtRef[] = [
  { kit: 'guard-late', seed: 3 },
  { kit: 'german', seed: 4 },
  { kit: 'hun', seed: 7 },
  { kit: 'guard-late', seed: 9 },
  { kit: 'german', seed: 11 },
  { kit: 'guard-late', seed: 14 },
  { kit: 'hun', seed: 15 },
];
