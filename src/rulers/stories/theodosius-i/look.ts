import { army, fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * what the chapters share. the story is cut in stone the way the base of his obelisk in the
 * Hippodrome is carved (390): figures face on, in rows, the emperor in the middle of his box and a
 * head taller than anyone, the people in a band below. that relief opens the story and closes it,
 * and the court scenes between are composed the same way. Theodosius beardless in the pearl
 * diadem, as his coins show him.
 */

/** the emperor face on, as the base carves him: the cloak pinned at the shoulder, the diadem */
export const THEO_FRONT: ArtRef = { kit: 'emperor-front', v: { dress: 'chlamys', crown: 'diadem', nimbus: false, holding: 'none', beard: 'none' }, seed: 379 };
/** in profile, in the long robe and cloak of the late court */
export const THEO: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'grown', seat: 'none' }, seed: 379 };
/** the penitent, kneeling: a plain robe, no diadem, cloak or sceptre (the kit's robed emperor always holds one) */
export const THEO_BARE: ArtRef = { kit: 'theodosius-i-penitent', seed: 379 };
/** his younger son, ten when his father dies */
export const HONORIUS: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'young', seat: 'none' }, seed: 384 };
/** Ambrose, bishop of Milan */
export const AMBROSE: ArtRef = { kit: 'bishop', seed: 7 };
export const AMBROSE_FRONT: ArtRef = { kit: 'bishop-front', v: { cross: true, nimbus: false, beard: 'short' }, seed: 7 };

/** a carved scene's set: the stone look draws its own field, so only the light matters much */
export function tablet(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'morning', clouds: 0 }, ground: { kind: 'stone' }, fog: { density: 0.1 }, light: { from: 'left' }, ...more };
}

/**
 * a line of Latin cut over the picture, as the base's own verse is cut (the res-gestae effect);
 * lines parted by '|', V for U as the stone has it
 */
export function carve(text: string, o: { from?: number; time?: number; x?: number; y?: number; size?: number; width?: number } = {}): FxSpec {
  const { from, ...p } = o;
  return fx('res-gestae', [0, 0, 0], { text, y: 0.15, size: 0.042, time: 5, ...p }, from !== undefined ? { from } : {});
}

/* ------------------------------------------------------------------ the relief on the base */

/** where the relief stands, and where the court stands in it: on the ledge of the box */
export const RELIEF_Z = -8;
export const LEDGE = 2.6;
/** the obelisk's foot, on its bronze blocks over the cornice that tops the base */
export const CORNICE_Y = 9.2;
/** the court stands on a step behind the rail, so the rail hides them only to the knee */
export const STEP = 0.55;
export const OBELISK_FOOT: Vec3 = [0, CORNICE_Y + 1.8, RELIEF_Z - 0.62];

const courtier = (seed: number, more: Record<string, string | boolean> = {}): ArtRef => ({ kit: 'courtier-front', v: { tablion: true, ...more }, seed });
const guard = (seed: number): ArtRef => ({ kit: 'guard-front', v: { chi: true }, seed });
// his colleague Valentinian II and his son Arcadius stand with him; on the base they are smaller
const colleague = (seed: number): ArtRef => ({ kit: 'emperor-front', v: { dress: 'chlamys', crown: 'diadem', nimbus: false, holding: 'orb', beard: 'none' }, seed });

/** kneeling with their gifts held out, unarmed, on the face of the base where barbarians bring him tribute */
function tribute(z: number): CastSpec[] {
  const kneel = (who: string, gift: string, x: number, face: 1 | -1, seed: number): CastSpec =>
    fig({ kit: 'theodosius-i-envoy', v: { who, gift }, seed }, [x, 0, z], { pose: 'kneel', face, h: 2.4, flat: true });
  return [
    kneel('persian', 'bowl', -4.3, 1, 41),
    kneel('persian', 'wreath', -3.0, 1, 42),
    kneel('goth', 'vase', -1.7, 1, 43),
    fig({ kit: 'chest', v: { open: true } }, [-0.75, 0, z + 0.05], { h: 0.62, flat: true }),
    fig('coin-pile', [0.75, 0, z + 0.05], { h: 0.34, flat: true }),
    kneel('german', 'wreath', 1.7, -1, 44),
    kneel('german', 'bowl', 3.0, -1, 45),
    kneel('goth', 'vase', 4.3, -1, 46),
  ];
}

/**
 * a face of the base: the box with its columns and gable, the court behind its lattice rail, and
 * below either the people with their palms (where he holds out the winner's wreath) or kneeling
 * barbarians with their gifts; over it the cornice, the bronze blocks and the obelisk
 */
export function baseRelief(lower: 'crowd' | 'tribute' = 'crowd'): CastSpec[] {
  const z = RELIEF_Z;
  const at = (x: number, dz = 0, dy = 0): Vec3 => [x, LEDGE + STEP + dy, z + dz];
  return [
    // the obelisk over its base
    fig('theodosius-i-obelisk', OBELISK_FOOT, { flat: true }),
    fig('theodosius-i-cornice', [0, CORNICE_Y, z - 0.6], { flat: true }),
    fig('theodosius-i-kathisma', [0, LEDGE, z - 0.5], { flat: true }),
    // the guard behind the court, their spears and shields between the heads
    ...[-2.4, -0.95, 0.95, 2.4].map((x, i) => fig(guard(21 + i), at(x, -0.5, 0.3), { h: 2.5, flat: true, ...(x > 0 ? { face: -1 as const } : {}) })),
    // the court in the box: guards at the ends, officials, the two colleagues, and in the middle
    // the emperor, a head taller, the wreath held up in his right hand
    fig(guard(31), at(-3.95, -0.3), { h: 2.55, flat: true }),
    fig(guard(32), at(3.95, -0.3), { h: 2.55, flat: true, face: -1 }),
    fig(courtier(33), at(-2.85, -0.28), { h: 2.6, flat: true }),
    fig(courtier(34, { holding: 'codex' }), at(2.85, -0.28), { h: 2.6, flat: true, face: -1 }),
    fig(colleague(35), at(-1.65, -0.25), { h: 2.75, flat: true }),
    fig(colleague(36), at(1.65, -0.25), { h: 2.75, flat: true, face: -1 }),
    // the wreath held up on the face of the races; on the face of the tribute he simply stands
    fig(THEO_FRONT, at(0, -0.2), { h: 3.1, pose: lower === 'tribute' ? 'stand' : 'raise', flat: true }),
    ...(lower === 'tribute' ? [] : [fig('laurel', at(-0.39, -0.15, 2.02), { h: 0.46, flat: true })]),
    // the rail across the front of the box, on its podium
    fig('theodosius-i-rail', [0, LEDGE - 1.21, z + 0.15], { h: 3.4, flat: true }),
    // below: the people in the stands with their palms, or the barbarians with their gifts
    ...(lower === 'tribute'
      ? tribute(z + 0.7)
      : [
          army({ kit: 'crowd-front', v: { holding: 'palm' } }, [0, 0, z + 0.7], 9, {
            kind: 'stand',
            shape: 'line',
            gap: [1.12, 0],
            pose: 'hold',
            jitter: 0,
            seed: 39,
            variants: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ kit: 'crowd-front', v: { holding: i % 3 === 0 ? 'none' : 'palm' }, seed: 40 + i })),
          }),
        ]),
  ];
}
