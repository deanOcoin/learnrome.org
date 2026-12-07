import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the farce's stagecraft: every act opens on the front curtain flying up, the last comes down on
 * it, and an officer of the guard waits in the wings of most acts until the one where he walks on.
 */

/** Rome's soldiers: shields in a warm red, as Rome is warm on the map */
export const LEGION = { kit: 'legionary', v: { shield: 'sienna' } } as const;

/** n legionaries who differ in face, build and the set of their helmets */
export function legion(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ ...LEGION, seed: from + i + 1 }));
}

/** n faces in a crowd, each its own drawing, so no two neighbours are twins */
export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: 'crowd-person', seed: from + i + 1 }));
}

/** the front curtain flying up as an act begins: hung `ahead` metres in front of the camera */
export function curtainUp(camera: Vec3, o: { ahead?: number; width?: number; height?: number; delay?: number; time?: number; folds?: number } = {}): FxSpec {
  const ahead = o.ahead ?? 5;
  return fx('stage-curtain', [camera[0], 0, camera[2] - ahead], { width: o.width ?? 18, height: o.height ?? 11, move: 'rise', delay: o.delay ?? 0.3, time: o.time ?? 2.6, folds: o.folds ?? 10, fit: true });
}

/** the front curtain coming down, from `at` seconds into the scene */
export function curtainDown(camera: Vec3, at: number, o: { ahead?: number; width?: number; height?: number; time?: number; folds?: number } = {}): FxSpec {
  const ahead = o.ahead ?? 5;
  return fx('stage-curtain', [camera[0], 0, camera[2] - ahead], { width: o.width ?? 18, height: o.height ?? 11, move: 'fall', time: o.time ?? 2.2, folds: o.folds ?? 10, fit: true }, { from: at });
}

/** the officer in the wings: a tribune of the guard at the edge of the stage, facing in */
export function wings(at: Vec3, more: Partial<CastSpec> = {}): CastSpec {
  return fig({ kit: 'general', v: { beard: 'short' }, seed: 41 }, at, { id: 'wings', face: at[0] < 0 ? 1 : -1, ...more });
}

/** the boards of the stage itself, for the acts played on a bare stage */
export function boards(more: Partial<SetSpec> = {}): SetSpec {
  return {
    // the stage's lamps hang high over the house, so shadows fall short and away from us
    sky: { preset: 'interior', sun: { az: 180, el: 64 } },
    ground: { kind: 'floor', tint: 'stage-board' },
    fog: { density: 0.1 },
    light: { from: 'left', strength: 1.1 },
    ...more,
  };
}
