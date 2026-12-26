import { army, fig, fx, globe, k, quote, say, stage, still } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AT } from './column';

/**
 * the east: Armenia, Ctesiphon, the Gulf and the ship for India; then the turn, as the conquest
 * catches fire behind him; Hatra; the stroke at Selinus; Hadrian giving the east back; and the
 * urn in the foot of the Column.
 */

const ANTIOCH: readonly [number, number] = [36.16, 36.2];
const SATALA: readonly [number, number] = [39.66, 40.02];
const ARTAXATA: readonly [number, number] = [44.56, 39.96];
const NISIBIS: readonly [number, number] = [41.23, 37.07];
const DURA: readonly [number, number] = [40.73, 34.75];
const CTESIPHON: readonly [number, number] = [44.58, 33.09];
const CHARAX: readonly [number, number] = [47.8, 30.5];
const SELEUCIA: readonly [number, number] = [44.52, 33.1];
const HATRA: readonly [number, number] = [42.72, 35.59];
const SELINUS: readonly [number, number] = [32.29, 36.27];

export const EAST: readonly Scene[] = [
  // 113 to 116: Armenia, Mesopotamia, Ctesiphon and down to the sea
  globe('east', 16.5, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 11,
    chapter: 'To the Gulf',
    into: { kind: 'dip' },
    year: [k(0, 114), k(7, 115), k(11, 116)],
    roman: [k(0, 'dacian-wars-101ce'), k(9, 'trajan-parthia-114ce')],
    shots: [k(0, { at: [38, 38.5], d: 0.42 }), k(8, { at: [41, 36.5], d: 0.36 }, 'inOut'), k(16.5, { at: [44, 33.5], d: 0.34 }, 'inOut')],
    routes: [
      { id: 'armenia-114', path: [ANTIOCH, [37.9, 38.2], SATALA, [42.0, 39.9], ARTAXATA], from: 1, to: 6.5, ink: 'rome' },
      { id: 'tigris-116', path: [ARTAXATA, NISIBIS, [42.4, 35.6], [43.6, 34.3], CTESIPHON, [46.4, 31.6], CHARAX], from: 7.5, to: 15.5, ink: 'rome' },
      { id: 'euphrates-fleet', path: [[38.0, 36.6], DURA, [43.4, 33.4], CTESIPHON], from: 8.5, to: 13, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 0.6 },
      { id: 'artaxata', at: ARTAXATA, text: 'Armenia', glyph: 'dot', from: 5 },
      { id: 'ctesiphon', at: CTESIPHON, text: 'Ctesiphon', glyph: 'crown', from: 12.5 },
      { id: 'charax', at: CHARAX, text: 'The Gulf', glyph: 'ship', from: 15 },
    ],
    lit: [
      { target: { region: 'armenia' }, from: 6, ink: 'rome', pulse: true },
      { target: { region: 'mesopotamia' }, from: 10, ink: 'rome', pulse: true },
      { target: { region: 'assyria' }, from: 12.5, ink: 'rome', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 10, ink: 'rome', pulse: true },
      { target: { region: 'middle-euphrates' }, from: 10, ink: 'rome', pulse: true },
      { target: { region: 'corduene' }, from: 12.5, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, "In 113 Parthia puts its man on Armenia's throne. Trajan, now sixty, rejects every offer and marches."),
      say(8, 7, 'Rome makes Armenia and Mesopotamia provinces. Ctesiphon falls in 116. Trajan sails down to the Gulf.'),
    ],
    sources: ['Cassius Dio 68.17-28', 'Eutropius 8.3'],
  }),

  // first person at Charax: the ship for India
  stage('gulf', 15, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'dusk', sun: { az: 8, el: 7 }, clouds: 0.2 },
      ground: { kind: 'water' },
      fog: { density: 0.35 },
      far: [{ kind: 'sea', z: -500, seed: 4 }],
      weather: { kind: 'mist', amount: 0.3 },
      light: { from: 'right' },
    },
    camera: { ...still([0, 1.7, 12], [1, 5.4, -60], 44), rig: { kind: 'stand', amount: 0.5 }, keep: [40, 12] },
    cast: [
      fig('merchant', [k(0, [-2, 0, -34]), k(15, [12, 0, -90], 'linear')], { h: 15, pose: 'sway', motion: { kind: 'float', speed: 0.18, amount: 0.25 } }),
      fig('liburnian', [-60, 0, -240], { face: -1, h: 9, motion: { kind: 'float', speed: 0.12, amount: 0.2 } }),
      fig('birds', [k(0, [-16, 18, -50]), k(15, [18, 20, -70], 'linear')], { pose: 'fly' }),
      fig('tree-palm', [-6.8, 0, -1], { pose: 'sway', h: 11 }),
      fig('tree-palm', [-12, 0, -14], { pose: 'sway', h: 13, face: -1 }),
      fig('tree-palm', [7.6, 0, -1.5], { pose: 'sway', h: 12, face: -1 }),
      fig('reeds', [-3.4, 0, 6.5], { pose: 'sway', h: 2.2 }),
      fig('reeds', [4.4, 0, 5.6], { pose: 'sway', h: 1.9, face: -1 }),
    ],
    fx: [fx('ripples', [-2, 0, -34], { size: 8, every: 1.8 }, { to: 4 })],
    captions: [
      say(0.8, 6, 'A merchant ship sets out for India. Trajan watches from the shore of the Gulf.'),
      say(7.2, 7, "If he were young, he says, he'd sail to India too. Dio tells us he's thinking of Alexander."),
    ].map((c) => ({ ...c, dur: Math.min(7, c.dur + 0.4) })),
    still: 8,
    sources: ['Cassius Dio 68.29.1'],
  }),

  // the turn: the conquest catches fire behind him
  globe('revolt', 15.5, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 11,
    chapter: 'Behind him',
    into: { kind: 'dip' },
    year: [k(0, 116), k(9, 117)],
    roman: 'trajan-parthia-114ce',
    shots: [k(0, { at: [43, 34], d: 0.3 }), k(7, { at: [42, 34.5], d: 0.32 }, 'inOut'), k(15.5, { at: [31, 33], d: 0.75 }, 'inOut')],
    marks: [
      { id: 'seleucia', at: SELEUCIA, text: 'Seleucia', glyph: 'siege', from: 1.2 },
      { id: 'hatra', at: HATRA, text: 'Hatra', glyph: 'siege', from: 3 },
      { id: 'cyrene', at: [21.86, 32.82], text: 'Cyrene', glyph: 'battle', from: 9 },
      { id: 'alexandria', at: [29.92, 31.2], text: 'Alexandria', glyph: 'battle', from: 9.6 },
      { id: 'cyprus', at: [33.9, 35.18], text: 'Cyprus', glyph: 'battle', from: 10.2 },
    ],
    lit: [
      { target: { region: 'mesopotamia' }, from: 0.6, ink: 'rival', pulse: true },
      { target: { region: 'assyria' }, from: 2, ink: 'rival', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 0.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.5, 'Behind him, one city after another rebels in the new provinces. His troops retake Seleucia and burn it.'),
      say(7.5, 7, 'Jewish communities revolt in Cyrene, Egypt and Cyprus. Both sides commit massacres.'),
    ],
    sources: ['Cassius Dio 68.29-32', 'Eusebius, Church History 4.2'],
  }),

  // Hatra: the emperor in disguise, and the grey hair that gives him away
  stage('hatra', 15, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 11,
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'noon' },
      ground: { kind: 'sand' },
      fog: { density: 0.2 },
      far: [{ kind: 'dunes', z: -700, seed: 2 }],
      weather: { kind: 'dust', amount: 0.35 },
      light: { from: 'left' },
    },
    camera: { keys: [k(0, { pos: [-7, 1.6, 9], look: [-4, 5.5, -30], fov: 42 }), k(15, { pos: [4, 1.7, 8.5], look: [4, 5.5, -30], fov: 40 }, 'inOut')], keep: [22, 12] },
    cast: [
      fig({ kit: 'wall', v: { kind: 'greek' } }, [0, 0, -46], { h: 30 }),
      army('archer', [-2, 10.3, -46.8], 16, { kind: 'stand', pose: 'fight', shape: 'line', gap: [3.6, 1], face: -1, seed: 8, h: 2.4 }),
      fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'none' } }, [-14, 0, -6], { motion: { kind: 'walk', speed: 1.6, dir: [1, 0, 0] } }),
      fig('cavalry', [-16.5, 0, -7.5], { pose: 'walk', motion: { kind: 'walk', speed: 1.6, dir: [1, 0, 0] } }),
      fig('cavalry', [-19, 0, -6.2], { pose: 'walk', motion: { kind: 'walk', speed: 1.6, dir: [1, 0, 0] } }),
      fig('cavalry', [-21.4, 0, -7.4], { pose: 'walk', motion: { kind: 'walk', speed: 1.6, dir: [1, 0, 0] } }),
    ],
    fx: [fx('arrows', [0, 0, 0], { from: [0, 11.2, -46.8], to: [-1, 0.5, -7], n: 22, volleys: 2, every: 3, flight: 1.7, height: 8, spread: 5 }, { from: 7.2 })],
    captions: [
      say(0.6, 7, 'At Hatra, Dio says, Trajan leaves off his imperial purple to ride past the walls unrecognized.'),
      say(8, 6.7, 'His gray hair betrays him. The archers miss Trajan and kill the trooper riding beside him.'),
    ],
    sources: ['Cassius Dio 68.31'],
  }),

  // 117: the stroke at Selinus, and the adoption no one saw signed
  globe('selinus', 16, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 11.5,
    chapter: 'Selinus',
    into: { kind: 'dip' },
    year: 117,
    roman: 'trajan-parthia-114ce',
    shots: [k(0, { at: [35, 36], d: 0.4 }), k(9, { at: [33, 36.4], d: 0.2 }, 'inOut'), k(16, { at: [32.6, 36.3], d: 0.16 }, 'inOut')],
    routes: [{ id: 'homeward', path: [ANTIOCH, [35.2, 36.55], [34.0, 36.3], [33.2, 36.15], SELINUS], from: 1, to: 7.5, ink: 'rome' }],
    marks: [
      { id: 'antioch', at: ANTIOCH, text: 'Antioch', glyph: 'city', from: 0.6 },
      { id: 'selinus', at: SELINUS, text: 'Selinus', glyph: 'death', from: 7.5 },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'Sick, Trajan heads for Rome. A stroke kills him in August 117 at Selinus on the coast of Cilicia.'),
      say(8, 7, "Only as he lies dying do letters signed by his wife Plotina announce he's adopted Hadrian."),
    ],
    sources: ['Cassius Dio 68.33', 'Cassius Dio 69.1', 'Historia Augusta, Hadrian 4'],
  }),

  // 117: the empire at its largest, from Britain to the Gulf; then Hadrian gives the east back
  globe('given-back', 19, {
    into: { kind: 'fade' },
    year: 117,
    roman: [k(0, 'trajan-parthia-114ce'), k(8.6, 'hadrian-117ce')],
    shots: [k(0, { at: [22, 42], d: 1.5 }), k(6.5, { at: [24, 41], d: 1.45 }, 'inOut'), k(10.5, { at: [40, 36], d: 0.7 }, 'inOut'), k(19, { at: [25, 41], d: 1.35 }, 'inOut')],
    lit: [
      { target: { region: 'mesopotamia' }, from: 7, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'assyria' }, from: 7, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'mesopotamia-north' }, from: 7, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'corduene' }, from: 7, to: 9, ink: 'rome', pulse: true },
      { target: { region: 'middle-euphrates' }, from: 7, to: 9, ink: 'rome', pulse: true },
      { target: { polity: 'parthia' }, from: 9, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.6, 7, 'When Trajan dies, Rome rules more land than ever, from Britain all the way to the Persian Gulf.'),
      say(8, 5.5, 'It takes Hadrian only weeks to return Mesopotamia and Assyria to Parthia.'),
      say(13.9, 5.1, 'The map we know so well, Rome at its largest, lasts about three years.'),
    ],
    sources: ['Historia Augusta, Hadrian 5.3', 'Eutropius 8.6', 'Cassius Dio 68.33', 'R. Taagepera, "Size and duration of empires" (1979)'],
  }),

  // the coda: from Trajan on the top all the way down the band to the door of the urn's chamber
  stage('urn', 16, {
    // inside the Senate's line, the lamp lit: the middle fell in the gap before it
    still: 11.5,
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'dusk' },
      ground: { kind: 'stone' },
      fog: { density: 0.12 },
      far: [{ kind: 'city', z: -380, seed: 3, h: 46 }],
      light: { from: 'left' },
    },
    camera: {
      keys: [
        { t: 0, v: { pos: [-4, 36, 21], look: [0, 37.5, 0], fov: 40 } },
        { t: 2.5, v: { pos: [-3.6, 33, 20.5], look: [0, 33.5, 0], fov: 40 }, ease: 'in' },
        { t: 16, v: { pos: [-0.6, 2.4, 12.5], look: [0, 2.6, 0], fov: 42 }, ease: 'out' },
      ],
      keep: [9, 9],
    },
    cast: [fig('library', [-17, 0, -7], { h: 15 }), fig('library', [17, 0, -7], { h: 15, face: -1 })],
    fx: [fx('trajan-column', AT), fx('glow', [0, 1.3, 3.2], { size: 3, strength: 0.4, colour: 'fire', flicker: 0.2 }, { from: 9 })],
    captions: [
      say(0.6, 6.1, "They bring Trajan's ashes home in a golden urn and set it inside the base of his column."),
      quote(8.2, 7, '*Felicior Augusto, melior Traiano.* Luckier than Augustus, better than Trajan.', 'the Senate to each new emperor, 250 years on (Eutropius 8.5)'),
    ],
    sources: ['Eutropius 8.5', 'Cassius Dio 69.2.3'],
  }),
];
