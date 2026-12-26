import { army, aside, fig, fx, globe, k, keys, pushIn, quote, ride, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, SetSpec, Vec3 } from '../../../stage/script';
import { GUARD, ITALY_AFRICA, lands, MILAN, MILVIAN, ROME, SOLDIER, SPAIN, STANDARD, TRIER, WEST } from './look';

/**
 * 312: over the Alps to Rome, the sign told the two ways the sources tell it (Lactantius's dream,
 * then Eusebius's cross of light, in first person, looking up into the midday sky), and the
 * Milvian Bridge.
 */

const VERONA: readonly [number, number] = [10.99, 45.44];

// the march at midday: the sun high ahead, a little left, where the view will lift to find it
const NOON: SetSpec = {
  sky: { preset: 'noon', sun: { az: -7, el: 30, size: 1.2 }, clouds: 0.18 },
  ground: { kind: 'dry' },
  fog: { density: 0.2 },
  weather: { kind: 'dust', amount: 0.2 },
  far: [
    { kind: 'hills', z: -720, h: 80, seed: 6 },
    { kind: 'mountains', z: -3000, h: 650, seed: 2 },
  ],
  light: { from: 'left' },
};

const REINS: readonly ArtRef[] = [{ kit: 'hold-reins', pose: 'walk' }];

// where the sign stands in the sky: about 500 m off, over the midday sun (az -7, el 30), the words
// above it as a title is set over a cross, so all three fit the lifted view on any screen
const EYE: Vec3 = [0.4, 2.5, -4];
function sky(az: number, el: number, d = 500): Vec3 {
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  return [EYE[0] + d * Math.cos(e) * Math.sin(a), EYE[1] + d * Math.sin(e), EYE[2] - d * Math.cos(e) * Math.cos(a)];
}
const CROSS_AT = sky(-7, 41);
const WORDS_AT = sky(-7, 51.5);

// the river runs away from the camera; the bridge of boats crosses it, the stone bridge beyond
const BRIDGE_Z = -30;
const MAXENTIUS: ArtRef = { kit: 'rider-emperor', v: { beard: 'short', crown: 'laurel' } };
const FLEEING: ArtRef = { kit: 'legionary', v: { era: 'late', shield: 'ochre' } };

