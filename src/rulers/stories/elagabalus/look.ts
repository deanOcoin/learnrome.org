import { fig, fx } from '../../../stage/dsl';
import type { ArtRef, CastSpec, FxSpec, SetSpec, Vec3 } from '../../../stage/script';

/**
 * the farce's stagecraft. the house curtain is purple and gold, not Caligula's red: this is a
 * priest's show. its author sits at a desk in the wings with his lamp, unexplained, until the
 * act where we learn who he is (the Historia Augusta's writer) and stop trusting him. scenes that
 * rest on his book alone are lit rose; the rest stand in the stage's plain warm light.
 */

/** the boy, the same drawing throughout */
export const PRIEST: ArtRef = { kit: 'elagabalus-priest', seed: 3 };
/**
 * his grandmother, Julia Maesa, who made him, and his mother, Julia Soaemias, who dies with him:
 * matrons in white with purple pallas (the kit's empress wears the Christian empresses' crown,
 * with its cross)
 */
export const MAESA: ArtRef = { kit: 'woman', v: { veil: true }, seed: 1 };
export const SOAEMIAS: ArtRef = { kit: 'woman', seed: 11 };
/** his cousin, the future Severus Alexander */
export const COUSIN: ArtRef = { kit: 'emperor', v: { dress: 'toga', crown: 'none', beard: 'none', age: 'young', seat: 'none' }, seed: 44 };
/** the guard: Rome's soldiers, their shields a warm red as Rome is warm on the map */
export const GUARD: ArtRef = { kit: 'legionary', v: { shield: 'sienna' } };
/** the god */
export const STONE: ArtRef = { kit: 'elagabalus-stone', v: { base: 'plinth' } };

/** n soldiers who differ in face and build */
export function guards(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ ...GUARD, seed: from + i + 1 }));
}

/** n faces in a crowd, each its own drawing */
export function people(n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit: i % 3 === 2 ? 'citizen' : 'crowd-person', seed: from + i + 1 }));
}

/** the house curtain flying up as an act begins, hung `ahead` metres in front of the camera */
export function curtainUp(camera: Vec3, o: { ahead?: number; width?: number; height?: number; delay?: number; time?: number } = {}): FxSpec {
  const ahead = o.ahead ?? 5;
  return fx('stage-curtain', [camera[0], 0, camera[2] - ahead], { width: o.width ?? 18, height: o.height ?? 11, move: 'rise', delay: o.delay ?? 0.3, time: o.time ?? 2.6, folds: 10, fit: true, colour: 'imperial-purple' });
}

/** the house curtain coming down, from `at` seconds into the scene */
export function curtainDown(camera: Vec3, at: number, o: { ahead?: number; width?: number; height?: number; time?: number } = {}): FxSpec {
  const ahead = o.ahead ?? 5;
  return fx('stage-curtain', [camera[0], 0, camera[2] - ahead], { width: o.width ?? 18, height: o.height ?? 11, move: 'fall', time: o.time ?? 2.2, folds: 10, fit: true, colour: 'imperial-purple' }, { from: at });
}

/**
 * the storyteller in the wings: a man at his desk with his scrolls and a lamp, writing. `lit`
 * turns his lamp up when it is his story being played
 */
export function storyteller(at: Vec3, o: { face?: 1 | -1; lit?: number; lamp?: 'front' | 'behind' } = {}): { cast: CastSpec[]; fx: FxSpec[] } {
  const face = o.face ?? (at[0] < 0 ? 1 : -1);
  // the lamp on the stage side of him, or behind him where the wings are narrow
  const side = o.lamp === 'behind' ? -1 : 1;
  const lamp: Vec3 = [at[0] + face * side * 0.75, 0, at[2] - 0.25];
  return {
    cast: [
      fig({ kit: 'scholar', seed: 9 }, at, { id: 'storyteller', face, pose: 'sit', motion: { kind: 'bob', speed: 0.5, amount: 0.01 } }),
      fig({ kit: 'books', v: { kind: 'capsa' } }, [at[0] - face * side * 0.85, 0, at[2] + 0.1], { h: 0.9, face }),
      fig({ kit: 'lampstand', seed: 4 }, lamp, { pose: 'burn', h: 1.7 }),
    ],
    fx: [fx('glow', [lamp[0], 1.55, lamp[2]], { size: 2.4, colour: 'fire', strength: o.lit ?? 0.55, flicker: 0.3 })],
  };
}

/** the bare boards of the stage itself, lamps hung high over the house */
export function boards(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'interior', sun: { az: 180, el: 64 } },
    ground: { kind: 'floor', tint: 'stage-board' },
    fog: { density: 0.1 },
    light: { from: 'left', strength: 1.1 },
    ...more,
  };
}

/** the storyteller's own light: a rose gel on the lamps for the scenes only his book tells */
export function roseLight(at: Vec3, width = 7): FxSpec[] {
  return [
    fx('light-shaft', [at[0] - 2, 9, at[2]], { angle: 14, length: 11, width, shafts: 3, strength: 0.55, colour: 'rose' }),
    fx('glow', [at[0], 2.2, at[2]], { size: width * 1.3, colour: 'rose', strength: 0.4, flicker: 0.08 }),
  ];
}
