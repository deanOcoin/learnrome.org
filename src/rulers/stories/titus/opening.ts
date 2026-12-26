import { fig, fx, k, say, stage, title, view } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { anchored, people, vesuvius } from './look';

/**
 * the hook: the mountain across the bay at night, as Misenum saw it, the fleet riding at anchor
 * below. the story then goes back nine years, to Jerusalem, and comes round to this night again.
 */

const MOUNTAIN = vesuvius([-40, 0, -2600], 300, { lit: true, fire: true, tall: 3 });

export const OPENING: readonly Scene[] = [
  stage('hook', 9.2, {
    chapter: 'Three disasters',
    still: 6,
    set: {
      // the night lit from under the cloud: the glare low behind the mountain, as a sun would be
      sky: { preset: 'fire', sun: { az: -1, el: 2.5, size: 0.7 }, stars: 0.25, clouds: 0.2 },
      // the beach at Misenum under the watchers, and the bay from its edge (z -20) across to the
      // mountain's foot: a channel crossing the view, its near shore all but straight (the banks
      // wander by a share of the width, and this one is 2.6 km wide)
      ground: { kind: 'sand', river: { at: -1310, width: 2580, along: 'z', wobble: 0.003 } },
      fog: { density: 0.1 },
      weather: { kind: 'ash', amount: 0.12 },
      far: [{ kind: 'mountains', z: -3600, h: 420, seed: 3 }],
      light: { from: 'right', strength: 0.9 },
    },
    camera: { keys: [k(0, view([4, 2.1, 14], [-30, 355, -2600], 44)), k(9.2, view([2, 2.3, 11], [-36, 365, -2600], 43), 'inOut')], keep: [1250, 900] },
    cast: [
      ...MOUNTAIN.cast,
      // the fleet at anchor off Misenum, its stern lanterns lit
      anchored([-150, 0, -420], { h: 12, seed: 2 }),
      anchored([95, 0, -560], { h: 12, seed: 3, face: -1 }),
      anchored([260, 0, -700], { h: 12, seed: 4 }),
      // the shore of Misenum, and people on it watching
      fig('tree-pine', [-12.5, 0, -16], { h: 13 }),
      fig('bush', [-8.4, 0, -11.5], { h: 1.1 }),
      fig('bush', [8.6, 0, -13], { h: 0.9, face: -1 }),
      fig(people(1, 40)[0], [-6.6, 0, -10.4], { pose: 'point' }),
      fig(people(1, 44)[0], [-5.5, 0, -10.9], { face: -1 }),
      fig(people(1, 47)[0], [6.6, 0, -12], { face: -1 }),
    ],
    fx: [
      ...MOUNTAIN.fx,
      fx('lightning', [-28, 360, -2606], { height: 330, every: 3.6, strength: 0.55, colour: 'flame' }, { from: 1.5 }),
      fx('glow', [-150, 6, -420], { size: 7, colour: 'fire', strength: 0.6, flicker: 0.3 }),
      fx('glow', [95, 6, -560], { size: 7, colour: 'fire', strength: 0.6, flicker: 0.3 }),
      fx('glow', [260, 6, -700], { size: 8, colour: 'fire', strength: 0.55, flicker: 0.3 }),
      // the fire on the water under the mountain
      fx('glow', [-40, 2, -1500], { size: 420, colour: 'ember', strength: 0.22, flicker: 0.2 }),
    ],
    captions: [
      title(0.6, 3.2, 'The Bay of Naples, 79'),
      say(1, 7, "Titus has just over two years to rule Rome. Suetonius counts three disasters in that time. Here's the first."),
    ],
    sources: ['Suetonius, Titus 8.3', 'Pliny the Younger, Letters 6.16.13 and 6.20'],
  }),
];
