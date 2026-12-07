import type { ArtRef, SetSpec } from '../../../stage/script';

/**
 * the story's look: carved relief, but the warm buff rock of the cliff at Naqsh-e Rustam rather
 * than Trajan's white marble or Numa's grey altar. it is told from the Persian side, the way
 * Shapur told it in stone: the king big and mounted, the Romans small and on foot before him.
 */

/** the relief pass in the cliff's own stone: honey-coloured limestone, umber in the cuts */
export const TUNE = { uMarble: 'papyrus', uWarmM: 'dune', uVein: 'hatch-mid', uDeep: 'umber' } as const;

/** a panel cut in the rock: the field is the stone, lit low from the left as the cliff is in the afternoon */
export function rock(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'afternoon' },
    ground: { kind: 'stone' },
    fog: { density: 0.1 },
    light: { from: 'left' },
    ...more,
  };
}

/** Valerian: an old soldier-senator in the cuirass, short beard, the laurel */
export const VALERIAN: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'short', age: 'old', seat: 'none' }, seed: 26 };
/** his son Gallienus, about thirty-five */
export const GALLIENUS: ArtRef = { kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', beard: 'short', age: 'grown', seat: 'none' }, seed: 31 };
/** Shapur I on his horse, in the crown of his coins and reliefs */
export const SHAPUR: ArtRef = { kit: 'valerian-shapur' };

export const LEGIONARY: ArtRef = { kit: 'legionary', v: { era: 'late' } };
export const EAGLE: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'eagle' } };
export const VEXILLUM: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'vexillum' } };
export const DRACO: ArtRef = { kit: 'legionary', v: { era: 'late', carry: 'draco' } };

/** n faces, each its own drawing */
export function people(kit: string, n: number, from = 0): ArtRef[] {
  return Array.from({ length: n }, (_, i) => ({ kit, seed: from + i + 1 }));
}

/** places, lon and lat */
export const NAQSH: readonly [number, number] = [52.87, 29.99];
export const ROME: readonly [number, number] = [12.48, 41.9];
export const ANTIOCH: readonly [number, number] = [36.16, 36.2];
export const EDESSA: readonly [number, number] = [38.79, 37.16];
export const CARRHAE: readonly [number, number] = [39.03, 36.87];
export const DURA: readonly [number, number] = [40.73, 34.75];
export const BARBALISSOS: readonly [number, number] = [38.05, 35.97];
export const CTESIPHON: readonly [number, number] = [44.58, 33.09];
export const NISIBIS: readonly [number, number] = [41.23, 37.07];
export const SAMOSATA: readonly [number, number] = [38.52, 37.53];
export const TRAPEZUS: readonly [number, number] = [39.72, 41.0];
export const NICOMEDIA: readonly [number, number] = [29.92, 40.77];
export const COLOGNE: readonly [number, number] = [6.96, 50.94];
export const PALMYRA: readonly [number, number] = [38.27, 34.55];
export const SHUSHTAR: readonly [number, number] = [48.85, 32.05];
