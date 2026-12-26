import { aside, dolly, fig, fx, globe, k, keys, say, stage } from '../../../stage/dsl';
import type { ArtRef, CastSpec, Scene, Vec3 } from '../../../stage/script';
import { ACTIUM, ALEXANDRIA, band, CLEO_SEATED, PELUSIUM, ROME, wall } from './look';

/**
 * 32 and 31: the war declared on her alone, the summer bottled up at Actium, and the breakout as
 * the app tells it. on the wall, a sea battle in registers as Egyptian painters drew one: her
 * squadron under sail running through, Antony's heavy ships in line above, Agrippa's light ones
 * against them.
 */

const BRUNDISIUM: readonly [number, number] = [17.94, 40.64];

// her ships run to the right under sail, through the gap
const RUN = 15.2;
function sailing(x: number, y: number, z: number, h: number, seed: number, speed: number): CastSpec {
  return fig({ kit: 'trireme', v: { sail: true }, seed }, keys<Vec3>([0, [x, y, z]], [RUN, [x + speed * RUN, y, z], 'linear']), { h, pose: 'row', flat: true });
}

// the upper register's two lines, bow to bow in the middle of the wall: Antony's heavy ships
// from the left, Agrippa's lighter ones from the right
const ANTONY_LINE = [-38, -19, 0];
const AGRIPPA_LINE = [17, 32.5];
// and the fighting men on their decks, facing the other line
const MARINE: ArtRef = { kit: 'legionary', v: { era: 'republic' } };
const MARINES: CastSpec[] = [
  ...ANTONY_LINE.flatMap((x, i) => [-5, -2.5, 0, 2.5, 5].map((dx, j) => fig({ ...MARINE, seed: 30 + i * 5 + j }, [x + dx, 6.95, -4.52], { h: 1.9, pose: 'fight', flat: true }))),
  ...AGRIPPA_LINE.flatMap((x, i) => [-3.5, 0, 3.5].map((dx, j) => fig({ ...MARINE, seed: 50 + i * 3 + j }, [x + dx, 6.5, -4.47], { h: 1.8, pose: 'fight', face: -1, flat: true }))),
];

