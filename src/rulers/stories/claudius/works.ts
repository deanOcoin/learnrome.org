import { army, crowd, far, fig, fx, ground, k, keys, quote, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';

/**
 * the builder: the deep harbour at Ostia, for a city that ate Egypt's grain, and the Fucine lake,
 * drained through a mountain, with a sea battle on it first and the most famous salute in Rome.
 */

export const WORKS: readonly Scene[] = [
  stage('portus', 15, {
    chapter: 'The harbour and the lake',
    set: {
      sky: { preset: 'morning', sun: { az: -60, el: 42 }, clouds: 0.3 },
      // a strip of quay underfoot, then the new basin out to the harbour mouth
      ground: ground('stone', { river: { at: -140, width: 272, along: 'z' } }),
      far: [far('sea', -900, { seed: 4, v: { sails: true } })],
      fog: { density: 0.25 },
      light: { from: 'left', strength: 1.15 },
    },
    camera: {
      keys: [k(0, { pos: [5, 1.9, 10], look: [-4, 8, -120], fov: 42 }), k(15, { pos: [2.5, 2.2, 8], look: [-9, 9.5, -120], fov: 40 }, 'inOut')],
      keep: [30, 16],
    },
    cast: [
      // the lighthouse at the harbour mouth, on its island of sunken ship and concrete, and the
      // two moles reaching out toward it
      fig({ kit: 'pharos', pose: 'burn' }, [-9, 0, -135], { h: 58 }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-62, 0, -122], { h: 6, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [38, 0, -124], { h: 6, flat: true }),
      // grain ships coming in under sail, and one big one tied up at the quay
      fig('merchant', keys([0, [-58, 0, -96]], [15, [-40, 0, -84], 'linear']), { h: 15, motion: { kind: 'float', speed: 0.12, amount: 0.25 } }),
      fig('merchant', keys([0, [34, 0, -70]], [15, [22, 0, -62], 'linear']), { h: 15, face: -1, motion: { kind: 'float', speed: 0.1, amount: 0.25 } }),
      fig('merchant', [19, 0, -30], { h: 14, face: -1, pose: 'sway', motion: { kind: 'float', speed: 0.14, amount: 0.15 } }),
      fig({ kit: 'birds', pose: 'fly' }, keys([0, [-26, 18, -60]], [15, [-6, 21, -70], 'linear']), { h: 3 }),
      // the quay: porters carrying the grain ashore, jars stacked, a cart waiting
      army('citizen', [1, 0, -1.8], 4, { kind: 'walk', shape: 'column', rows: 1, gap: [1.6, 1], speed: 0.7, dir: [-1, 0, 0], face: -1, seed: 33 }),
      fig('amphora', [7.4, 0, -1.6]),
      fig('amphora', [8, 0, -2.1], { face: -1 }),
      fig('amphora', [6.8, 0, -2.4]),
      fig({ kit: 'cart', pose: 'still' }, [-9.5, 0, -2.4], { face: -1 }),
    ],
    fx: [fx('glow', [-9, 53, -135], { size: 22, colour: 'fire', strength: 0.45, flicker: 0.25 })],
    captions: [
      say(0.8, 6.8, 'When grain runs short, a crowd in the Forum pelts him with crusts. Rome lives on grain brought by sea.'),
      // no "so": the harbour was begun in 42, and Tacitus dates the crusts to 51
      say(7.8, 7, 'He digs a deep harbour at Ostia. Its lighthouse stands on a giant ship, sunk and filled with concrete.'),
    ],
    sources: ['Suetonius, Claudius 18.2 and 20.3', 'Pliny the Elder, Natural History 16.201-202 and 36.70', 'Cassius Dio 60.11'],
  }),

  stage('lake', 18, {
    into: { kind: 'ink', dur: 1.4 },
    still: 15.5,
    set: {
      sky: { preset: 'afternoon', sun: { az: 50, el: 44 }, clouds: 0.35 },
      // the shore the court watches from, the lake beyond it
      ground: ground('grass', { river: { at: -160, width: 300, along: 'z' } }),
      far: [far('hills', -420, { h: 80, seed: 5 }), far('mountains', -2200, { h: 800, seed: 7 })],
      fog: { density: 0.3 },
      light: { from: 'right', strength: 1.15 },
    },
    camera: {
      keys: [
        k(0, { pos: [-9, 2.4, 11], look: [6, 4, -90], fov: 40 }),
        k(12.6, { pos: [-6.5, 2.5, 9], look: [8, 4.4, -90], fov: 38 }, 'inOut'),
        // a still beat on him for the reply
        k(13.8, { pos: [-1.4, 1.9, 6.8], look: [-4.4, 2.3, -4], fov: 32 }, 'inOut'),
        k(18, { pos: [-1.5, 1.9, 6.5], look: [-4.4, 2.35, -4], fov: 31 }, 'inOut'),
      ],
      keep: [10, 5],
    },
    cast: [
      // the hillsides opposite, crowded with Rome come to watch
      crowd('crowd-person', [-60, 0, -330], 80, { spread: 4, seed: 51, h: 2.2, variants: ['crowd-person', 'citizen', 'woman'] }),
      crowd('crowd-person', [70, 0, -340], 80, { spread: 4, seed: 52, h: 2.2, variants: ['crowd-person', 'citizen', 'woman'] }),
      // two fleets closing on each other in the middle of the lake
      fig({ kit: 'trireme', v: { sail: false } }, keys([0, [-30, 0, -44]], [13, [-10, 0, -44], 'out']), { pose: 'row', h: 9 }),
      fig({ kit: 'quinquereme', v: { sail: false }, seed: 2 }, keys([0, [-50, 0, -70]], [13, [-24, 0, -70], 'out']), { pose: 'row', h: 10 }),
      fig({ kit: 'trireme', v: { sail: false }, seed: 3 }, keys([0, [-34, 0, -104]], [13, [-12, 0, -104], 'out']), { pose: 'row', h: 9 }),
      fig({ kit: 'trireme', v: { sail: false }, seed: 4 }, keys([0, [42, 0, -50]], [13, [20, 0, -50], 'out']), { pose: 'row', h: 9, face: -1 }),
      fig({ kit: 'quinquereme', v: { sail: false }, seed: 5 }, keys([0, [62, 0, -80]], [13, [36, 0, -80], 'out']), { pose: 'row', h: 10, face: -1 }),
      fig({ kit: 'trireme', v: { sail: false }, seed: 6 }, keys([0, [44, 0, -116]], [13, [18, 0, -116], 'out']), { pose: 'row', h: 9, face: -1 }),
      // the emperor and the empress on the shore, in his general's cloak and her cloak of gold
      fig({ kit: 'emperor', v: { dress: 'cuirass', crown: 'laurel', age: 'old', beard: 'none', seat: 'none' }, seed: 5 }, [-4.4, 0, -4], { pose: keys([0, 'stand'], [13.6, 'raise']), face: 1 }),
      fig({ kit: 'woman', v: { empress: true }, seed: 6 }, [-6, 0, -5.2], { face: 1 }),
      army({ kit: 'legionary', v: { shield: 'imperial-purple' } }, [-11, 0, -6.5], 4, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.3, 0], seed: 61 }),
      fig('reeds', [1.2, 0, -2], { pose: 'sway', h: 1.7 }),
      fig('reeds', [7, 0, -6], { pose: 'sway', h: 1.6, face: -1 }),
    ],
    fx: [fx('ripples', [-12, 0, -44], { size: 8, every: 2 }), fx('ripples', [20, 0, -50], { size: 8, every: 2.3 })],
    captions: [
      say(0.8, 6.7, 'For eleven years 30,000 men dig a tunnel through a mountain to drain the Fucine lake, Suetonius says.'),
      // their line in full, so his answer lands as the joke it is
      say(7.6, 6, 'First he stages a sea battle. The fighters cry, “Hail, emperor, those about to die salute you!”'),
      quote(13.8, 4, '*Aut non.* Or not.', 'Claudius’s answer, as Suetonius tells it (Claudius 21.6)'),
    ],
    sources: ['Suetonius, Claudius 20.2 and 21.6', 'Tacitus, Annals 12.56-57', 'Cassius Dio 60.33.3-4', 'Pliny the Elder, Natural History 36.124'],
  }),
];
