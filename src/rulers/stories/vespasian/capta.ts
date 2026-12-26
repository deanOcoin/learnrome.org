import { fig, globe, k, pushIn, say, stage } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { FIELD, IMPERATOR, JOLT, legend } from './look';

/**
 * 70 and 71: the siege his son ran (Titus has his own story, so this is the globe's beat and a
 * line), the Temple burned, the dead as Josephus counts them beside what historians make of it;
 * then the coin the victory was struck on for years: Judaea mourning under her palm.
 */

const ALEXANDRIA: Vec2 = [29.92, 31.2];
const CAESAREA: Vec2 = [34.89, 32.5];
const JERUSALEM: Vec2 = [35.23, 31.78];

// the reverse of 71: its legend's arc runs round MID, and the camera looks a little lower, at the
// middle of everything struck from the legend's top to the SC under the ground line
const MID = 1.85;
const AIM = MID - 0.3;

export const CAPTA: readonly Scene[] = [
  globe('jerusalem', 14.2, {
    chapter: 'Judaea taken',
    into: { kind: 'fade', dur: 1.2 },
    year: 70,
    roman: 'jerusalem-70ce',
    shots: [k(0, { at: [32.6, 31.6], d: 0.42 }), k(14.2, { at: [35.1, 31.85], d: 0.15 }, 'inOut')],
    routes: [{ id: 'titus', path: [ALEXANDRIA, [32.55, 31.04], [34.45, 31.5], CAESAREA, JERUSALEM], from: 0.8, to: 5.6, ink: 'rome' }],
    marks: [{ id: 'jerusalem', at: JERUSALEM, text: 'Jerusalem', glyph: 'siege', from: 5.2 }],
    lit: [{ target: { region: 'judaea' }, from: 5.4, ink: 'rival', pulse: true }],
    names: 'story',
    captions: [
      say(0.6, 6, 'His son Titus takes over the war and surrounds Jerusalem in the spring of 70.'),
      say(7, 7, "In August the Temple burns. Josephus counts 1,100,000 dead. Historians put the city's population far lower."),
    ],
    still: 11,
    sources: ['Josephus, Jewish War 5-6 (the dead: 6.420)', 'Tacitus, Histories 5.1-13', 'Suetonius, Titus 5', 'Cassius Dio 66.4-7'],
  }),

  stage('capta', 13.8, {
    into: { kind: 'turn', dur: 1.3 },
    set: FIELD,
    // the sestertius of 71: the emperor in armour, the palm, and Judaea mourning beneath it
    camera: { ...pushIn({ pos: [0, AIM, 0.9], look: [0, AIM, -6.2], t1: 13.8, by: 0.05, fov: 40 }), shake: JOLT, keep: [5.4, 5.4] },
    cast: [
      // the die's figures as large as its field allows: the emperor nearly as tall as the palm,
      // Judaea under its fronds
      fig('tree-palm', [0.1, 0, -6.4], { h: 3.45 }),
      fig(IMPERATOR, [-1.12, 0, -6.1], { face: 1, h: 3.0 }),
      fig('vespasian-mourner', [1.02, 0, -6.1], { h: 2.05 }),
      legend('iudaea-capta', [0, MID, -6.3], 3.85, 'split'),
      legend('sc', [0, -0.3, -6.2], 0.75, 'line'),
    ],
    captions: [
      say(0.8, 5.6, "In 71 father and son ride through Rome in triumph, bringing the Temple's treasures."),
      say(6.8, 6.6, 'Look at the coins. On one after another a woman mourns under a palm beside the words *Iudaea capta*.'),
    ],
    still: 8,
    sources: ['Josephus, Jewish War 7.123-157', 'Suetonius, Vespasian 8', 'the IVDAEA CAPTA sestertii of 71 (Roman Imperial Coinage II, Vespasian)', 'Cassius Dio 66.7'],
  }),
];