export const ACTIUM_SCENES: readonly Scene[] = [
  globe('actium', 11.4, {
    chapter: 'Actium',
    into: { kind: 'fade', dur: 1 },
    year: keys([0, -32], [5, -31]),
    roman: 'will-seized-32bce',
    shots: [k(0, { at: [17.5, 39.8], d: 0.5 }), k(5.4, { at: [20.6, 38.9], d: 0.16 }, 'inOut'), k(11.4, { at: [20.9, 38.7], d: 0.12 }, 'inOut')],
    routes: [
      { id: 'octavian', path: [BRUNDISIUM, [19.4, 39.6], [20.72, 39.05]], from: 1.6, to: 4.6, ink: 'rome' },
      { id: 'agrippa', path: [[19.6, 37.6], [21.7, 36.82]], from: 2.4, to: 5, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 0.3, to: 5 },
      { id: 'methone', at: [21.7, 36.82], text: 'Methone', glyph: 'dot', from: 4.4 },
      { id: 'actium', at: ACTIUM, text: 'Actium', glyph: 'battle', from: 4.8 },
    ],
    still: 9.4,
    names: 'story',
    captions: [
      say(0.6, 3.9, 'Rome declares war in 32. Only Cleopatra is named.'),
      say(4.9, 6, "Antony's fleet is trapped at Actium all summer. His crews go hungry and dwindle."),
    ],
    sources: ['Cassius Dio 50.4-15', 'Plutarch, Antony 60-63', 'Augustus, Res Gestae 25'],
  }),

  stage('sails', 15.2, {
    into: { kind: 'wipe', dur: 1 },
    set: wall(),
    camera: { ...dolly({ from: [-6, 4.4, 15], to: [5, 4.4, 15], look: [[-6, 4.4, -3.5], [5, 4.4, -3.5]], t1: 15.2, fov: 40, ease: 'inOut' }), keep: [12, 10.6] },
    cast: [
      // the lower register: her squadron under sail running for the open sea, her own ship among
      // them under the purple sail Pliny says she came to Actium with, and left it with. the water
      // lies behind the hulls, so each ship sits on it whole, as the painters drew boats
      ...band('water', 1.3, -2.95, -40, 60, 1),
      // hers in front, the others close behind her stern and bow: three sails in view at once
      sailing(-19.5, 0.6, -2.82, 4.2, 1, 1.3),
      fig({ kit: 'barge' }, keys<Vec3>([0, [-10.5, 0.55, -2.75]], [RUN, [-10.5 + 1.3 * RUN, 0.55, -2.75], 'linear']), { h: 5, pose: 'row', flat: true }),
      // and the queen under its canopy, placed as on the Cydnus barge, scaled to this smaller hull
      fig(CLEO_SEATED, keys<Vec3>([0, [-13.6, 1.65, -2.7]], [RUN, [-13.6 + 1.3 * RUN, 1.65, -2.7], 'linear']), { pose: 'sit', h: 1.22, flat: true }),
      sailing(-0.5, 0.6, -2.85, 4.2, 3, 1.3),
      sailing(10.5, 0.6, -2.88, 4.2, 4, 1.3),
      // the upper register: Antony's heavy ships in line from the left, Agrippa's lighter galleys
      // coming at them from the right, the two lines meeting in the middle of the wall (galleys
      // without sails: no corvus, which belongs to the Punic wars)
      ...band('blocks', 5.4, -4.6, -40, 60, 0.35),
      ...band('water', 6.2, -4.6, -40, 60, 0.8),
      ...ANTONY_LINE.map((x, i) => fig({ kit: 'trireme', v: { sail: false }, seed: 10 + i }, [x, 5.45, -4.5], { h: 6, pose: 'row', flat: true })),
      ...AGRIPPA_LINE.map((x, i) => fig({ kit: 'liburnian', v: { sail: false }, seed: 20 + i }, [x, 5.5, -4.45], { h: 4.4, face: -1, pose: 'row', flat: true })),
      // the legionaries on their decks, as Medinet Habu crowds its ships with fighters: Antony's
      // heavy ships carry more of them (Plutarch, Antony 64.1)
      ...MARINES,
      ...band('sky', 10.6, -4.6, -40, 60, 0.45),
    ],
    fx: [
      // volleys across the gap between the two lines
      fx('arrows', [0, 0, 0], { from: [-4, 8.7, -4.5], to: [12, 8.4, -4.45], n: 12, spread: 6, flight: 1.4, height: 2, every: 2.2, volleys: 4 }),
      fx('arrows', [0, 0, 0], { from: [18, 8.7, -4.45], to: [2, 8.4, -4.5], n: 10, spread: 6, flight: 1.4, height: 2, every: 2.6, volleys: 3 }, { from: 1 }),
    ],
    captions: [
      say(0.8, 6.8, 'Her sixty ships hoist sail on 2 September 31 and break through. They steer for Egypt.'),
      aside(8.2, 6.9, 'If it was panic, as Rome says, why bring sails? Ships expecting to stay and fight leave them ashore.'),
    ],
    still: 9,
    sources: ['Plutarch, Antony 64-68', 'Cassius Dio 50.31-35', 'Pliny the Elder, Natural History 19.22', 'Adrian Goldsworthy, Antony and Cleopatra (2010)'],
  }),
  globe('flight', 13.8, {
    into: { kind: 'fade', dur: 1 },
    year: keys([0, -31], [6.6, -30]),
    roman: 'actium-31bce',
    shots: [k(0, { at: [21.2, 37.6], d: 0.3 }), k(6.4, { at: [26.5, 34.2], d: 0.6 }, 'inOut'), k(13.8, { at: [30.2, 33.4], d: 0.56 }, 'inOut')],
    routes: [
      { id: 'flight', path: [ACTIUM, [20.6, 37.6], [21.9, 36.2], [23.3, 35.6], [27, 33.6], ALEXANDRIA], from: 0.4, to: 4.6, ink: 'accent', dashed: true },
      { id: 'octavian', path: [[26.6, 38.4], [33.2, 36.6], [36.2, 36.2], [35.9, 33.9], [34.8, 32.1], PELUSIUM, ALEXANDRIA], from: 6.8, to: 12.4, ink: 'rome' },
      { id: 'gallus', path: [[22.9, 32.8], [27.25, 31.35], ALEXANDRIA], from: 8.4, to: 12.4, ink: 'rome' },
    ],
    marks: [
      { id: 'actium', at: ACTIUM, text: 'Actium', glyph: 'battle', from: 0 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'crown', from: 3.8 },
      { id: 'pelusium', at: PELUSIUM, text: 'Pelusium', glyph: 'dot', from: 11 },
    ],
    still: 11.8,
    names: 'story',
    captions: [
      say(0.6, 5.9, 'Antony sails after her. All nineteen of his legions surrender without a fight.'),
      say(6.9, 6.7, 'In 30 Octavian advances on Egypt through Syria. The east changes sides as he approaches.'),
    ],
    sources: ['Plutarch, Antony 68-74', 'Cassius Dio 51.5-10', 'Josephus, Jewish Antiquities 15.187-201'],
  }),
];
