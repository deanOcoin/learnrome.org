import { army, fig, fx, globe, k, keys, quote, ride, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, SetSpec } from '../../../stage/script';

/**
 * the turn: the standoff of 50, then the Rubicon at night in first person. the chapter takes its
 * title from the one sentence Caesar's own Civil War gives the crossing, which leaves the river
 * out: "he sets out for Ariminum with that legion" (Civil War 1.8).
 */

// the stream runs across the view: the near bank at z = -8.5, the far bank (Italy) at -19.5
const RIVER_Z = -14;
const RIVER_W = 11;

const NIGHT: SetSpec = {
  // the moon low ahead, so its light lies along the water toward him
  sky: { preset: 'night', moon: { az: -7, el: 9, phase: 0.72 }, stars: 0.85, clouds: 0.3 },
  ground: { kind: 'mud', river: { at: RIVER_Z, width: RIVER_W, along: 'z' } },
  fog: { density: 0.38 },
  weather: { kind: 'mist', amount: 0.45 },
  far: [
    { kind: 'hills', z: -700, h: 90, seed: 11 },
    { kind: 'mountains', z: -3200, h: 700, seed: 4 },
  ],
  light: { from: 'right' },
};

// one sheet for both scenes: the flame's own flicker (a walk sheet as well would double the memory)
const TORCH: readonly ArtRef[] = [{ kit: 'hold-torch', pose: 'flicker' }];
const REPUBLIC: ArtRef = { kit: 'legionary', v: { era: 'republic' } };
const STANDARD: ArtRef = { kit: 'legionary', v: { era: 'republic', carry: 'eagle' } };

// what stands on the far bank: Italy, its reeds and trees black against the moonlit mist
const FAR_BANK = [
  fig('river-bank', [0, 0, RIVER_Z - RIVER_W / 2 - 0.2], { crowd: { n: 7, shape: 'line', gap: [13, 0], jitter: 0, seed: 5 } }),
  fig('reeds', [-7, 0, RIVER_Z - RIVER_W / 2 - 0.6], { crowd: { n: 9, shape: 'line', gap: [4.4, 0], seed: 9 }, motion: { kind: 'sway', speed: 0.25, amount: 3 } }),
  fig('tree-pine', [-22, 0, -62], { h: 15 }),
  fig('tree-oak', [14, 0, -55], { h: 10 }),
  fig('tree-cypress', [27, 0, -70], { h: 14 }),
  fig('tree-oak', [-44, 0, -75], { h: 12, face: -1 }),
];

// the cohorts stand either side of the track down to the water, so even a phone's narrow view
// walks between them
const COHORTS = [
  army(REPUBLIC, [-3.7, 0, 1.6], 26, { kind: 'stand', rows: 13, gap: [1.2, 1.6], pose: 'stand', face: 1, variants: [REPUBLIC, REPUBLIC, STANDARD], seed: 41, jitter: 0.25 }),
  army(REPUBLIC, [3.7, 0, 1.6], 26, { kind: 'stand', rows: 13, gap: [1.2, 1.6], pose: 'stand', face: -1, variants: [REPUBLIC, REPUBLIC, 'centurion'], seed: 42, jitter: 0.25 }),
];

// the near bank's reeds, either side of the place he goes down to the water
const NEAR_REEDS = [
  fig('reeds', [-5.4, 0, RIVER_Z + RIVER_W / 2 + 0.4], { motion: { kind: 'sway', speed: 0.3, amount: 4 } }),
  fig('reeds', [-9.5, 0, RIVER_Z + RIVER_W / 2 + 0.8], { face: -1, motion: { kind: 'sway', speed: 0.27, amount: 4 } }),
  fig('reeds', [4.6, 0, RIVER_Z + RIVER_W / 2 + 0.5], { motion: { kind: 'sway', speed: 0.31, amount: 4 } }),
  fig('reeds', [8.8, 0, RIVER_Z + RIVER_W / 2 + 0.9], { face: -1, motion: { kind: 'sway', speed: 0.26, amount: 4 } }),
];

