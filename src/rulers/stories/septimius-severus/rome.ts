import { army, crane, dusk, fig, fx, globe, k, keys, layers, morning, say, stage, still, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { GUARDSMAN, JULIANUS, LEGION, PRAETORIAN, SEVERUS } from './look';

/**
 * 193: the guard sells the empire from its camp's walls, the Danube legions name their governor,
 * and the guard that sold it is made to parade unarmed, surrounded and dismissed.
 */

const CARNUNTUM: Vec2 = [16.86, 48.11];
const ROME: Vec2 = [12.48, 41.89];

export const ROME_SCENES: readonly Scene[] = [
  stage('auction', 15.5, {
    chapter: 'Sold',
    into: { kind: 'fade', dur: 1 },
    set: dusk({ ground: { kind: 'dry' }, far: layers(['city', -500]), light: { from: 'left', strength: 0.95 } }),
    camera: { ...still([2.6, 2.1, 5], [0.6, 3.1, -10], 42), keep: [13, 8.5] },
    cast: [
      // the wall of the guard's camp, and the guardsmen behind its parapet (about 3.5 m up), seen
      // from the waist up, to hear the bids
      fig({ kit: 'wall', v: { kind: 'roman' } }, [-3, 0, -15], { h: 8.5 }),
      army(PRAETORIAN, [-4.5, 2.8, -15.8], 7, { kind: 'stand', pose: 'stand', shape: 'line', gap: [1.5, 1], face: 1, jitter: 0.1, seed: 7 }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 2 }, [-7.4, 2.7, -15.1]),
      // Julianus below, calling up his price with his hand raised, his friends behind him
      fig(JULIANUS, [2.6, 0, -8.6], { face: -1, pose: keys<string>([0, 'stand'], [6.5, 'raise'], [12.5, 'point']) }),
      fig({ kit: 'citizen', seed: 9 }, [4.4, 0, -9.4], { face: -1 }),
      fig({ kit: 'citizen', seed: 13 }, [5.6, 0, -10.2], { face: -1, pose: 'point' }),
      fig({ kit: 'lampstand', v: { kind: 'torch' }, pose: 'burn', seed: 5 }, [6.8, 0, -9]),
      // the price climbing at his feet: stacks of coins, more of them with each bid (the story's
      // own drawing: the kit's heap of coins was a mound of sand at this distance)
      fig({ kit: 'septimius-severus-bid', v: { bid: 'low' } }, [1.1, 0, -8.2], { h: 1.2 }),
      fig({ kit: 'septimius-severus-bid', v: { bid: 'higher' } }, [1.1, 0, -8.2], { h: 1.2, from: 5.4, show: keys<number>([5.4, 0], [6.6, 1]) }),
      fig({ kit: 'septimius-severus-bid', v: { bid: 'won' } }, [1.1, 0, -8.2], { h: 1.2, from: 8.6, show: keys<number>([8.6, 0], [9.8, 1]) }),
    ],
    fx: [
      fx('glow', [-7.4, 4.8, -15], { size: 4, colour: 'fire', strength: 0.65, flicker: 0.4 }),
      fx('glow', [6.8, 2.1, -9], { size: 3.6, colour: 'fire', strength: 0.6, flicker: 0.4 }),
    ],
    captions: [
      title(0.6, 3.4, 'Rome, March 193'),
      say(1, 7, 'After 87 days the guard kills Emperor Pertinax. From the walls of their camp the men auction off the empire.'),
      say(8.4, 7, 'Didius Julianus wins at 25,000 sesterces a man. He shouts his bid, Dio says, and shows it on his fingers.'),
    ],
    still: 11,
    sources: ['Cassius Dio 74.10-11', 'Herodian 2.5-6'],
  }),

  globe('march', 14, {
    into: { kind: 'dip' },
    year: 193,
    roman: 'five-emperors-193ce',
    shots: [k(0, { at: [16.6, 47.6], d: 0.34 }), k(5, { at: [15, 45.6], d: 0.42 }, 'inOut'), k(14, { at: [13, 43.2], d: 0.44 }, 'inOut')],
    routes: [{ id: 'to-rome', path: [CARNUNTUM, [15.87, 46.42], [14.5, 46.05], [13.37, 45.77], [12.2, 44.42], [12.6, 43.1], ROME], from: 2, to: 11, ink: 'rome' }],
    marks: [
      { id: 'carnuntum', at: CARNUNTUM, text: 'Carnuntum', glyph: 'crown', from: 0.6 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 8 },
    ],
    lit: [{ target: { region: 'pannonia' }, from: 0.6, to: 6, ink: 'rome', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 7, 'On the Danube the legions name Severus emperor. He marches on Rome to avenge Pertinax.'),
      say(8, 5.8, "The senate abandons Julianus. After just 66 days he's killed in the palace."),
    ],
    sources: ['Cassius Dio 74.14-17', 'Herodian 2.9-12'],
  }),

  stage('guard', 15.2, {
    into: { kind: 'dip' },
    set: morning({ ground: { kind: 'dry' }, far: layers(['hills', -380], ['city', -900]) }),
    // up and back as the legions close the ring, so the whole trap shows
    camera: { ...crane({ at: [0.6, 12], y: [2.2, 7.5], look: [[-0.6, 1.6, -7], [-0.2, 0.8, -8.4]], t1: 15.2, fov: [42, 46] }), keep: [20, 9] },
    cast: [
      // Severus on the tribunal, his standards behind him
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [-7.8, 0, -10]),
      fig(SEVERUS, [-7.8, 1.55, -10.1], { face: 1, pose: keys<string>([0, 'stand'], [7.4, 'point']) }),
      fig('eagle-standard', [-9.7, 0, -11]),
      fig('vexillum', [-5.9, 0, -11.2]),
      // the guard in white, no shields, no swords
      army(GUARDSMAN, [0.8, 0, -8.4], 24, { kind: 'stand', pose: 'stand', rows: 3, gap: [1.2, 1.4], face: -1, jitter: 0.25, seed: 24, variants: [GUARDSMAN, { kit: 'citizen', seed: 17 }, { kit: 'citizen', seed: 23 }, { kit: 'citizen', seed: 41 }] }),
      // and the Danube legions marching in on three sides and halting there, so the ring closes
      // round the guard rather than walking through it: behind, on the right, then across the front
      { ...army(LEGION, [0, 0, 0], 16, { kind: 'march', rows: 2, gap: [1.3, 1.4], face: 1, seed: 16 }), at: keys<Vec3>([0, [-13, 0, -13.6]], [9.5, [1.2, 0, -13.6], 'out']) },
      { ...army(LEGION, [0, 0, 0], 15, { kind: 'march', rows: 3, gap: [1.3, 1.4], face: -1, seed: 18 }), at: keys<Vec3>([0, [19, 0, -9]], [9, [9.6, 0, -9], 'out']) },
      { ...army(LEGION, [0, 0, 0], 10, { kind: 'march', shape: 'line', gap: [1.35, 1], face: -1, seed: 21 }), at: keys<Vec3>([0, [19, 0, -4.2]], [3.5, [19, 0, -4.2]], [12.5, [3.2, 0, -4.2], 'out']) },
    ],
    captions: [
      title(0.6, 3.4, 'Outside Rome, June 193'),
      say(1, 6.3, "Severus summons the guard to meet him in parade dress. They're to leave their weapons behind."),
      say(7.7, 7, 'His legions surround the guards. Severus takes away their uniforms and banishes them from Rome.'),
    ],
    still: 11,
    sources: ['Cassius Dio 75.1', 'Herodian 2.13'],
  }),
];
