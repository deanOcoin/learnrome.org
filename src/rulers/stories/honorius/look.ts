import type { ArtRef, SetSpec, Vec2 } from '../../../stage/script';

/**
 * the story's look: a woodcut printed in black and a marsh green, Ravenna's colour, with one red.
 * the red goes to fire (the torches and roofs of 410, a lamp by the bier), to the comb of the bird
 * he called Roma, and to the touches of purple the kit gives an emperor, so the two Romas print in
 * the same colour. the soldiers' shields are dark for that reason: a red shield would print red.
 */

/** Honorius grown, in the late robe and the jewelled diadem, beardless as his coins show him */
export const HONORIUS: ArtRef = { kit: 'emperor', v: { dress: 'robe', crown: 'diadem', beard: 'none', age: 'young' }, seed: 4 };
/** Stilicho as the Monza diptych shows him: bareheaded, short beard, a soldier's cloak */
export const STILICHO: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 6 };
export const GUARD: ArtRef = { kit: 'guard-late', v: { shield: 'black-glaze' } };
export const GUARD2: ArtRef = { kit: 'guard-late', v: { shield: 'egyptian-blue' } };
/** the Goths: many had served in Rome's own army, so some go in Roman kit */
export const GOTHS: readonly ArtRef[] = [
  { kit: 'german', seed: 3 },
  { kit: 'guard-late', v: { shield: 'ochre' }, seed: 5 },
  { kit: 'german', seed: 8 },
  { kit: 'hun', seed: 2 },
  { kit: 'german', seed: 11 },
];
export const ROMA: ArtRef = { kit: 'honorius-roma' };
export const HEN: ArtRef = { kit: 'chicken' };
/** the eunuch who kept the poultry, in a plain tunic */
export const KEEPER: ArtRef = { kit: 'citizen', seed: 9 };

/** daylight in the palace: a print needs its paper, and a dim room hatches to grey */
export function yard(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'morning', sun: { az: -38, el: 22 }, clouds: 0.35 },
    ground: { kind: 'stone' },
    fog: { density: 0.3 },
    light: { from: 'left', strength: 1 },
    ...more,
  };
}

/** Ravenna's marshes: open water, reeds, the town low on the far side in mist */
export function marsh(more: Partial<SetSpec> = {}): SetSpec {
  return {
    sky: { preset: 'morning', sun: { az: 40, el: 14 }, clouds: 0.5 },
    // the lagoon a shade darker than the sky, so the cutter gives it its lines
    ground: { kind: 'water', tint: 'river' },
    fog: { density: 0.45 },
    weather: { kind: 'mist', amount: 0.45 },
    light: { from: 'right', strength: 0.9 },
    ...more,
  };
}

/* ------------------------------------------------------------------ places, longitude and latitude */

export const MILAN: Vec2 = [9.19, 45.46];
export const RAVENNA: Vec2 = [12.2, 44.42];
export const ROME: Vec2 = [12.48, 41.9];
export const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
export const POLLENTIA: Vec2 = [7.93, 44.68];
export const VERONA: Vec2 = [10.99, 45.44];
export const AQUILEIA: Vec2 = [13.37, 45.77];
export const EMONA: Vec2 = [14.5, 46.05];
export const MAINZ: Vec2 = [8.27, 50.0];
export const ARLES: Vec2 = [4.63, 43.68];
export const PORTUS: Vec2 = [12.26, 41.78];
export const CONSENTIA: Vec2 = [16.25, 39.3];
export const NARBONNE: Vec2 = [3.0, 43.18];
export const TARRACO: Vec2 = [1.25, 41.12];
export const HIPPO: Vec2 = [7.77, 36.88];
export const LONDINIUM: Vec2 = [-0.12, 51.51];
export const TOULOUSE: Vec2 = [1.44, 43.6];
