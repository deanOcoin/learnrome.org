import { army, fig, globe, k, keys, say, stage, title, dolly, view } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { AQUILEIA, arena, cavea, ROME, SIRMIUM, VINDOBONA } from './look';

/**
 * the hook: the arena in 192, the gilded chair that holds his lion's skin and club, the ostriches,
 * and the senator in the front row who will write it down. then back twelve years to the Danube,
 * where the son ends his father's war and goes home.
 */

// the podium's foot, where the far side of the arena rises
const PODIUM_Z = -16;

export const SON: readonly Scene[] = [
  stage('front-row', 14, {
    chapter: 'The front row',
    set: arena(),
    // in toward the chair in the box; then along the podium to the senators, as Dio is named
    camera: {
      keys: [
        k(0, view([-1.6, 1.5, -1], [0, 4.9, PODIUM_Z], 42)),
        k(7.2, view([-2, 1.55, -2.2], [-0.6, 5, PODIUM_Z], 36), 'inOut'),
        k(14, view([-4.6, 1.7, -3], [-6.6, 5.3, PODIUM_Z], 27), 'inOut'),
      ],
      keep: [7.5, 6],
    },
    cast: [
      cavea(PODIUM_Z),
      // his chair in the emperor's box, the skin and club laid on it
      fig('commodus-chair', [0, 5.8, PODIUM_Z + 0.25], { h: 2.4 }),
      // the senators on the podium either side of the box
      ...[-10.6, -9, -7.4, -5.9, 5.9, 7.4, 9, 10.6].map((x, i) => fig({ kit: 'senator', seed: 40 + i }, [x, 4.25, PODIUM_Z + 0.4], { pose: 'sit', face: x < 0 ? 1 : -1 })),
      // the ostriches let loose on the sand, running along under the senators' seats
      fig('ostrich', keys<Vec3>([0, [-15, 0, -8]], [6.5, [13, 0, -8], 'linear']), { pose: 'run', motion: { kind: 'run', speed: 4.3 }, to: 6.6 }),
      fig('ostrich', keys<Vec3>([0, [-12, 0, -13]], [14, [9, 0, -13], 'linear']), { pose: 'run', motion: { kind: 'run', speed: 1.5 } }),
      fig('ostrich', keys<Vec3>([7, [-17, 0, -12.4]], [14, [-1, 0, -12.4], 'linear']), { pose: 'run', motion: { kind: 'run', speed: 2.3 }, from: 7 }),
    ],
    captions: [
      title(0.6, 3.4, 'The Colosseum, 192'),
      say(1.2, 6.6, "A lion's skin and club lie on a gilded chair. Today Rome's emperor fights in the arena."),
      say(8.2, 5.8, "Senator Cassius Dio has a seat in the front row. Later he'll write down what he sees."),
    ],
    still: 12,
    sources: ['Cassius Dio 73.17.4 and 73.18', 'Herodian 1.15.1-6'],
  }),

  globe('danube', 15, {
    chapter: "His father's war",
    into: { kind: 'fade', dur: 1.2 },
    year: 180,
    roman: 'marcus-death-180ce',
    shots: [k(0, { at: [17.6, 47.4], d: 0.3 }), k(6.4, { at: [16.6, 47.2], d: 0.32 }, 'inOut'), k(15, { at: [14, 44.6], d: 0.5 }, 'inOut')],
    routes: [{ id: 'home', path: [VINDOBONA, [15.4, 46.9], AQUILEIA, [12.4, 44.1], ROME], from: 8.4, to: 14, ink: 'rome' }],
    marks: [
      { id: 'vindobona', at: VINDOBONA, text: 'Vindobona', glyph: 'death', from: 1 },
      { id: 'sirmium', at: SIRMIUM, text: 'Sirmium', glyph: 'death', from: 1.6 },
      { id: 'marcomanni', at: [14.6, 49.6], text: 'Marcomanni', glyph: 'dot', from: 7.6 },
      { id: 'quadi', at: [18.4, 48.8], text: 'Quadi', glyph: 'dot', from: 8 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 12.6 },
    ],
    lit: [{ target: { region: 'pannonia' }, from: 0.8, ink: 'rome' }],
    names: 'story',
    // the sources name two camps, so both are marked; the still has the peoples and the road home
    still: 12.6,
    captions: [
      say(0.6, 6.8, 'March 180. Marcus Aurelius dies at Vindobona or Sirmium. At eighteen his son Commodus rules Rome.'),
      say(7.8, 6.8, 'Within months he gives up the land across the river and makes peace with the Marcomanni and Quadi.'),
    ],
    sources: ['Cassius Dio 72.33-73.3', 'Herodian 1.4-1.7', 'Aurelius Victor, On the Caesars 16.14', 'Tertullian, Apology 25'],
  }),

  stage('camp', 15, {
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'morning', sun: { az: 55, el: 9 }, clouds: 0.35 },
      // the Danube runs away from us on the left; beyond it the forests of the Marcomanni
      ground: { kind: 'grass', river: { at: -17, width: 15 } },
      fog: { density: 0.38 },
      weather: { kind: 'mist', amount: 0.3 },
      far: [
        { kind: 'forest', z: -420, h: 40, seed: 4 },
        { kind: 'hills', z: -1500, h: 160, seed: 6 },
      ],
      light: { from: 'right', strength: 1 },
    },
    camera: { ...dolly({ from: [-3, 1.6, 2.5], to: [-0.5, 1.7, 1.5], look: [[-2.4, 1.3, -8], [-0.4, 1.4, -8]], t1: 15, fov: 38 }), keep: [5.6, 4] },
    cast: [
      // the far bank, across the river
      fig('tree-pine', [-34, 0, -40], { h: 16 }),
      fig('tree-oak', [-29, 0, -24], { h: 11, face: -1 }),
      fig('tree-pine', [-40, 0, -70], { h: 18, face: -1 }),
      fig('reeds', [-9.2, 0, -3], { motion: { kind: 'sway', speed: 0.3, amount: 3 } }),
      fig('reeds', [-9.4, 0, -10], { face: -1, motion: { kind: 'sway', speed: 0.27, amount: 3 } }),
      // the camp behind the legion
      fig({ kit: 'tent', v: { kind: 'command' } }, [10, 0, -26], { face: -1 }),
      fig('tent', [4, 0, -42], { crowd: { n: 10, shape: 'block', rows: 2, gap: [7, 7], seed: 3 } }),
      army('legionary', [7.5, 0, -14], 18, { kind: 'stand', rows: 2, gap: [1.4, 1.7], pose: 'stand', face: -1, variants: ['legionary', { kit: 'legionary', v: { carry: 'signum' } }, 'legionary'], seed: 17 }),
      fig('eagle-standard', [3.4, 0, -11.6]),
      // his father's general, his sister's husband, points back across the river at the unfinished war
      fig({ kit: 'general', v: { helmet: false, beard: 'full' }, seed: 8 }, [-1.9, 0, -4.6], { pose: keys<string>([0, 'stand'], [2.2, 'point']), face: -1 }),
      // and the son rides away from it, his friends with him; the laurel picks him out among them
      // at a slow walk, so he is still in the middle of a phone's frame when his friends are named
      fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'laurel' }, seed: 2 }, keys<Vec3>([0, [-1.6, 0, -7.2]], [15, [2.6, 0, -7.6], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.28 } }),
      fig({ kit: 'cavalry', seed: 4 }, keys<Vec3>([0, [-4.6, 0, -9.6]], [15, [-0.4, 0, -10], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.28 } }),
      fig({ kit: 'cavalry', seed: 7 }, keys<Vec3>([0, [-7.4, 0, -11.6]], [15, [-3.2, 0, -12], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 0.28 } }),
    ],
    captions: [
      say(0.8, 6.8, "His sister's husband Pompeianus begs him to stay and finish a war Marcus Aurelius had almost won."),
      say(8.2, 6.4, "His young friends talk of baths and theaters back in Rome, Herodian says. By October he's there."),
    ],
    still: 10,
    sources: ['Herodian 1.6.1-9', 'Cassius Dio 73.1-2', 'Historia Augusta, Commodus 3.5-6 and 12.7'],
  }),
];
