import { army, fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * what the chapters share. the story is set in glass and gold the way the apse of San Vitale at
 * Ravenna sets Justinian and Theodora with their courts (about 547): people face on, in a row on a
 * green ground, the gold behind them. the panel of the emperor opens the story and closes it, and
 * every scene between is composed as another panel of the same walls. a cut-out stands a little in
 * front of or behind its neighbours, so a slow camera finds depth in the glass.
 */

/** Justinian as San Vitale shows him: crown, nimbus, the purple cloak, the gold dish for the bread */
export const JUSTINIAN: ArtRef = { kit: 'emperor-front', v: { dress: 'chlamys', crown: 'crown', nimbus: true, holding: 'paten', beard: 'none' }, seed: 527 };
/** the same man with his hands empty, for the scenes of his life */
export const JUSTINIAN_BARE: ArtRef = { kit: 'emperor-front', v: { dress: 'chlamys', crown: 'crown', nimbus: true, holding: 'none', beard: 'none' }, seed: 527 };
/** the young nephew at his uncle's court: an official's white cloak with its purple panel */
export const NEPHEW: ArtRef = { kit: 'courtier-front', v: { tablion: true, holding: 'codex', beard: 'none' }, seed: 482 };
/** his uncle Justin, old, beardless as his coins show him, in the pearl diadem */
export const JUSTIN: ArtRef = { kit: 'emperor-front', v: { dress: 'chlamys', crown: 'diadem', nimbus: true, holding: 'scroll', beard: 'none' }, seed: 518 };
/** Theodora as San Vitale shows her: the tall crown hung with pearls, the chalice */
export const THEODORA: ArtRef = { kit: 'empress-front', v: { crown: 'empress', nimbus: true, holding: 'chalice' }, seed: 548 };
export const THEODORA_BARE: ArtRef = { kit: 'empress-front', v: { crown: 'empress', nimbus: true, holding: 'none' }, seed: 548 };
/** Maximian, bishop of Ravenna, who dedicated the church: the only one named on the wall */
export const MAXIMIAN: ArtRef = { kit: 'bishop-front', v: { cross: true, nimbus: false, beard: 'short' }, seed: 546 };

export const courtier = (seed: number, holding: 'none' | 'codex' | 'scroll' = 'none'): ArtRef => ({ kit: 'courtier-front', v: { tablion: true, holding }, seed });
export const lady = (seed: number): ArtRef => ({ kit: 'courtier-front', v: { woman: true }, seed });
export const guard = (seed: number, shield: 'green' | 'red' | 'blue' | 'gold' = 'green'): ArtRef => ({ kit: 'guard-front', v: { shield, chi: true }, seed });
/** the clergy beside the bishop wear the plain white tunic, no court panel */
export const cleric = (seed: number, holding: 'none' | 'codex' = 'codex'): ArtRef => ({ kit: 'courtier-front', v: { tablion: false, holding, beard: 'none' }, seed });
export const soldier = (seed: number): ArtRef => ({ kit: 'soldier-front', v: { helmet: 'ridge', carry: 'spear', shield: true }, seed });

/** n faces of a crowd seen face on, each its own drawing */
export function people(n: number, from: number, holding: 'none' | 'palm' = 'none'): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-front', v: { holding }, seed: from + i }));
}

/**
 * a wall of the apse: nothing behind the people but gold. there is no ground plane (seen from a
 * standing eye it would sit green behind their knees); the green is a strip of glass at their
 * feet (`green`), so the gold reaches down to the ground line as it does on the walls
 */
export function wall(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'none' }, fog: { density: 0 }, light: { from: 'left', strength: 1 }, ...more };
}

/**
 * the strip of green the figures of a panel stand on: three tiles of the kit's ground strip side by
 * side (30.6 m each), its grassy edge at y 0, just behind the farthest figure. a tile is outlined at
 * its ends, so the middle one is centred: two tiles meeting at x 0 drew a dark seam up the middle
 * of every panel
 */
export function green(z: number, edge: 'grass' | 'water' = 'grass', y = 0, xs: readonly number[] = [-30.6, 0, 30.6]): CastSpec[] {
  return xs.map((x, i) => fig({ kit: 'ground-strip', v: { edge }, seed: 3 + i }, [x, y, z], { flat: true }));
}

/** a standing figure's face, for a camera close on it (the box is 2.4 m; the person about 1.8) */
export const FACE = 1.6;

/* ------------------------------------------------------------------ the panel of the emperor */

/** the panel's figures stand on this line, a little in front of or behind it */
export const PANEL_Z = -8;

/**
 * the emperor's panel at San Vitale, left to right as you face it: the guard with the chi-rho on
 * the shield, two officials, Justinian with the dish, one more official, Maximian with his cross,
 * a deacon with the Gospels. each figure flat to the wall, as the glass is, at its own small depth
 */
export function emperorPanel(z = PANEL_Z): CastSpec[] {
  const at = (x: number, dz: number): Vec3 => [x, 0, z + dz];
  return [
    // the guard, packed behind the shield, their spears over their heads
    fig(guard(11), at(-3.95, -0.3), { flat: true }),
    fig(guard(12, 'blue'), at(-3.4, -0.2), { flat: true }),
    fig(guard(13), at(-2.8, -0.05), { flat: true }),
    fig(courtier(21), at(-2.0, -0.12), { flat: true }),
    fig(courtier(22), at(-1.3, -0.04), { flat: true }),
    fig(JUSTINIAN, at(-0.35, 0.2), { flat: true }),
    fig(courtier(23), at(0.6, -0.08), { flat: true }),
    fig(MAXIMIAN, at(1.35, 0.12), { flat: true }),
    fig(cleric(31, 'codex'), at(2.1, -0.04), { flat: true }),
    fig(cleric(32, 'none'), at(2.8, -0.16), { flat: true }),
    ...green(z - 0.6),
  ];
}

/**
 * the empress's panel facing it: two officials, Theodora with the chalice, and the ladies of her
 * court
 */
export function empressPanel(z = PANEL_Z): CastSpec[] {
  const at = (x: number, dz: number): Vec3 => [x, 0, z + dz];
  return [
    fig(courtier(41), at(-3.1, -0.2), { flat: true }),
    fig(courtier(42, 'scroll'), at(-2.4, -0.1), { flat: true }),
    fig(THEODORA, at(-1.35, 0.2), { flat: true }),
    ...[-0.4, 0.3, 1.0, 1.7, 2.4, 3.1].map((x, i) => fig(lady(51 + i * 3), at(x, -0.05 * i - 0.04), { flat: true })),
    ...green(z - 0.6),
  ];
}

/* ------------------------------------------------------------------ the Hippodrome */

/** rows of people in the near stands, face on to the emperor's box, shouting with their arms up */
export function shouting(z: number, y: number, n: number, seed: number, pose: 'raise' | 'stand' | 'sway' = 'raise'): CastSpec {
  return army('crowd-front', [0, y, z], n, { kind: 'stand', shape: 'line', gap: [0.78, 0], pose, jitter: 0.18, seed, variants: people(8, seed) });
}
