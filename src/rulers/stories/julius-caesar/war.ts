import { army, aside, dolly, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';

/**
 * the civil war, 49 to 45: Italy and Spain on the globe, Pharsalus, the night in Pompey's camp,
 * Alexandria and Cleopatra (a nod: she has her own story), then the last three wars at a run.
 */

const REPUBLIC: ArtRef = { kit: 'legionary', v: { era: 'republic' } };
const SIGNIFER: ArtRef = { kit: 'legionary', v: { era: 'republic', carry: 'signum' } };

const RUBICON: readonly [number, number] = [12.4, 44.09];
const ROME: readonly [number, number] = [12.48, 41.9];
const BRUNDISIUM: readonly [number, number] = [17.94, 40.64];
const DYRRHACHIUM: readonly [number, number] = [19.45, 41.32];
const PHARSALUS: readonly [number, number] = [22.38, 39.3];
const ALEXANDRIA: readonly [number, number] = [29.92, 31.2];

export const WAR: readonly Scene[] = [
  globe('italy', 19, {
    chapter: 'Caesar pursues Pompey',
    year: keys([0, -49], [14, -48]),
    roman: keys([0, 'rubicon-49bce'], [10.5, 'ilerda-49bce']),
    shots: [
      k(0, { at: RUBICON, d: 0.2 }),
      k(5, { at: [14, 42.2], d: 0.42 }, 'inOut'),
      k(10.5, { at: [6.5, 41.8], d: 0.78 }, 'inOut'),
      k(19, { at: [18.5, 40.6], d: 0.5 }, 'inOut'),
    ],
    routes: [
      { id: 'italy', path: [RUBICON, [12.57, 44.06], [13.84, 42.12], BRUNDISIUM], from: 1.2, to: 6, ink: 'rome' },
      { id: 'pompey', path: [BRUNDISIUM, DYRRHACHIUM], from: 5.4, to: 7.2, ink: 'rival', dashed: true },
      { id: 'spain', path: [ROME, [5.37, 43.3], [0.62, 41.62]], from: 8.6, to: 12, ink: 'rome' },
      { id: 'greece', path: [BRUNDISIUM, DYRRHACHIUM, PHARSALUS], from: 14, to: 18, ink: 'rome' },
    ],
    marks: [
      { id: 'corfinium', at: [13.84, 42.12], text: 'Corfinium', glyph: 'dot', from: 3.6 },
      { id: 'ilerda', at: [0.62, 41.62], text: 'Ilerda', glyph: 'battle', from: 11.6 },
      { id: 'dyrrhachium', at: DYRRHACHIUM, text: 'Dyrrhachium', glyph: 'battle', from: 15.4 },
      { id: 'pharsalus', at: PHARSALUS, text: 'Pharsalus', glyph: 'battle', from: 17.6 },
    ],
    names: 'story',
    captions: [
      aside(0.6, 5.6, "In Caesar's account of the war there's no river. He simply sets out for Ariminum."),
      say(6.6, 5.8, 'In sixty days Italy goes over to Caesar. Pompey sails for Greece with much of the senate.'),
      say(12.8, 6, "Caesar defeats Pompey's armies in Spain almost without a battle, then follows him by sea."),
    ],
    sources: ['Caesar, Civil War 1.8-3.80', 'Suetonius, Caesar 34-35', 'Plutarch, Caesar 33-39'],
  }),

  stage('pharsalus', 16, {
    set: {
      sky: { preset: 'morning', sun: { az: 64, el: 11 }, clouds: 0.25 },
      ground: { kind: 'dry' },
      fog: { density: 0.38 },
      weather: { kind: 'dust', amount: 0.35 },
      far: [
        { kind: 'hills', z: -900, h: 110, seed: 13 },
        { kind: 'mountains', z: -3400, h: 900, seed: 6 },
      ],
      light: { from: 'right' },
    },
    camera: dolly({ from: [-13, 1.4, 9], to: [0, 1.6, 8], look: [[-8, 2.2, -10], [5, 2.2, -10]], t1: 16, fov: [36, 34] }),
    cast: [
      // Caesar's line on the right; the hidden fourth line steps out in front of it
      army(REPUBLIC, [16, 0, -26], 90, { kind: 'stand', rows: 3, gap: [1.3, 1.7], pose: 'stand', face: -1, variants: [REPUBLIC, REPUBLIC, SIGNIFER], seed: 51 }),
      army(REPUBLIC, [8.5, 0, -6.5], 12, { kind: 'stand', shape: 'line', gap: [1.5, 0], pose: 'fight', face: -1, seed: 52, from: 5.5 }),
      // Pompey's horsemen charge round the flank, then break and run
      army('cavalry', [-33, 0, -16], 30, { kind: 'gallop', rows: 3, gap: [2.6, 2.4], speed: 4, dir: [1, 0, 0.03], seed: 53, to: 8.8 }),
      army('cavalry', [2, 0, -17], 26, { kind: 'gallop', rows: 3, gap: [2.8, 2.6], speed: 7, dir: [-1, 0, -0.05], face: -1, seed: 54, from: 8.6 }),
      fig('tree-olive', [-22, 0, -44], { h: 7 }),
      fig('tree-olive', [30, 0, -50], { h: 6, face: -1 }),
    ],
    fx: [
      fx('dust-cloud', [-26, 0, -19], { width: 40, size: 3.5, amount: 0.55, drift: 3 }, { to: 9 }),
      fx('dust-cloud', [-4, 0, -20], { width: 36, size: 4, amount: 0.6, drift: -4 }, { from: 8.4 }),
    ],
    captions: [
      title(0.6, 3.6, 'Pharsalus, 9 August 48 BCE'),
      say(1.2, 6, "Pompey outnumbers Caesar two to one. He sends 7,000 horsemen around Caesar's right."),
      say(7.8, 6.6, 'A hidden fourth line meets them, javelins braced like spears. The horsemen break, then the army.'),
    ],
    sources: ['Caesar, Civil War 3.84-94', 'Plutarch, Caesar 42-45', 'Appian, Civil Wars 2.76-79'],
  }),

  stage('camp', 14.2, {
    set: {
      sky: { preset: 'dusk', sun: { az: -64, el: 2 }, clouds: 0.5 },
      ground: { kind: 'dry' },
      fog: { density: 0.45 },
      far: [{ kind: 'hills', z: -1100, h: 120, seed: 13 }],
      light: { from: 'left' },
    },
    camera: dolly({ from: [4, 1.3, 5.5], to: [2, 1.4, 4], look: [[-2, 2.0, -12], [-3.5, 2.0, -12]], t1: 14.2, fov: 38 }),
    cast: [
      // Pompey's camp, taken: the command tents, rows of others, the couches laid for dinner
      fig({ kit: 'tent', v: { kind: 'command' } }, [-9, 0, -18]),
      fig({ kit: 'tent', v: { kind: 'command' } }, [5, 0, -23], { face: -1 }),
      fig('tent', [-6, 0, -40], { crowd: { n: 16, shape: 'block', rows: 2, gap: [7, 7], seed: 12 } }),
      fig('couch', [-3.6, 0, -9.5]),
      fig('couch', [-0.8, 0, -10.6], { face: -1 }),
      fig('amphora', [-5.4, 0, -9.2]),
      fig('amphora', [1.2, 0, -10.2], { face: -1 }),
      fig('spears', [8, 0, -13]),
      fig('vexillum', [10.5, 0, -15], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      fig({ kit: 'general', v: { helmet: false }, seed: 4 }, [3.2, 0, -7.2], { face: -1 }),
      fig({ kit: 'legionary', v: { era: 'republic' } }, [6.2, 0, -9.6], { pose: 'stand', face: -1 }),
      fig('campfire', [-12, 0, -24], { pose: 'burn' }),
      fig('campfire', [9, 0, -30], { pose: 'burn' }),
    ],
    fx: [
      fx('glow', [-12, 0.8, -24], { size: 7, strength: 0.6, flicker: 0.4 }),
      fx('glow', [9, 0.8, -30], { size: 7, strength: 0.6, flicker: 0.4 }),
    ],
    captions: [
      say(0.8, 6.4, "Caesar writes that in Pompey's camp the tables are set with silver for a victory feast."),
      quote(7.6, 6.4, 'They wanted this. After all I had done, I, Gaius Caesar, would have been condemned without my army.', 'Caesar over the dead, as Asinius Pollio heard it (Suetonius, Caesar 30)'),
    ],
    sources: ['Caesar, Civil War 3.96', 'Suetonius, Caesar 30.4', 'Plutarch, Caesar 46'],
  }),

  stage('alexandria', 22, {
    chapter: 'Caesar is held at Alexandria by the winds',
    set: {
      sky: { preset: 'dusk', sun: { az: -30, el: 3 }, clouds: 0.3 },
      ground: { kind: 'water' },
      fog: { density: 0.34 },
      far: [
        { kind: 'sea', z: -1500, seed: 4 },
        { kind: 'city', z: -900, h: 55, v: { city: 'alexandria' }, seed: 6 },
      ],
      light: { from: 'left' },
    },
    camera: dolly({ from: [-8, 1.7, 14], to: [-1, 1.9, 6], look: [[-10, 14, -300], [-2, 12, -300]], t1: 22, fov: 40 }),
    cast: [
      // the lighthouse on its island, its fire lit at dusk
      fig('pharos', [-70, 0, -430], { pose: 'burn' }),
      // the palace quay, palms along it
      fig('harbour', [52, 0, -96], { h: 9, face: -1 }),
      fig('tree-palm', [37, 0, -90], { h: 12 }),
      fig('tree-palm', [44, 0, -99], { h: 14, face: -1 }),
      fig('tree-palm', [63, 0, -102], { h: 13 }),
      fig({ kit: 'trireme', v: { sail: false } }, [-34, 0, -120], { motion: { kind: 'float', speed: 0.1, amount: 0.25 } }),
      fig('merchant', [-120, 0, -300], { motion: { kind: 'float', speed: 0.12, amount: 0.3 } }),
      // a small boat creeps in to the palace steps after dark, one man at the oars
      fig('boat', keys([0, [-9, 0, -30]], [22, [9.8, 0, -53]]), { pose: 'row', h: 2.4, motion: { kind: 'row', speed: 0.5 } }),
      fig('rower', keys([0, [-9.2, 0.25, -30.1]], [22, [9.6, 0.25, -53.1]]), { pose: 'row', h: 2.1, motion: { kind: 'row', speed: 0.5 } }),
    ],
    fx: [fx('ripples', [-6, 0, -34], { size: 3, every: 1.6 }), fx('glow', [-70, 104, -430], { size: 50, strength: 0.6, colour: 'fire', flicker: 0.3 })],
    captions: [
      say(0.8, 6.4, "Pompey flees to Egypt and is killed stepping ashore. When Caesar arrives, he's handed Pompey's head."),
      say(7.6, 6.8, 'At war with her brother, Cleopatra gets herself carried in to Caesar in a bedding sack, Plutarch says.'),
      aside(14.8, 7, 'Winds kept him in Egypt, Caesar writes. He stays most of a year, partly on the Nile with her.'),
    ],
    sources: ['Plutarch, Pompey 77-80', 'Plutarch, Caesar 48-49', 'Caesar, Civil War 3.104-112', 'Suetonius, Caesar 52'],
  }),

  globe('wars', 17, {
    year: keys([0, -47], [7.5, -46], [12, -45]),
    roman: keys([0, 'alexandrian-war-48bce'], [9, 'thapsus-cato-46bce'], [13.5, 'munda-45bce']),
    shots: [
      k(0, { at: [31, 33], d: 0.6 }),
      k(4.4, { at: [34.5, 39], d: 0.44 }, 'inOut'),
      k(9.6, { at: [12, 37.5], d: 0.75 }, 'inOut'),
      k(17, { at: [3, 38.6], d: 0.72 }, 'inOut'),
    ],
    routes: [
      { id: 'pontus', path: [ALEXANDRIA, [36.16, 36.2], [35.88, 40.3]], from: 0.8, to: 4.6, ink: 'rome' },
      { id: 'africa', path: [ROME, [12.44, 37.8], [11.05, 35.6]], from: 8.6, to: 10.8, ink: 'rome' },
      { id: 'spain', path: [ROME, [2.5, 40.5], [-4.55, 37.29]], from: 12.2, to: 15.2, ink: 'rome' },
    ],
    marks: [
      { id: 'zela', at: [35.88, 40.3], text: 'Zela', glyph: 'battle', from: 4.4 },
      { id: 'thapsus', at: [11.05, 35.6], text: 'Thapsus', glyph: 'battle', from: 10.6 },
      { id: 'utica', at: [10.06, 37.06], text: 'Utica', glyph: 'death', from: 11.2 },
      { id: 'munda', at: [-4.55, 37.29], text: 'Munda', glyph: 'battle', from: 15 },
    ],
    names: 'story',
    captions: [
      say(0.6, 5.2, 'Pontus, 47 BCE. Caesar wins in five days and sends three words to Rome.'),
      quote(6, 4, '*Veni, vidi, vici.* I came, I saw, I conquered.', "Caesar's letter, in Plutarch (Caesar 50)"),
      say(10.4, 6.2, "In Africa in 46 Cato kills himself to avoid Caesar's pardon. In 45 Caesar fights in Spain."),
    ],
    sources: ['Plutarch, Caesar 50-56', 'Suetonius, Caesar 35-37', 'Bellum Africum 79-86', 'Bellum Hispaniense 27-31', 'Plutarch, Cato the Younger 70'],
  }),
];
