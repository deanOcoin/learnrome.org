import { fig, fx, globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { courtier, emperorPanel, FACE, green, guard, PANEL_Z, wall } from './look';

/**
 * the last years: the monks and the silkworms, walked across the globe; his death in 565, lying in
 * state as the court poet Corippus saw him; and the coda, back at Ravenna, from his whole court in
 * to his face in the glass, where the story began.
 */

const SERINDA: Vec2 = [66.96, 39.65];
const CONSTANTINOPLE: Vec2 = [28.98, 41.01];

/**
 * a monk walking west across the globe's picture, high and on the right of it, so he never walks
 * through Persia or over the capital's name. the cut-outs keep their place on the screen, not on
 * the map, and a phone's picture is scaled differently from a desktop's; with the shot set north
 * and close (see silk) a phone has them on the steppe road above the Caspian and a desktop on the
 * steppe just north of it
 */
function monk(seed: number, x0: number, x1: number, y: number): ReturnType<typeof fig> {
  return fig({ kit: 'monk', seed }, keys<Vec3>([0, [x0, y, 0]], [14, [x1, y, 0], 'linear']), { h: 1.6, face: -1, pose: 'walk', motion: { kind: 'walk', speed: 1 } });
}

export const END: readonly Scene[] = [
  globe('silk', 14, {
    chapter: 'The last years',
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 552], [10, 553]),
    roman: 'justinian-527ce',
    shots: [k(0, { at: [58, 47.5], d: 0.81 }), k(14, { at: [41.5, 47.5], d: 0.73 }, 'inOut')],
    // Procopius gives no road; a dashed line north of Persia, the way the Sogdians came in 568
    routes: [{ id: 'silk', path: [SERINDA, [58, 43.5], [51.5, 46.9], [46, 46.3], [41.7, 42.1], [36.3, 41.6], CONSTANTINOPLE], from: 1.6, to: 13, ink: 'accent', dashed: true }],
    marks: [
      { id: 'serinda', at: SERINDA, text: 'Serinda?', glyph: 'dot', from: 0.8 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'city', from: 9 },
    ],
    lit: [{ target: { polity: 'sasanian' }, from: 4, ink: 'rival' }],
    names: 'story',
    over: [monk(81, 3.0, 1.5, 3.2), monk(82, 3.9, 2.4, 3.12)],
    captions: [
      say(0.6, 6.4, 'About 552, Procopius says, monks back from a land called Serinda offer him the secret of silk.'),
      say(7.2, 6.7, 'They bring back silkworm eggs, and the empire begins to raise its own silk, so as not to buy from Persia.'),
    ],
    still: 10,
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
      say(0.8, 6, 'Theodora dies in 548. He rules on alone, and dies in November 565, past eighty.'),
      say(7.2, 5.6, 'He is often called the last emperor whose mother tongue was Latin.'),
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
      say(0.8, 6.8, 'Three years after he dies, the Lombards cross into Italy. Ravenna holds out for the emperors until 751.'),
      say(7.9, 6.4, 'His statues and his palace are gone. This picture, in Ravenna, is the face we know him by.'),
    ],
    still: 6,
    sources: ['Paul the Deacon, History of the Lombards 2.7-9', 'the mosaic of Justinian in San Vitale, Ravenna'],
  }),
];
