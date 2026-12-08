import { army, fig, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { ARLES, GUARD, GUARD2, LONDINIUM, MAINZ, STILICHO, yard } from './look';

/**
 * 406 to 408: the Rhine left open (no ice: no ancient source has the river frozen, and the app
 * says so), Britain's emperor crossing to Gaul, and Stilicho walking out of the church at Ravenna.
 * nothing of the execution is shown.
 */

export const STILICHO_SCENES: readonly Scene[] = [
  globe('rhine', 14, {
    chapter: 'Stilicho falls',
    // the still: the peoples over the Rhine, Constantine's road drawn and his mark up at Arles, the
    // year still 407 as the line says (the middle of the scene fell between its two lines, before
    // his road was drawn)
    still: 11.2,
    year: keys([0, 406], [7.4, 407], [11.6, 409]),
    roman: keys([0, 'stilicho-395ce'], [2.4, 'rhine-crossing-406ce'], [11.8, 'vandals-spain-409ce']),
    shots: [k(0, { at: [6.5, 48.6], d: 0.42 }), k(7.2, { at: [3.6, 47.2], d: 0.55 }, 'inOut'), k(14, { at: [1.5, 45.4], d: 0.62 }, 'inOut')],
    routes: [
      {
        id: 'peoples',
        path: [MAINZ, [6.64, 49.75], [4.03, 49.26], [2.3, 49.89], [1.9, 47.9], [0.3, 46.6], [-0.6, 44.84], [-1.2, 43.3], [-3.7, 40.4]],
        from: 1.6,
        to: 12.8,
        ink: 'rival',
      },
      { id: 'constantine', path: [LONDINIUM, [1.61, 50.72], [3.4, 47.5], ARLES], from: 7.8, to: 10.8, ink: 'rival', dashed: true },
    ],
    marks: [
      { id: 'mainz', at: MAINZ, text: 'Mainz', glyph: 'dot', from: 1 },
      { id: 'britain', at: LONDINIUM, text: 'Britain', glyph: 'crown', from: 7.6 },
      { id: 'arles', at: ARLES, text: 'Arles', glyph: 'crown', from: 10.6 },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.8, 'Vandals, Alans and Sueves cross the Rhine at Mainz, by tradition at the end of 406. No Roman army meets them.'),
      say(7.8, 6, "Britain's army makes its own emperor, Constantine. In 407 he takes most of it across to Gaul."),
    ],
    sources: ['Prosper of Aquitaine, Chronicle 406', 'Jerome, Letter 123.15-16', 'Zosimus, New History 6.1-3', 'Orosius, Histories 7.40'],
  }),

  stage('sanctuary', 14.8, {
    // the still: Stilicho out of the church, alone before the officer and the soldiers
    still: 11.4,
    set: yard({ sky: { preset: 'morning', sun: { az: 50, el: 14 }, clouds: 0.45 }, fog: { density: 0.35 }, light: { from: 'right', strength: 1 } }),
    // low, so the men stand against the sky; the church and its door on the left
    camera: { keys: [k(0, { pos: [-0.4, 1.0, -2.6], look: [-1, 2.6, -17], fov: 42 }), k(14.8, { pos: [0.4, 1.05, -4.4], look: [-0.2, 2.5, -17], fov: 40 }, 'inOut')], keep: [9.6, 4.6] },
    cast: [
      fig('church', [-12, 0, -16.4], { h: 15 }),
      fig({ kit: 'door', v: { material: 'wood' } }, [-6.4, 0, -14.6], { pose: keys([0, 'shut'], [5.2, 'ajar'], [6.4, 'open']), h: 5, flat: true }),
      // he comes out and across, and stops before the officer sent for him
      fig(STILICHO, keys([0, [-6.4, 0, -14.2]], [6.4, [-6.4, 0, -14.2]], [11.2, [-1.4, 0, -11.6], 'inOut']), {
        pose: keys([0, 'stand'], [6.4, 'walk'], [11.2, 'stand']),
        motion: { kind: 'walk', speed: 1 },
        face: 1,
        show: keys([0, 0], [6.2, 0], [6.9, 1, 'out']),
      }),
      fig(GUARD, [0.8, 0, -11.2], { face: -1, pose: 'point' }),
      army(GUARD, [6.4, 0, -13.4], 9, { kind: 'stand', shape: 'line', gap: [1.35, 0], face: -1, pose: 'stand', variants: [GUARD, GUARD2], seed: 31 }),
      army(GUARD, [7, 0, -16.4], 9, { kind: 'stand', shape: 'line', gap: [1.35, 0], face: -1, pose: 'stand', variants: [GUARD2, GUARD], seed: 32 }),
      fig('tree-cypress', [16, 0, -35], { h: 14 }),
      fig('tree-cypress', [24, 0, -41], { h: 15 }),
    ],
    captions: [
      title(0.6, 3.4, 'Ravenna, 22 August 408'),
      say(1.2, 6.4, 'The court turns on Stilicho, accused of plotting to make his son emperor. He takes refuge in a church.'),
      say(8, 6.6, 'Promised his life, he comes out. He forbids his men to fight for him, Zosimus says, and is beheaded.'),
    ],
    sources: ['Zosimus, New History 5.32-34', 'Olympiodorus, in Photius, Library 80', 'Orosius, Histories 7.38'],
  }),
];
