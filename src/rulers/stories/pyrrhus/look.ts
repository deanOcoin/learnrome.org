import type { ArtRef, SetSpec } from '../../../stage/script';

/**
 * the story's look: black-figure, the war painted round a pot. every scene is a band of the frieze
 * and a slow pan along it is the pot turning; figures keep to the ground line in profile, as the
 * painters set them, and the roof tile is the one thing in added red (src/stage/kit/extra/pyrrhus.ts).
 */

/** the king on foot, in the horned helmet (Plutarch, Pyrrhus 11) */
export const PYRRHUS: ArtRef = { kit: 'pyrrhus-king', seed: 3 };
export const PYRRHUS_SHIELD: ArtRef = { kit: 'pyrrhus-king', v: { shield: true }, seed: 3 };
export const PYRRHUS_BARE: ArtRef = { kit: 'pyrrhus-king', v: { helmet: false }, seed: 3 };
export const PYRRHUS_ROBE: ArtRef = { kit: 'pyrrhus-king', v: { dress: 'robe' }, seed: 3 };
/** the king mounted, as he rode into Argos */
export const PYRRHUS_RIDER: ArtRef = { kit: 'companion', seed: 3 };

/** the old woman of Argos with her tile, and the other women of the town, in added white */
export const OLD_WOMAN: ArtRef = { kit: 'pyrrhus-woman', v: { old: true, tile: true }, seed: 2 };
export const WOMAN: ArtRef = { kit: 'pyrrhus-woman', seed: 7 };

export const CINEAS: ArtRef = { kit: 'scholar', seed: 6 };
export const FABRICIUS: ArtRef = { kit: 'senator', seed: 8 };
export const ROMAN: ArtRef = { kit: 'legionary', v: { era: 'republic' } };
export const ROMAN_STANDARD: ArtRef = { kit: 'legionary', v: { era: 'republic', carry: 'signum' } };
export const ELEPHANT: ArtRef = { kit: 'elephant-rider', v: { kind: 'epirus' } };
export const PIKEMAN: ArtRef = { kit: 'phalangite' };
export const GREEK: ArtRef = { kit: 'hoplite', v: { device: 'gorgon' } };

/** an open field in the south of Italy: dry ground, low hills going back in thinned glaze */
export function field(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'afternoon' },
    ground: { kind: 'dry' },
    fog: { density: 0.2 },
    // kept low, so the figures stand against the bare clay as a painter sets them
    far: [
      { kind: 'hills', z: -320, h: 22, seed: 4 },
      { kind: 'mountains', z: -2400, h: 190, seed: 7 },
    ],
    light: { from: 'left' },
    ...more,
  };
}

/** a room: no horizon, only the ground line the figures stand on */
export function room(more: Partial<SetSpec> = {}): SetSpec {
  return { sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.2 }, light: { from: 'left' }, ...more };
}

/** the streets of Argos at first light */
export function streets(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'dawn' },
    ground: { kind: 'stone' },
    fog: { density: 0.2 },
    far: [
      { kind: 'city', z: -420, h: 30, v: { city: 'generic' }, seed: 9 },
      { kind: 'hills', z: -1600, h: 110, seed: 3 },
    ],
    light: { from: 'right' },
    ...more,
  };
}
