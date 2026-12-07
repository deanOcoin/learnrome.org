import { aside, dolly, fig, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { MarkSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { ALEXANDER_CHLAMYS, vase } from './look';
import { ALEXANDRIA, ANCYRA, CILICIAN_GATES, GAZA, GORDION, ISSUS, MARATHUS, MEMPHIS, PARAETONIUM, PELUSIUM, SIDON, SIWA, TARSUS, TYRE } from './look';

/**
 * the end of act 2, Egypt (332 to 331 BCE): Gaza, Memphis, Siwa on the globe, and Alexandria marked
 * out in barley meal. act2.ts spreads these in last, so the act stays one array for index.ts
 */

const FADE = { kind: 'fade', dur: 1.2 } as const;
const mark = (id: string, at: Vec2, glyph: MarkSpec['glyph'], from: number, text?: string): MarkSpec => ({ id, at, glyph, from, text: text ?? id[0].toUpperCase() + id.slice(1) });

export const ACT2B: readonly Scene[] = [
  globe('egypt', 19.2, {
    into: FADE,
    still: 17.4,
    year: keys([0, -332], [12, -331]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [34.2, 36.2], d: 0.55 }), k(6.6, { at: [32.4, 31.6], d: 0.5 }, 'inOut'), k(19.2, { at: [29.4, 30.6], d: 0.48 }, 'inOut')],
    routes: [
      // the march he has made, drawn quickly, then the new one
      { id: 'south-333', path: [GORDION, ANCYRA, CILICIAN_GATES, TARSUS, ISSUS], from: 0.4, to: 2.4, ink: 'accent' },
      { id: 'levant-332', path: [ISSUS, MARATHUS, SIDON, TYRE, GAZA, PELUSIUM, MEMPHIS], from: 2.4, to: 7, ink: 'accent' },
      { id: 'siwa-331', path: [MEMPHIS, ALEXANDRIA, PARAETONIUM, SIWA], from: 7.4, to: 11.6, ink: 'accent', dashed: true },
    ],
    marks: [
      mark('issus', ISSUS, 'battle', 2.4, 'Issus, 333'),
      mark('tyre', TYRE, 'siege', 4.3, 'Tyre, 332'),
      mark('gaza', GAZA, 'siege', 5.3),
      mark('memphis', MEMPHIS, 'crown', 7),
      mark('alexandria', ALEXANDRIA, 'founding', 8.5, 'Alexandria, 331'),
      mark('siwa', SIWA, 'dot', 11.6),
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0.4, ink: 'accent' },
      { target: { polity: 'achaemenid' }, from: 0, to: 6, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'Gaza holds out two months. Egypt, which hates its Persian masters, opens to him without a fight.'),
      say(7.4, 6, 'At Siwa, by the official account, the priest of Amun greets him as the son of the god.'),
      aside(13.8, 5.2, 'Ptolemy says two snakes guide them on the way. Aristobulus says two ravens.'),
    ],
    sources: ['Arrian, Anabasis 2.26-3.4 (3.3.5-6 for the snakes and ravens)', 'Diodorus 17.48-51', 'Plutarch, Alexander 26-27', 'Curtius 4.6-7'],
  }),

  stage('alexandria', 15, {
    still: 11.5,
    set: vase(),
    camera: { ...dolly({ from: [-3.4, 1.5, 8], to: [0.6, 1.6, 7.8], look: [[-2.4, 1.3, 0], [0.6, 1.4, 0]], t1: 15, fov: 36 }), keep: [6.4, 3.6] },
    cast: [
      fig(ALEXANDER_CHLAMYS, [-2.6, 0, 0], { pose: 'point' }),
      // Deinocrates, his architect
      fig({ kit: 'scholar', seed: 14 }, [-1.4, 0, -0.1]),
      fig({ kit: 'crowd-person', seed: 5 }, [0.5, 0, 0], { pose: 'kneel' }),
      fig({ kit: 'crowd-person', seed: 6 }, [2.4, 0, -0.1], { pose: 'kneel' }),
      // the line of the walls, in barley meal
      fig('alexander-1-meal', [0.6, 0, 0.3], { h: 0.15, flat: true }),
      fig('alexander-1-birds', keys<Vec3>([6, [8.4, 3.4, 0.1]], [9.6, [1.8, 0.5, 0.25], 'out']), { pose: 'fly', h: 1, from: 6, to: 9.6 }),
      fig('alexander-1-birds', [1.6, 0, 0.25], { pose: 'peck', h: 1, from: 9.6 }),
      fig('tree-palm', [4.1, 0, -0.8], { h: 4 }),
    ],
    captions: [
      title(0.6, 3.5, 'Alexandria, 331 BCE'),
      say(1.2, 6.8, 'West of the Nile he marks out a city. Short of chalk, the builders mark its lines in barley meal.'),
      say(8.4, 6.2, 'Birds eat it. The seers, Plutarch says, read it as a city that will feed many peoples.'),
    ],
    sources: ['Arrian, Anabasis 3.1.5-3.2.2', 'Plutarch, Alexander 26.3-10', 'Strabo 17.1.6'],
  }),
];
