import { card, dolly, fig, fx, globe, k, keys, pushIn, say, aside, stage, title } from '../../../stage/dsl';
import type { Scene, Vec3 } from '../../../stage/script';
import { AQUILEIA, AT_EASE, CARNUNTUM, MARCIA, NARCISSUS, night, ROME } from './look';

/**
 * the last night of 192, told with restraint: the list Marcia finds, the cup, and the bath, where
 * the camera leaves before Narcissus does what he was sent for. then 193 on the globe, and the
 * senate cursing his memory until Severus makes him a god.
 */

// inside the frame on a wide screen, so the lamplight has a source
const LAMPS: readonly Vec3[] = [
  [-3.2, 0, -6.8],
  [2.8, 0, -7.4],
];

export const END: readonly Scene[] = [
  stage('list', 15, {
    chapter: 'The last night',
    into: { kind: 'dip', dur: 1.2 },
    set: night(),
    camera: { ...pushIn({ pos: [0.2, 1.45, 1.4], look: [-0.4, 1.5, -5.6], t1: 15, by: 0.12, fov: 38 }), keep: [3.4, 2.6] },
    cast: [
      fig('commodus-bath', [0, 0, -13], { flat: true, h: 9 }),
      ...LAMPS.map((p, i) => fig({ kit: 'lampstand', pose: 'burn', seed: i + 2 }, p)),
      // the couch he left the tablet on; the little boy who took it to play with; Marcia, who takes
      // it from him and holds it up to the lamp
      fig('couch', [2.4, 0, -8], { face: -1 }),
      fig(MARCIA, [-1.2, 0, -5.6], { face: 1, pose: keys<string>([0, 'stand'], [7.6, 'raise']) }),
      fig({ kit: 'child', seed: 7 }, [0.4, 0, -5.2], { face: -1 }),
      fig('wax-tablet', keys<Vec3>([0, [0.2, 0.52, -5.1]], [7, [0.2, 0.52, -5.1]], [7.6, [-0.6, 1.74, -5.5]]), { h: 0.24 }),
    ],
    fx: LAMPS.map((p) => fx('glow', [p[0], 2.15, p[2]], { size: 3.6, colour: 'fire', strength: 0.65, flicker: 0.35 })),
    captions: [
      say(0.8, 6.8, "Dio says he plans to start 193 as consul, marching from the gladiators' barracks in their gear."),
      say(8.2, 6.6, "A boy carries off tonight's death list, Herodian says. The first name Marcia reads is her own."),
    ],
    still: 10,
    sources: ['Cassius Dio 73.22.2-3', 'Herodian 1.16.3-1.17.6'],
  }),

  stage('cup', 15, {
    into: { kind: 'dip', dur: 1 },
    set: night({ weather: { kind: 'mist', amount: 0.35 } }),
    camera: { ...dolly({ from: [-0.8, 1.4, -0.4], to: [0.3, 1.45, -0.8], look: [[-0.3, 1.45, -6], [0.2, 1.45, -6]], t1: 15, fov: 38 }), keep: [3.6, 2.6] },
    cast: [
      fig('commodus-bath', [0, 0, -13], { flat: true, h: 9 }),
      ...LAMPS.map((p, i) => fig({ kit: 'lampstand', pose: 'burn', seed: i + 4 }, p)),
      // the same couch; she has mixed the wine as she always does, and he drinks
      fig('couch', [2.4, 0, -8], { face: -1 }),
      fig(AT_EASE, [0.9, 0, -5.8], { face: -1 }),
      fig(MARCIA, [-1.1, 0, -6], { face: 1 }),
      fig('amphora', [-2.3, 0, -6.4], { h: 0.9 }),
    ],
    fx: [
      ...LAMPS.map((p) => fx('glow', [p[0], 2.15, p[2]], { size: 3.6, colour: 'fire', strength: 0.6, flicker: 0.35 })),
      fx('smoke', [3.4, 0.4, -12], { size: 1.4, height: 4, rise: 0.2, wind: 0.1, amount: 0.15, colour: 'marble' }),
    ],
    captions: [
      title(0.6, 3.4, 'The palace, 31 December 192'),
      say(1.2, 7, 'Marcia, the prefect Laetus and the chamberlain Eclectus agree to act first. Marcia gives Commodus poison.'),
      aside(8.6, 6.2, 'Was it the wine? Herodian says so. Dio, who was in Rome, puts the poison in the beef.'),
    ],
    still: 6,
    sources: ['Herodian 1.17.7-9', 'Cassius Dio 73.22.4'],
  }),

  stage('bath', 14.4, {
    into: { kind: 'dip', dur: 1 },
    set: night({ weather: { kind: 'mist', amount: 0.5 } }),
    // in toward the bath; then up, away from it, to the window and the last night of the year
    camera: { keys: [k(0, { pos: [0, 1.6, 3], look: [0, 1.7, -12], fov: 40 }), k(7.4, { pos: [0, 1.7, 1.4], look: [-0.6, 1.9, -12], fov: 38 }, 'inOut'), k(14.4, { pos: [0, 2.4, 1.4], look: [0, 6.6, -13], fov: 38 }, 'inOut')], keep: [5, 4] },
    cast: [
      fig('commodus-bath', [0, 0, -13], { flat: true, h: 9 }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 6 }, [-3.4, 0, -9]),
      fig({ kit: 'lampstand', pose: 'burn', seed: 7 }, [3.4, 0, -9.4]),
      // the wrestler comes in from the dark at the side, and is gone into the steam
      fig(NARCISSUS, keys<Vec3>([0, [-7, 0, -6.4]], [6, [-1.6, 0, -7.6]]), { pose: 'walk', motion: { kind: 'walk', speed: 1.2 }, show: [k(0, 1), k(6, 1), k(7.4, 0, 'in')], to: 7.4 }),
    ],
    fx: [
      fx('glow', [-3.4, 2.15, -9], { size: 3.6, colour: 'fire', strength: 0.55, flicker: 0.35 }),
      fx('glow', [3.4, 2.15, -9.4], { size: 3.6, colour: 'fire', strength: 0.55, flicker: 0.35 }),
      fx('smoke', [-3, 0.4, -12], { size: 1.4, height: 4, rise: 0.2, wind: 0.1, amount: 0.18, colour: 'marble' }),
      fx('smoke', [-1.6, 0.4, -7.1], { size: 0.95, height: 2.8, rise: 0.35, wind: 0.15, amount: 0.15, colour: 'marble' }, { from: 5.2 }),
      fx('smoke', [3, 0.4, -12.2], { size: 1.4, height: 4, rise: 0.2, wind: -0.1, amount: 0.16, colour: 'marble' }),
    ],
    captions: [
      say(0.8, 7, 'Commodus falls sick and grows suspicious. They send in his wrestling partner, Narcissus.'),
      say(8.2, 6, 'Narcissus strangles him in the bath on the last night of 192. Commodus is thirty-one.'),
    ],
    still: 11,
    sources: ['Cassius Dio 73.22.4-6', 'Herodian 1.17.10-11', 'Historia Augusta, Commodus 17.1-2'],
  }),

  globe('after', 15, {
    chapter: 'After him',
    into: { kind: 'fade', dur: 1.2 },
    year: 193,
    roman: 'five-emperors-193ce',
    // centred east of Italy, so Britain and Antioch are both inside a phone's frame (reduced motion
    // stands at the middle key for the still)
    shots: [k(0, { at: ROME, d: 0.34 }), k(6.6, { at: [21, 44.5], d: 1 }, 'inOut'), k(15, { at: [23.6, 44.2], d: 0.98 }, 'inOut')],
    routes: [{ id: 'march', path: [CARNUNTUM, AQUILEIA, [12.3, 44.1], ROME], from: 10.6, to: 14.4, ink: 'rome' }],
    marks: [
      { id: 'pertinax', at: ROME, text: 'Pertinax', glyph: 'crown', from: 1 },
      { id: 'severus', at: CARNUNTUM, text: 'Severus', glyph: 'crown', from: 8 },
      { id: 'albinus', at: [-0.09, 51.51], text: 'Albinus', glyph: 'crown', from: 8.8 },
      // last, once the camera has brought Antioch far enough in for its name to fit on a phone
      { id: 'niger', at: [36.16, 36.2], text: 'Niger', glyph: 'crown', from: 10.8 },
    ],
    names: 'story',
    // all four claimants named and Severus on the march
    still: 13,
    captions: [
      say(0.6, 6.8, 'That night the plotters choose Pertinax, prefect of Rome, as emperor. The guard kills him 87 days later.'),
      say(7.8, 6.8, 'The guard sells the throne. Three armies each proclaim an emperor. Severus is first to march.'),
    ],
    sources: ['Cassius Dio 74.1-17', 'Herodian 2.1-2.13'],
  }),

  card('memory', 14.6, {
    into: { kind: 'fade', dur: 1.4 },
    set: {
      sky: { preset: 'morning', sun: { az: 30, el: 10 }, clouds: 0.3 },
      ground: { kind: 'sand', tint: 'tessera-cream' },
      fog: { density: 0.45 },
      far: [{ kind: 'city', z: -700, h: 60, v: { city: 'rome' }, seed: 9 }],
    },
    card: {
      emblem: { kit: 'coin', v: { beard: 'short', hair: 'curls', crown: 'lion', age: 'young', face: 'round', metal: 'bronze' } },
      title: 'Hercules Romanus',
    },
    // the coin and Severus's turn
    still: 11,
    captions: [
      say(0.8, 6.4, 'The senate curses his memory. His statues fall. Chisels scrape his name from the inscriptions.'),
      say(7.6, 6.8, 'A few years later Severus claims Marcus as his father. He has his new brother Commodus made a god.'),
    ],
    sources: ['Historia Augusta, Commodus 17.5-20.5', 'Cassius Dio 76.7.4'],
  }),
];