export const SIGN: readonly Scene[] = [
  globe('italy', 14.6, {
    chapter: 'In this sign',
    // the march drawn to the Milvian Bridge, Italy still Maxentius's
    still: 13,
    year: 312,
    roman: keys([0, 'abdication-305ce'], [13.4, 'milvian-312ce']),
    shots: [k(0, { at: [7.5, 47.2], d: 0.52 }), k(6, { at: [9.5, 45], d: 0.4 }, 'inOut'), k(14.6, { at: [12, 42.8], d: 0.27 }, 'inOut')],
    routes: [
      { id: 'alps', path: [TRIER, [5.72, 45.19], [6.75, 44.9], [7.05, 45.14], [7.68, 45.07], MILAN, [10.22, 45.54], VERONA], from: 0.8, to: 7.2, ink: 'rome' },
      { id: 'flaminia', path: [VERONA, [11.34, 44.49], [12.57, 44.06], [13.02, 43.84], [12.7, 42.95], [12.52, 42.52], MILVIAN], from: 8.2, to: 12.8, ink: 'rome' },
    ],
    marks: [
      { id: 'susa', at: [7.05, 45.14], text: 'Susa', glyph: 'siege', from: 2.8 },
      { id: 'turin', at: [7.68, 45.07], text: 'Turin', glyph: 'battle', from: 3.6 },
      { id: 'verona', at: VERONA, text: 'Verona', glyph: 'siege', from: 6.6 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 8 },
      { id: 'milvian', at: MILVIAN, text: 'Milvian Bridge', glyph: 'battle', from: 12.6 },
    ],
    lit: [...lands([...WEST, ...SPAIN], 'rome', 0), ...lands(ITALY_AFRICA, 'rival', 0, 13.4), ...lands(ITALY_AFRICA, 'rome', 13.4, undefined, true)],
    names: 'story',
    captions: [
      say(0.6, 6.6, 'In 312 Constantine leads handpicked troops over the Alps. He takes Susa, Turin and Verona from Maxentius.'),
      say(7.8, 6.4, "For six years Maxentius has held Italy and Africa. Two armies have already failed at Rome's walls."),
    ],
    sources: ['Latin Panegyrics 12(9).5-15', 'Lactantius, On the Deaths of the Persecutors 43-44', 'Zosimus, New History 2.14-15'],
  }),

  stage('dream', 15, {
    into: { kind: 'dip', dur: 1.2 },
    still: 10.5,
    set: {
      sky: { preset: 'night', moon: { az: 48, el: 10, phase: 0.4 }, stars: 0.85, clouds: 0.2 },
      ground: { kind: 'grass' },
      fog: { density: 0.34 },
      far: [
        { kind: 'camp', z: -420, h: 9, seed: 6 },
        { kind: 'hills', z: -1300, h: 110, seed: 3 },
      ],
      light: { from: 'right', strength: 0.8 },
    },
    // in toward the tent where he sleeps, the sign over it: Piero della Francesca's picture of it
    camera: { ...pushIn({ pos: [0.8, 1.5, 7], look: [0, 4.4, -14], t1: 15, by: 0.22, fov: 40 }), keep: [11, 9] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [0, 0, -14], { pose: 'flap' }),
      fig('tent', [-14, 0, -30], { crowd: { n: 6, shape: 'line', gap: [7.5, 0], seed: 11 } }),
      fig('tent', [12, 0, -36], { face: -1, crowd: { n: 5, shape: 'line', gap: [7.5, 0], seed: 12 } }),
      // the guard outside: one asleep by the fire, one awake on his spear
      fig({ ...GUARD, seed: 3 }, [-3.4, 0, -10.6], { pose: 'sit', face: 1 }),
      fig({ ...GUARD, seed: 5 }, [3.3, 0, -11.2], { pose: 'stand', face: -1 }),
      fig('campfire', [-5.4, 0, -8.6], { pose: 'burn' }),
    ],
    fx: [
      fx('glow', [-5.4, 0.8, -8.6], { size: 6, strength: 0.7, flicker: 0.4 }),
      // a lamp still burning inside, at the door of the tent where he sleeps
      fx('glow', [0.3, 0.9, -13.4], { size: 2.6, colour: 'fire', strength: 0.5, flicker: 0.25 }),
      // the sign as Lactantius describes it on the shields: the chi-rho, Christ's first two letters
      fx('sign', [0, 8.6, -18], { size: 4.2, strength: 0.8, colour: 'flame', glow: 0.7 }, { from: 3 }),
      fx('glow', [0, 3, -14], { size: 9, strength: 0.35, colour: 'flame' }, { from: 4 }),
    ],
    captions: [
      say(0.8, 6.4, "Two stories tell of a sign before Constantine's victory. A few years later, Lactantius describes a dream."),
      say(7.8, 7, "On the eve of battle he's told to mark the shields with God's sign. By morning his soldiers have done it."),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 44.5-6', 'Piero della Francesca, The Dream of Constantine (Arezzo, about 1460), for the picture'],
  }),

  stage('march', 11, {
    into: { kind: 'dip', dur: 1 },
    set: NOON,
    // first person in the saddle, riding up to the column crossing the plain ahead. the column
    // passes right across the way, so an upright phone, where the horse's head fills the middle,
    // has soldiers either side of it
    camera: { ...ride({ path: [[0.4, 0, 12], [0.4, 0, -4]], t1: 11, rig: 'ride', amount: 0.75, fov: 50, ahead: 30, hold: REINS }), keep: [12, 6] },
    cast: [
      army(SOLDIER, [-8, 0, -26], 60, { kind: 'march', rows: 3, gap: [1.3, 1.5], speed: 1.6, variants: [SOLDIER, SOLDIER, STANDARD], seed: 71 }),
      army(GUARD, [-32, 0, -34], 30, { kind: 'march', rows: 2, gap: [1.3, 1.5], speed: 1.6, seed: 72 }),
      army('cavalry', [-2, 0, -48], 16, { kind: 'walk', rows: 2, gap: [3.2, 3], speed: 1.8, seed: 73 }),
      fig('tree-olive', [-16, 0, -14], { h: 6 }),
      fig('tree-cypress', [11, 0, -18], { h: 11 }),
      fig('tree-cypress', [14, 0, -22], { h: 12, face: -1 }),
      fig('tree-olive', [24, 0, -40], { h: 7, face: -1 }),
    ],
    fx: [fx('dust-cloud', [4, 0, -28], { width: 70, size: 2.2, amount: 0.45, drift: 1.4 })],
    captions: [
      say(0.8, 6.2, 'Years later Eusebius hears a different story. The emperor himself swears to it.'),
      title(7.4, 3.4, 'On the march, at midday'),
    ],
    sources: ['Eusebius, Life of Constantine 1.28'],
  }),

  stage('sign', 18.4, {
    into: { kind: 'flash', dur: 0.6, colour: 'flame' },
    still: 15,
    set: NOON,
    // first person: the horse halts and he looks up, past the dust, into the sun
    camera: {
      keys: [
        k(0, { pos: EYE, look: [0.6, 2.2, -34], fov: 50 }),
        k(1.6, { pos: EYE, look: [0.6, 2.4, -34], fov: 50 }, 'inOut'),
        k(7.8, { pos: EYE, look: [-3.6, 29.8, -34], fov: 50 }, 'inOut'),
        k(18.4, { pos: EYE, look: [-3.8, 30.6, -34], fov: 47 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.6 },
      keep: [10, 12],
    },
    // the same column as the ride up, eleven seconds on along its road
    cast: [
      army(SOLDIER, [-22.4, 0, -26], 60, { kind: 'march', rows: 3, gap: [1.3, 1.5], speed: 1.6, variants: [SOLDIER, SOLDIER, STANDARD], seed: 71 }),
      army(GUARD, [-44.4, 0, -34], 30, { kind: 'march', rows: 2, gap: [1.3, 1.5], speed: 1.6, seed: 72 }),
      army('cavalry', [-10.2, 0, -48], 16, { kind: 'walk', rows: 2, gap: [3.2, 3], speed: 1.8, seed: 73 }),
      fig('tree-cypress', [11, 0, -18], { h: 11 }),
    ],
    fx: [
      fx('glow', sky(-7, 30, 520), { size: 30, strength: 0.35, colour: 'flame' }),
      fx('sign', CROSS_AT, { art: 'constantine-i-cross', size: 96, strength: 0.66, colour: 'flame', glow: 0.22 }, { from: 5.2 }),
      fx('sign', WORDS_AT, { art: 'constantine-i-words', size: 62, strength: 0.3, colour: 'flame', glow: 0 }, { from: 9.4 }),
    ],
    captions: [
      say(0.8, 6.4, 'Constantine says he and his whole army saw a cross of light above the sun.'),
      quote(8, 4.8, 'In this sign, conquer.', "the words seen with the sign, in the Latin form *in hoc signo vinces*; Eusebius has 'by this, conquer' (Life of Constantine 1.28)"),
      aside(13.4, 4.8, 'In his earlier history Eusebius says nothing about that cross.'),
    ],
    sources: ['Eusebius, Life of Constantine 1.28-31', 'Eusebius, Ecclesiastical History 9.9', 'Latin Panegyrics 6(7).21, for the vision of Apollo in 310'],
  }),

  stage('bridge', 19, {
    into: { kind: 'dip', dur: 1 },
    still: 11.6,
    set: {
      // late in the day, the low sun upstream, so the river shines between its dark banks
      sky: { preset: 'dusk', sun: { az: -12, el: 5 }, clouds: 0.4 },
      ground: { kind: 'grass', river: { at: 0, width: 24, wobble: 0.12 } },
      fog: { density: 0.34 },
      weather: { kind: 'dust', amount: 0.2 },
      far: [
        { kind: 'city', z: -1400, h: 55, v: { city: 'rome' }, seed: 5 },
        { kind: 'hills', z: -2600, h: 170, seed: 9 },
      ],
      light: { from: 'left' },
    },
    // rise with the approach so the rider and the ripples stay in view as the bridge sinks
    camera: {
      keys: [
        k(0, { pos: [2.4, 1.7, 3], look: [-2.4, 2.4, BRIDGE_Z], fov: 38 }),
        k(9.4, { pos: [1.4, 3.8, -2], look: [-1.6, 1.6, BRIDGE_Z], fov: 35 }, 'inOut'),
        k(13.2, { pos: [1, 4.1, -4], look: [-1.4, 0.45, BRIDGE_Z + 1], fov: 34 }, 'inOut'),
        k(19, { pos: [0.6, 3.7, -5], look: [-0.4, 0.5, BRIDGE_Z + 2], fov: 34 }, 'inOut'),
      ],
      keep: [18, 6],
    },
    cast: [
      // the stone bridge upstream, which Maxentius had cut
      fig({ kit: 'bridge', v: { kind: 'stone' } }, [0, 0, -260], { h: 15 }),
      // the bridge of boats: it holds, then its middle sinks and tips
      fig({ kit: 'bridge', v: { kind: 'pontoon' } }, keys<Vec3>([0, [0, 0, BRIDGE_Z]], [9.4, [0, 0, BRIDGE_Z]], [11.4, [0, -1.5, BRIDGE_Z], 'in']), { h: 5, turn: keys([0, 0], [9.4, 0], [11.4, -6, 'in']) }),
      // Maxentius's men running for it across the bridge, and more crowding the bank behind; the
      // river runs front to back, so nobody on that bank may come past x = -12
      army(FLEEING, [-30, 0.9, BRIDGE_Z + 0.2], 8, { kind: 'run', shape: 'line', gap: [2.8, 0], speed: 3.2, dir: [1, 0, 0], seed: 81, show: keys([0, 1], [9.7, 1], [10.3, 0]), to: 10.3 }),
      army(FLEEING, [-21, 0, BRIDGE_Z - 6], 28, { kind: 'stand', pose: 'fight', rows: 4, gap: [1.6, 1.6], face: 1, seed: 82, jitter: 0.5 }),
      // the emperor himself, riding onto the bridge as it goes
      fig(MAXENTIUS, keys<Vec3>([0, [-40, 0.9, BRIDGE_Z + 0.6]], [9.6, [-2.4, 0.9, BRIDGE_Z + 0.6], 'linear'], [12.6, [-1.4, -2.8, BRIDGE_Z + 0.6], 'in']), {
        pose: keys([0, 'gallop'], [9.6, 'rear']),
        motion: { kind: 'gallop', speed: 3.9 },
        turn: keys([0, 0], [9.8, 0], [12.4, 16, 'in']),
        show: keys([0, 1], [11.8, 1], [12.8, 0]),
      }),
      // Constantine's horse coming on behind them (the standard that went with them never came into
      // frame, and with no one to carry it would only have slid over the ground, so it is left out)
      army('cavalry', [-101, 0, -90], 16, { kind: 'gallop', rows: 2, gap: [3, 3], speed: 4.5, dir: [1, 0, 0], seed: 83, from: 5 }),
      fig('reeds', [-12.8, 0, -9], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      fig('reeds', [-14.2, 0, -16], { face: -1, motion: { kind: 'sway', speed: 0.26, amount: 3 } }),
      fig('reeds', [13, 0, -11], { face: -1, motion: { kind: 'sway', speed: 0.28, amount: 3 } }),
      fig('tree-pine', [22, 0, -46], { h: 15 }),
      fig('tree-cypress', [-24, 0, -58], { h: 14 }),
      fig('tree-cypress', [30, 0, -80], { h: 13, face: -1 }),
    ],
    fx: [
      fx('dust-cloud', [-62, 0, -88], { width: 60, size: 5, amount: 0.5, drift: 3 }, { from: 5 }),
      fx('splash', [-5, 0, BRIDGE_Z + 1], { size: 2, drops: 50 }, { from: 9.9 }),
      fx('splash', [4, 0, BRIDGE_Z + 1], { size: 2.2, drops: 50 }, { from: 10.4 }),
      fx('splash', [-1.4, 0, BRIDGE_Z + 1.4], { size: 2.4, drops: 70 }, { from: 11.7 }),
      fx('ripples', [-5, 0, BRIDGE_Z + 1], { size: 5, every: 1.5 }, { from: 10 }),
      fx('ripples', [-1, 0, BRIDGE_Z + 2], { size: 9, every: 1.1 }, { from: 10.4 }),
      fx('ripples', [0, 0, -12], { size: 6, every: 2.4 }),
    ],
    captions: [
      title(0.6, 3.4, 'The Milvian Bridge, 28 October 312'),
      say(1.2, 7, 'North of Rome, Maxentius comes out to fight. Behind him runs the Tiber. A bridge of boats spans it.'),
      say(8.4, 5.4, 'His line breaks. The bridge sinks under his men. Maxentius drowns in his armor.'),
      aside(14, 5, "The Sibylline books had told him the Romans' enemy would die that day."),
    ],
    sources: ['Lactantius, On the Deaths of the Persecutors 44.7-9', 'Eusebius, Life of Constantine 1.38', 'Zosimus, New History 2.15-16', 'Latin Panegyrics 12(9).16-18'],
  }),
];
