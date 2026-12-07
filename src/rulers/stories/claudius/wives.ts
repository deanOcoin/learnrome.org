import { crowd, far, fig, fx, ground, k, keys, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * two wives: Messalina's wedding while he was at Ostia, and her death, told with restraint; then
 * his niece Agrippina, and the adoption that put her son ahead of his own.
 */

/** the back of a palace hall: columns before a heavy hanging, z the hanging's depth */
function hall(z: number, xs: readonly number[], h = 6.4) {
  return {
    columns: xs.map((x) => fig('gallery-column', [x, 0, z + 0.6], { h })),
    hanging: fx('stage-curtain', [0, 0, z], { width: 30, height: h + 0.6, folds: 16, move: 'hang', colour: 'imperial-purple', sway: 0.2 }),
  };
}

const DINING = hall(-7.5, [-7.5, -2.5, 2.5, 7.5]);
const AUDIENCE = hall(-9.5, [-9, -3, 3, 9], 7);

const CLAUDIUS = { kit: 'emperor', v: { dress: 'toga', crown: 'none', age: 'old', beard: 'none', seat: 'none' }, seed: 5 } as const;

export const WIVES: readonly Scene[] = [
  stage('wedding', 16.4, {
    chapter: 'Messalina',
    set: {
      sky: { preset: 'afternoon', sun: { az: -50, el: 14 }, clouds: 0.3 },
      ground: ground('grass'),
      far: [far('hills', -500, { h: 60, seed: 9 }), far('hills', -1400, { h: 140, seed: 4 })],
      fog: { density: 0.3 },
      light: { from: 'left', strength: 1.15 },
    },
    // the garden party, then up the tree to the guest in it
    camera: {
      keys: [
        k(0, { pos: [-5.5, 1.6, 9.5], look: [-1.5, 2, -4], fov: 40 }),
        k(11.6, { pos: [-1, 1.7, 8.5], look: [2, 2.6, -4], fov: 40 }, 'inOut'),
        k(16.4, { pos: [0.6, 2.4, 7.5], look: [4.8, 5.4, -6], fov: 36 }, 'inOut'),
      ],
      keep: [9, 5.5],
    },
    cast: [
      fig('villa', [-12, 0, -40], { h: 12 }),
      fig('tree-pine', [-20, 0, -26], { h: 15 }),
      fig('tree-cypress', [12, 0, -30], { h: 14 }),
      // the tree the guest climbs for his joke
      fig('tree-oak', [5.4, 0, -6.6], { h: 9 }),
      fig({ kit: 'citizen', seed: 14 }, [4.6, 4.25, -6.3], { pose: 'point', face: -1 }),
      // the bride and groom, she in the bride's veil, and the dancers of a wine harvest round them
      fig({ kit: 'woman', v: { empress: true, veil: true }, seed: 21 }, [-1.4, 0, -2.2], { face: 1 }),
      fig({ kit: 'senator', seed: 22 }, [-0.3, 0, -2.4], { face: -1 }),
      crowd('woman', [-1, 0, -6.5], 9, { cheer: true, spread: 1.4, seed: 23, variants: ['woman', 'crowd-person'] }),
      crowd('crowd-person', [-6.5, 0, -5], 6, { cheer: true, spread: 1.3, seed: 24 }),
      fig('couch', [-5.4, 0, -1.6]),
      fig('amphora', [-7.4, 0, -1.8]),
      fig('amphora', [2.6, 0, -2.2], { face: -1 }),
      fig({ kit: 'musician', seed: 3 }, [-3.6, 0, -6.4], { motion: { kind: 'bob', speed: 1.1, amount: 0.03 } }),
    ],
    captions: [
      say(0.6, 6.8, 'In 48, while Claudius is at Ostia, his wife Messalina marries a young senator, Gaius Silius, in Rome.'),
      // Tacitus 11.27: it will seem a fable, but he writes only what older men heard and wrote
      say(7.4, 5.3, 'Tacitus knows it sounds made up, and insists it is true. A guest climbs a tree.'),
      quote(12.8, 3.6, 'I see a storm coming from Ostia.', 'Vettius Valens, up the tree (Tacitus, Annals 11.31)'),
    ],
    sources: ['Tacitus, Annals 11.26-31', 'Suetonius, Claudius 26.2 and 29.3', 'Juvenal, Satires 10.329-345'],
  }),

  stage('dinner', 13.4, {
    into: { kind: 'dip', dur: 1.2 },
    set: {
      sky: { preset: 'interior', sun: { az: 120, el: 30 } },
      ground: ground('marble'),
      fog: { density: 0.4 },
      light: { from: 'right', strength: 1.1 },
    },
    // close enough that the three of them are the picture, not the hanging; it ends on him and his cup
    camera: { keys: [k(0, { pos: [0.7, 1.5, 5.6], look: [0.1, 1.3, -3], fov: 38 }), k(13.4, { pos: [0.1, 1.42, 4.5], look: [-0.6, 1.25, -3], fov: 38 }, 'inOut')], keep: [6, 3.4] },
    cast: [
      fig('couch', [-1.4, 0, -3.2], { h: 1.3 }),
      fig({ ...CLAUDIUS, v: { ...CLAUDIUS.v, seat: 'none' } }, [-1.9, 0.18, -3.3], { pose: 'sit', face: 1 }),
      // a slave fills his cup; the freedman stands by with the news
      fig({ kit: 'citizen', seed: 31 }, [0.9, 0, -3.6], { pose: 'point', face: -1 }),
      fig({ kit: 'citizen', seed: 32 }, [2.8, 0, -4.4], { face: -1 }),
      // the wine he calls for, at the slave's side
      fig('amphora', [3.5, 0, -4.1], { face: -1 }),
      fig({ kit: 'lampstand', pose: 'burn' }, [-3.8, 0, -4.6]),
      fig({ kit: 'lampstand', pose: 'burn', seed: 2 }, [3.9, 0, -5.4]),
      ...DINING.columns,
    ],
    fx: [
      DINING.hanging,
      fx('glow', [-3.8, 2.25, -4.6], { size: 3.4, colour: 'fire', strength: 0.65, flicker: 0.35 }),
      fx('glow', [3.9, 2.25, -5.4], { size: 3.2, colour: 'fire', strength: 0.6, flicker: 0.35 }),
    ],
    captions: [
      say(0.6, 7, 'His freedman Narcissus tells him, then orders her death in the emperor’s name, in the Gardens of Lucullus.'),
      // Tacitus 11.38: nor did he ask (by her own hand or another's), but called for a cup
      say(7.7, 5.5, 'Told at dinner that she is dead, he does not ask how, Tacitus says. He calls for wine.'),
    ],
    sources: ['Tacitus, Annals 11.29-38', 'Suetonius, Claudius 26.2 and 39.1'],
  }),

  stage('agrippina', 14, {
    chapter: 'Agrippina',
    set: {
      sky: { preset: 'interior', sun: { az: -130, el: 34 } },
      ground: ground('marble'),
      fog: { density: 0.35 },
      light: { from: 'left', strength: 1.15 },
    },
    camera: { keys: [k(0, { pos: [-0.5, 1.6, 6.8], look: [0.2, 1.7, -4], fov: 38 }), k(14, { pos: [-0.2, 1.55, 5.4], look: [0.4, 1.6, -4], fov: 38 }, 'inOut')], keep: [6.2, 3.6] },
    cast: [
      ...AUDIENCE.columns,
      fig({ kit: 'statue', v: { kind: 'emperor' } }, [-5.6, 0, -8.4], { h: 5 }),
      fig({ kit: 'statue', v: { kind: 'god' } }, [6, 0, -8.6], { h: 5, face: -1 }),
      fig({ ...CLAUDIUS, v: { ...CLAUDIUS.v, seat: 'curule' } }, [-1.6, 0, -3.6], { pose: 'sit', face: 1 }),
      fig({ kit: 'woman', v: { empress: true }, seed: 6 }, [-0.3, 0, -4.1], { face: -1 }),
      // her son steps up to be adopted; the emperor's own son stands back, younger and smaller
      fig({ kit: 'child', seed: 7 }, keys([0, [2.8, 0, -3.2]], [6.4, [2.8, 0, -3.2]], [9.6, [0.9, 0, -3.2], 'inOut']), { h: 2, pose: keys([0, 'stand'], [6.4, 'walk'], [9.6, 'stand']), motion: { kind: 'walk', speed: 0.7 }, face: -1 }),
      fig({ kit: 'child', seed: 9 }, [3.9, 0, -4.4], { h: 1.5, face: -1 }),
      fig({ kit: 'senator', seed: 41 }, [4.8, 0, -6], { face: -1 }),
      fig({ kit: 'senator', seed: 42, v: { age: 'old' } }, [6.1, 0, -6.6], { face: -1 }),
    ],
    fx: [AUDIENCE.hanging, fx('light-shaft', [-3, 9, -6], { angle: 20, length: 12, width: 2.2, strength: 0.45, shafts: 2 })],
    captions: [
      say(0.8, 6.6, 'In 49 he marries his niece Agrippina, Caligula’s sister. The senate changes the law to allow it.'),
      say(7.8, 5.8, 'In 50 he adopts her son, Nero, three years older than his own son, Britannicus.'),
    ],
    sources: ['Tacitus, Annals 12.1-9 and 12.25-26', 'Suetonius, Claudius 26.3 and 39.2', 'Suetonius, Nero 7'],
  }),
];
