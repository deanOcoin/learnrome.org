import { fig, fx, globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2 } from '../../../stage/script';
import { courtier, emperorPanel, FACE, green, guard, PANEL_Z, wall } from './look';

/**
 * the last years: the silkworms' road from Serinda, drawn across the globe; his death in 565, lying in
 * state as the court poet Corippus saw him; and the coda, back at Ravenna, from his whole court in
 * to his face in the glass, where the story began.
 */

const SERINDA: Vec2 = [66.96, 39.65];
const CONSTANTINOPLE: Vec2 = [28.98, 41.01];

export const END: readonly Scene[] = [
  globe('silk', 14, {
    chapter: 'The last years',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 552], [10, 553]),
    roman: 'justinian-527ce',
    // the journey is the line: the view goes west with it, from Serinda over the steppe to the
    // capital, and stands back at the end to take in Persia, the road it went round. (the monks
    // were once walked over the map as cut-outs, but a cut-out keeps its place on the screen, not
    // on the map: on a phone they crossed the Caspian)
    shots: [k(0, { at: [63.5, 42], d: 0.46 }), k(6.6, { at: [49, 44], d: 0.56 }, 'inOut'), k(12, { at: [39.5, 40.5], d: 0.66 }, 'inOut'), k(14, { at: [39, 40.5], d: 0.66 }, 'inOut')],
    // Procopius gives no road; a dashed line north of Persia, the way the Sogdians came in 568
    // north of the Caspian and of the Caucasus, to the Black Sea's north-east shore and on by sea.
    // it used to come down to the coast through Lazica, which the globe draws with Persia in these
    // years (the two empires were fighting over it): a road across Persia's colour under 'so as not
    // to buy from Persia'
    routes: [{ id: 'silk', path: [SERINDA, [58, 43.5], [51.5, 46.9], [46, 46.3], [39, 44.6], [36.3, 41.6], CONSTANTINOPLE], from: 1.6, to: 10.6, ink: 'accent', dashed: true }],
    marks: [
      { id: 'serinda', at: SERINDA, text: 'Serinda?', glyph: 'dot', from: 0.8 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'city', from: 10.2 },
    ],
    lit: [{ target: { polity: 'sasanian' }, from: 7.2, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'Around 552, Procopius says, monks return from a land called Serinda. They offer him the secret of silk.'),
      say(7.2, 6.7, 'With the silkworm eggs they bring back, the empire starts making its own silk to avoid buying from Persia.'),
    ],
    // the road whole, the capital named and Persia lit, before the next scene starts to arrive
    still: 12,
    sources: ['Procopius, Wars 8.17.1-8', 'Menander Protector, fragment 10, on the Sogdians’ embassy of 568'],
  }),

  stage('death', 13.4, {
    into: { kind: 'fade', dur: 1.4 },
    set: wall(),
    // wide enough that an upright phone keeps both lamps by the bier, not the bier alone on gold
    camera: { keys: [k(0, view([0, 1.0, -3.5], [0, 0.95, -8.6], 36)), k(13.4, view([0, 1.0, -4.2], [0, 0.92, -8.6], 36), 'inOut')], keep: [3.0, 1.6] },
    cast: [
      // the old emperor on his bier under the pall, the court standing by
      fig({ kit: 'bier', v: { body: true, poles: false } }, [0, 0, -8.4], { h: 1.3, flat: true }),
      // the lamps close by the bier's ends, inside what an upright phone keeps
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn' }, [-1.1, 0, -8.6], { h: 1.9, flat: true }),
      fig({ kit: 'lampstand', v: { kind: 'candelabrum' }, pose: 'burn', seed: 2 }, [1.1, 0, -8.6], { h: 1.9, flat: true }),
      fig(guard(18), [-2.42, 0, -9.0], { flat: true }),
      fig(courtier(29), [-1.78, 0, -8.8], { flat: true }),
      fig(courtier(30, 'codex'), [1.78, 0, -8.8], { flat: true }),
      fig(guard(19, 'red'), [2.42, 0, -9.0], { flat: true }),
      ...green(-9.3),
    ],
    fx: [
      fx('glow', [-1.1, 1.8, -8.6], { size: 1.8, colour: 'fire', strength: 0.55, flicker: 0.3 }),
      fx('glow', [1.1, 1.8, -8.6], { size: 1.8, colour: 'fire', strength: 0.55, flicker: 0.3 }),
    ],
    captions: [
      say(0.8, 6, 'Theodora dies in 548. Justinian reigns alone until his death in November 565, past eighty.'),
      say(7.2, 5.6, "He's often called the last emperor to speak Latin as his first language."),
    ],
    still: 9,
    sources: ['Corippus, In Praise of Justin II 1.272-293', 'Theophanes, Chronicle, AM 6040, for Theodora’s death', 'Justinian, Novel 7.1, on Latin as the language of his fathers'],
  }),

  stage('coda', 14.4, {
    into: { kind: 'fade', dur: 1.6 },
    set: wall(),
    // the hook again, the other way: from the whole court in to his face
    camera: {
      keys: [k(0, view([-0.45, 1.0, PANEL_Z + 4.8], [-0.45, 0.98, PANEL_Z], 36)), k(14.4, view([-0.35, FACE, PANEL_Z + 2.0], [-0.35, FACE - 0.02, PANEL_Z], 30), 'inOut')],
      keep: [0.8, 1],
    },
    cast: emperorPanel(),
    captions: [
      say(0.8, 6.8, 'Three years later the Lombards enter Italy. Ravenna holds out for the emperors until 751.'),
      say(7.9, 6.4, 'His statues are gone, his palace too. We know his face from these bits of glass in Ravenna.'),
    ],
    still: 6,
    sources: ['Paul the Deacon, History of the Lombards 2.7-9', 'the mosaic of Justinian in San Vitale, Ravenna'],
  }),
];
