import { fig } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Vec2, Vec3 } from '../../../stage/script';

/**
 * what Sulla's scenes share: the boards the lists were posted on (the device: they hang in the
 * first picture, you read one in first person, and the tomb's red letters answer them at the
 * end), his soldiers, and the places on the globe.
 */

/** a whitewashed board with names on it, nailed up; its foot at `at` */
export function board(at: Vec3, seed: number, more: Partial<CastSpec> = {}, names = 15): CastSpec {
  return fig({ kit: 'sulla-board', seed, ...(names !== 15 ? { v: { names } } : {}) }, at, { flat: true, ...more });
}

/** Sulla's legions: shields in black, so the print's one red stays with the lists */
export const SULLAN: ArtRef = { kit: 'legionary', v: { era: 'republic', shield: 'black-glaze' } };
export const SULLAN_SIGNUM: ArtRef = { kit: 'legionary', v: { era: 'republic', shield: 'black-glaze', carry: 'signum' } };
/** the armies against him: pale shields */
export const MARIAN: ArtRef = { kit: 'legionary', v: { era: 'republic', shield: 'ochre' } };

export function sullans(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ ...SULLAN, seed: from + i + 1 }));
}

export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/** Sulla himself, grey-eyed and fair, as Plutarch has him; bareheaded in the city */
export const SULLA_TOGA: ArtRef = { kit: 'senator', seed: 17 };
export const SULLA_SEATED: ArtRef = { kit: 'senator', v: { seat: 'curule' }, seed: 17 };
export const SULLA_ARMED: ArtRef = { kit: 'general', v: { helmet: false }, seed: 17 };

/** the gilded horseman voted to him in front of the Rostra (Appian 1.97): a rider on a plinth */
export function felix(at: Vec3, scale = 1, face: 1 | -1 = -1): CastSpec[] {
  return [
    fig('sulla-plinth', at, { h: 2.2 * scale }),
    fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'none' }, seed: 17 }, [at[0], at[1] + 2.05 * scale, at[2] - 0.05], { h: 3.6 * scale, pose: 'stand', face }),
  ];
}

/** a lictor: a man with the fasces on his shoulder (two drawings that stand together) */
export function lictor(at: Vec3, seed: number, face: 1 | -1 = 1): CastSpec[] {
  return [fig({ kit: 'citizen', seed }, at, { face }), fig('fasces', [at[0] + 0.16 * face, at[1] + 0.72, at[2] + 0.02], { h: 0.95, face })];
}

// places on the globe, longitude and latitude
export const ROME: Vec2 = [12.48, 41.9];
export const NOLA: Vec2 = [14.53, 40.93];
export const CORFINIUM: Vec2 = [13.84, 42.12];
export const CAPUA: Vec2 = [14.25, 41.08];
export const BRUNDISIUM: Vec2 = [17.94, 40.64];
export const DYRRACHIUM: Vec2 = [19.45, 41.32];
export const ATHENS: Vec2 = [23.73, 37.97];
export const CHAERONEA: Vec2 = [22.84, 38.5];
export const PERGAMON: Vec2 = [27.18, 39.13];
export const AMASEIA: Vec2 = [35.83, 40.65];
export const DARDANUS: Vec2 = [26.4, 40.08];
export const PATRAE: Vec2 = [21.73, 38.25];
export const COLLINE: Vec2 = [12.5, 41.92];
export const PRAENESTE: Vec2 = [12.89, 41.84];
export const PUTEOLI: Vec2 = [14.12, 40.82];