export const RUBICON: readonly Scene[] = [
  globe('standoff', 14, {
    chapter: 'Caesar sets out for Ariminum',
    year: keys([0, -50], [9, -49]),
    roman: 'standoff-50bce',
    shots: [k(0, { at: [5.5, 46.4], d: 0.42 }), k(12, { at: [12, 43.9], d: 0.2 }, 'inOut')],
    marks: [
      { id: 'rome', at: [12.48, 41.9], text: 'Rome', glyph: 'city', from: 3 },
      { id: 'ravenna', at: [12.2, 44.42], text: 'Ravenna', glyph: 'city', from: 6.5 },
      { id: 'rubicon', at: [12.4, 44.09], text: 'Rubicon', glyph: 'dot', from: 9.5 },
    ],
    lit: [{ target: { region: 'cisalpina' }, from: 1, ink: 'rome' }],
    names: 'story',
    captions: [
      say(0.6, 6.4, "Caesar's command is nearly up. His enemies promise to prosecute him the day it ends."),
      say(7.4, 6.2, 'The senate votes 370 to 22 to disarm both Pompey and Caesar. The twenty-two prevail.'),
    ],
    sources: ['Appian, Civil Wars 2.30-33', 'Suetonius, Caesar 30-31', 'Caesar, Civil War 1.1-7'],
  }),

  stage('riverbank', 16, {
    set: NIGHT,
    // first person: on foot down the track between the waiting cohorts, a torch held up
    camera: ride({ path: [[0.4, 0, 16], [0, 0, -4]], t1: 16, rig: 'walk', amount: 0.8, eye: 1.7, ahead: 30, fov: 50, hold: TORCH }),
    cast: [...COHORTS, ...NEAR_REEDS, ...FAR_BANK],
    fx: [
      fx('fire', [-3.1, 2.2, 8], { size: 0.55, width: 0.25, embers: 0.4, glow: 0.8 }),
      fx('fire', [3.3, 2.2, 3], { size: 0.55, width: 0.25, embers: 0.4, glow: 0.8 }),
      fx('fire', [-3.2, 2.2, -3], { size: 0.5, width: 0.25, embers: 0.3, glow: 0.8 }),
      fx('fire', [3.4, 2.2, -6.5], { size: 0.5, width: 0.25, embers: 0.3, glow: 0.8 }),
      fx('ripples', [0, 0, RIVER_Z], { size: 6, every: 2.2 }),
    ],
    captions: [
      title(0.6, 3.6, 'The Rubicon, January 49 BCE'),
      say(1.4, 6.6, "On a January night the Thirteenth Legion waits by a little stream at the edge of Caesar's province."),
      say(8.6, 6.4, 'Across that water lies Italy. A general who takes his army over the line becomes a public enemy.'),
    ],
    sources: ['Plutarch, Caesar 32', 'Suetonius, Caesar 31-32', 'Appian, Civil Wars 2.35'],
  }),

  stage('crossing', 19, {
    // the same walk, a moment later: the cohorts behind him melt away as he stops at the edge
    into: { kind: 'fade', dur: 0.8 },
    still: 11,
    set: NIGHT,
    // he stands at the edge a long moment, then steps down into the water and wades
    camera: {
      keys: [
        k(0, { pos: [0, 1.7, -4], look: [0, 1.45, -34], fov: 50 }),
        k(8.6, { pos: [0, 1.7, -6.4], look: [0, 0.5, -60], fov: 50 }, 'inOut'),
        k(9.5, { pos: [0.05, 1.56, -7.8], look: [0.2, 0.1, -60], fov: 50, roll: 1.4 }, 'in'),
        k(10.2, { pos: [0.1, 1.3, -9.0], look: [0.1, 0.3, -60], fov: 50, roll: -0.6 }, 'out'),
        k(19, { pos: [0, 1.3, -13.2], look: [0, 0.9, -60], fov: 50 }, 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1.4, hold: TORCH },
    },
    cast: [...NEAR_REEDS, ...FAR_BANK],
    fx: [
      fx('ripples', [0, 0, RIVER_Z], { size: 6, every: 2.2 }),
      fx('splash', [0.2, 0, -10.6], { size: 1.6, drops: 50 }, { from: 9.7 }),
      fx('ripples', [0.2, 0, -10.8], { size: 5, every: 1.0 }, { from: 9.9 }),
      fx('ripples', [-0.6, 0, -15.5], { size: 4, every: 1.4 }, { from: 11 }),
    ],
    captions: [
      quote(0.6, 7, 'If I hold back from this crossing, my friends, it will ruin me. If I cross, it will ruin everyone.', 'Caesar at the river as Appian tells it (Civil Wars 2.35)'),
      quote(8.2, 4.6, 'The die is cast.', 'Caesar, in Suetonius (Caesar 32); Plutarch has it in Greek, a line from the poet Menander'),
      say(13.2, 5.6, 'Plutarch says they march through the night. Before dawn Caesar holds Ariminum.'),
    ],
    sources: ['Suetonius, Caesar 31-32', 'Plutarch, Caesar 32 and Pompey 60', 'Appian, Civil Wars 2.35', 'Lucan, Civil War 1.183-227'],
  }),
];
