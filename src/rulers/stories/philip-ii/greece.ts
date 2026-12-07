import { army, fadeIn, fadeOut, fig, fx, globe, k, keys, pushIn, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { ALEXANDER, ATHENIAN, COMPANION, JOLT, land, PHILIP, STRUCK, THEBAN } from './look';
import { PELLA } from './army';

/**
 * 352 to 336: Thessaly, Olynthus and Thrace on the globe while Demosthenes warns Athens; then
 * Chaeronea, Alexander's charge, the Sacred Band dead in its ranks (told with restraint, as
 * Plutarch tells it) and the stone lion still over them; then Corinth, and the first of the army
 * over into Asia.
 */

const METHONE: Vec2 = [22.58, 40.46];
const CROCUS: Vec2 = [22.72, 39.2];
const OLYNTHUS: Vec2 = [23.35, 40.3];
const BYZANTIUM: Vec2 = [28.97, 41.01];
const CHAERONEA: Vec2 = [22.84, 38.5];
const ATHENS: Vec2 = [23.73, 37.97];
const CORINTH: Vec2 = [22.88, 37.91];
const SPARTA: Vec2 = [22.43, 37.07];
const ABYDOS: Vec2 = [26.41, 40.19];

// the charge: Alexander's horsemen come in from the right at the Theban line
const CHARGE = 4.6;
const HIT = 11;
// where the Theban line stands, and where the horsemen strike it
const LINE_X = -4.2;

// the lion is raised where the dead lay, as the scene turns from 338 to now
const LION = 10.4;

export const GREECE: readonly Scene[] = [
  globe('greece', 13.4, {
    chapter: 'Master of Greece',
    into: { kind: 'fade', dur: 1.2 },
    // out from Methone, where the last scene left him, in 354
    year: keys([0, -354], [1.4, -352], [4, -348], [8, -340], [11.6, -338]),
    // Rome before the Samnite wars: after them (the corpus folds 343 to 290 into one step) Rome
    // would hold Samnium in Philip's day, fifty years too soon
    roman: 'farming-soldier-350bce',
    // east with the road into Thrace and held there while Byzantium is named (a phone sees its name
    // whole), then back south-west to Chaeronea
    shots: [
      k(0, { at: [23, 39.8], d: 0.34 }),
      k(6.6, { at: [26.6, 40.2], d: 0.48 }, 'inOut'),
      k(10.2, { at: [26.6, 40.2], d: 0.48 }, 'inOut'),
      k(13.4, { at: [23.4, 38.9], d: 0.34 }, 'inOut'),
    ],
    routes: [
      { id: 'thessaly', path: [PELLA, [22.4, 40.0], CROCUS], from: 0.6, to: 2.4, ink: 'accent' },
      { id: 'chalcidice', path: [PELLA, OLYNTHUS], from: 3.6, to: 5, ink: 'accent' },
      { id: 'thrace', path: [PELLA, [25.4, 40.95], [27.3, 41.0], BYZANTIUM], from: 6.6, to: 9, ink: 'accent', dashed: true },
      { id: 'south', path: [PELLA, [22.4, 39.9], [22.55, 38.95], CHAERONEA], from: 10.4, to: 12.9, ink: 'accent' },
    ],
    marks: [
      { id: 'methone', at: METHONE, text: 'Methone, 354', glyph: 'siege', from: 0.3, to: 3.4 },
      { id: 'crocus', at: CROCUS, text: 'Crocus Field, 352', glyph: 'battle', from: 2.2 },
      { id: 'olynthus', at: OLYNTHUS, text: 'Olynthus, 348', glyph: 'siege', from: 4.8 },
      { id: 'byzantium', at: BYZANTIUM, text: 'Byzantium, 340', glyph: 'siege', from: 8.8 },
      { id: 'athens', at: ATHENS, text: 'Athens', glyph: 'city', from: 7 },
      { id: 'chaeronea', at: CHAERONEA, text: 'Chaeronea', glyph: 'battle', from: 12.6 },
    ],
    lit: [{ target: { polity: 'argead-macedon' }, from: 0, ink: 'accent' }],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'In 352 he wins Thessaly. In 348 Olynthus is betrayed to him; he razes it and sells its people.'),
      say(7.3, 5.9, 'At Athens Demosthenes warns for years against him, in speeches called the *Philippics*.'),
    ],
    still: 9.8,
    sources: ['Diodorus 16.34-35, 16.52-53 and 16.74-77', 'Demosthenes, Philippics 1-3 and Olynthiacs', 'Justin 8.2-3'],
  }),

  stage('chaeronea', 12.6, {
    into: STRUCK,
    set: land({ sky: { preset: 'afternoon', sun: { az: 40, el: 20 } }, weather: { kind: 'dust', amount: 0.3 }, far: [{ kind: 'hills', z: -260, h: 50, seed: 15 }, { kind: 'mountains', z: -2200, h: 700, seed: 7 }], light: { from: 'right' } }),
    // side on and low, as a die cuts a horseman: the Theban shields on the left, the charge
    // coming in from the right
    camera: { ...pushIn({ pos: [0.2, 1.25, 0.6], look: [-0.9, 1.45, -9], t1: 12.6, by: 0.06, fov: 40 }), shake: JOLT, keep: [6.6, 6.6] },
    cast: [
      // the Thebans, shields locked, facing the charge
      army(THEBAN, [LINE_X, 0, -9.6], 10, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.0, 1.2], face: 1, seed: 71, variants: [THEBAN, { kit: 'hoplite', v: { device: 'none' }, seed: 9 }, ATHENIAN] }),
      // Alexander at the head of the horsemen, riding at them
      fig(ALEXANDER, keys([0, [13, 0, -8.4]], [CHARGE, [13, 0, -8.4]], [HIT, [LINE_X + 3.4, 0, -8.4], 'out']), { face: -1, pose: keys([0, 'gallop'], [HIT - 0.4, 'rear']), motion: { kind: 'gallop', speed: 8 } }),
      ...[0, 1, 2].map((i) =>
        fig({ ...COMPANION, seed: 40 + i }, keys([0, [15.5 + i * 2.4, 0, -10.2 - i * 1.1]], [CHARGE + 0.3 + i * 0.3, [15.5 + i * 2.4, 0, -10.2 - i * 1.1]], [HIT + 0.3 + i * 0.4, [LINE_X + 6.2 + i * 2.2, 0, -10.2 - i * 1.1], 'out']), {
          face: -1,
          pose: 'gallop',
          motion: { kind: 'gallop', speed: 8 },
        }),
      ),
    ],
    fx: [fx('dust-cloud', keys<Vec3>([0, [15, 0, -10.6]], [CHARGE, [15, 0, -10.6]], [HIT + 1.4, [2, 0, -10.6], 'out']), { width: 9, size: 2, amount: 0.45, drift: -1 })],
    captions: [
      title(0.6, 3.4, 'Chaeronea, 338 BCE'),
      say(0.8, 5.4, 'Athens and Thebes stand together at last, and meet him at Chaeronea in Boeotia.'),
      say(6.4, 6.0, 'His son Alexander, eighteen, leads the left wing against the Thebans, and breaks them.'),
    ],
    still: 11.2,
    sources: ['Diodorus 16.85-86', 'Plutarch, Alexander 9.2-3 and Demosthenes 20', 'Polyaenus, Stratagems 4.2.2'],
  }),

  stage('sacred-band', 15.8, {
    into: { kind: 'fade', dur: 1.2 },
    // no far hills: with no ground under the dead their foot was a hard shelf across the coin;
    // the dead, the king and then the lion stand on the plain field, as a die would cut them
    set: land({ sky: { preset: 'dusk', sun: { az: 50, el: 4 } }, far: [], light: { from: 'right' } }, true),
    // over the dead to the king, low enough that each lies in profile, as on a frieze; then back
    // and up as the lion rises where they lay
    camera: {
      keys: [
        k(0, { pos: [0.1, 1.8, 1.6], look: [-0.9, 0.82, -6.4] }),
        k(LION - 0.8, { pos: [0, 1.75, 0.9], look: [-0.9, 0.87, -6.4] }, 'inOut'),
        // back and up as the dead go and the lion comes, so it arrives whole
        k(LION + 2.2, { pos: [0, 2.5, 5.8], look: [-0.6, 3.37, -5] }, 'inOut'),
        k(15.8, { pos: [0, 2.6, 6.6], look: [-0.6, 3.57, -5] }, 'inOut'),
      ],
      keep: [6.2, 6.2],
    },
    cast: [
      // the dead where they fell, rank behind rank, each under his shield, his spear across him.
      // fewer and larger than a real rank, so each one reads on a phone and none melts into the next
      army('philip-ii-fallen', [-2.8, 0, -6.4], 6, { kind: 'stand', h: 1.2, rows: 2, gap: [2.5, 1.6], jitter: 0.12, face: -1, seed: 81, variants: [{ kit: 'philip-ii-fallen', seed: 1 }, { kit: 'philip-ii-fallen', seed: 2 }, { kit: 'philip-ii-fallen', seed: 3 }], show: [k(0, 1), ...fadeOut(LION + 0.8, 1.2)] }),
      // the king, come to look, alone at the end of their rank (a Companion beside him stood half
      // off the coin's edge, a horse that seemed to dive into the ground). he kneels by them: the
      // kit has no weeping, and standing he had a hand on his hip, a swagger over the dead. a
      // little further in than when he stood, so the foot behind him clears the rim on a phone
      fig(PHILIP, [0.2, 0, -4.4], { face: -1, pose: 'kneel', show: [k(0, 1), ...fadeOut(LION + 0.4, 1)] }),
      // the lion over their grave, as it stands today
      fig('philip-ii-lion', [-0.6, 0, -5.4], { h: 6.4, show: [k(0, 0), ...fadeIn(LION + 0.6, 1.4)] }),
    ],
    captions: [
      say(0.6, 5.6, 'The Sacred Band dies where it stands. Seeing the dead, Plutarch says, Philip weeps.'),
      quote(6.4, 4.6, 'Perish those who suspect these men did or suffered anything shameful.', 'Philip, as Plutarch tells it (Pelopidas 18)'),
      say(11.2, 4.4, 'A stone lion is set over their grave. It still stands there.'),
    ],
    still: 8,
    sources: ['Plutarch, Pelopidas 18.5', 'Diodorus 16.86.5-6', 'Pausanias 9.40.10'],
  }),

  globe('corinth', 11.8, {
    into: { kind: 'fade', dur: 1 },
    year: keys([0, -337], [7, -336]),
    roman: 'farming-soldier-350bce',
    shots: [k(0, { at: [23.2, 38.6], d: 0.36 }), k(6.4, { at: [24.4, 39.4], d: 0.46 }, 'inOut'), k(11.8, { at: [25.4, 39.8], d: 0.5 }, 'inOut')],
    routes: [{ id: 'asia', path: [PELLA, [24.6, 40.9], [26.2, 40.45], ABYDOS, [27.6, 39.6]], from: 6.6, to: 11.2, ink: 'accent', dashed: true }],
    marks: [
      { id: 'corinth', at: CORINTH, text: 'Corinth', glyph: 'crown', from: 0.8 },
      { id: 'sparta', at: SPARTA, text: 'Sparta', glyph: 'dot', from: 6.4 },
      { id: 'abydos', at: ABYDOS, text: 'Into Asia, 336', glyph: 'ship', from: 10 },
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0, ink: 'accent' },
      { target: { polity: 'achaemenid' }, from: 7, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'At Corinth in 337 the Greek cities swear to keep the peace and follow him in a war on Persia.'),
      say(7.0, 4.6, 'Only Sparta stays out. In 336 his advance guard crosses into Asia.'),
    ],
    // the crossing drawn and Persia lit
    still: 10.6,
    sources: ['Diodorus 16.89 and 16.91.2', 'Justin 9.5', 'the oath of the League of Corinth (IG II² 236)'],
  }),
];
