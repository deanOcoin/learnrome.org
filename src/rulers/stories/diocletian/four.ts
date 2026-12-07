import { globe, k, keys, say, stage, view } from '../../../stage/dsl';
import type { ArtRef, FxSpec, Scene, Vec2, Vec3 } from '../../../stage/script';
import { COIN_CONSTANTIUS, COIN_DIOCLETIAN, COIN_GALERIUS, COIN_MAXIMIAN, draft, onMap, opts, sheet } from './look';

/**
 * the device itself: the empire surveyed on a sheet and cut in four, a dashed centre line for
 * each colleague he takes, a portrait struck with the compass in each quarter, all four alike; then
 * the globe, where the four sit near the frontiers and the system wins its wars.
 */

// the survey stands 11 m tall on the sheet, its foot's middle here
const FOOT: Vec3 = [0, 0.6, -16];
const H = 11;
const MID: Vec3 = [0, FOOT[1] + H / 2, FOOT[2]];

/** a portrait struck round its rim with the compass, in the quarter it belongs to */
function struck(coin: ArtRef, lon: number, lat: number, h: number, from: number): FxSpec {
  return draft('coin', onMap(FOOT, H, lon, lat, 0.06), { h, mode: 'radial', opts: opts(coin.v ?? {}), dur: 1.8, from, ghost: 0, band: 0.05 });
}

const TRIER: Vec2 = [6.64, 49.75];
const MILAN: Vec2 = [9.19, 45.46];
const SIRMIUM: Vec2 = [19.61, 44.97];
const NICOMEDIA: Vec2 = [29.92, 40.77];
const GESORIACUM: Vec2 = [1.61, 50.73];
const LONDINIUM: Vec2 = [-0.09, 51.51];
const ANTIOCH: Vec2 = [36.16, 36.2];
const ALEXANDRIA: Vec2 = [29.92, 31.2];
const SATALA: Vec2 = [39.66, 40.0];

export const FOUR: readonly Scene[] = [
  stage('four', 19.6, {
    chapter: 'Four emperors',
    into: { kind: 'wipe', dur: 1.2 },
    set: sheet(),
    // the survey high in the frame, clear of the captions below it
    camera: { keys: [k(0, view([0.3, MID[1] - 0.9, 4.4], [0, MID[1] - 0.9, MID[2]], 40)), k(19.6, view([-0.2, MID[1] - 0.8, 3.2], [0, MID[1] - 0.8, MID[2]], 40), 'inOut')], keep: [15, 14] },
    fx: [
      // the survey of the empire he takes over, drawn up first (as an effect: a cut-out would lie
      // over every effect, however near)
      draft('diocletian-map', FOOT, { h: H, mode: 'right', dur: 2.6, ghost: 0.25 }),
      // his own head first, in the east; his colleague's in the west as the first line is drawn
      struck(COIN_DIOCLETIAN, 39.8, 28.6, 2.5, 1.6),
      draft('diocletian-map', [FOOT[0], FOOT[1], FOOT[2] + 0.03], { h: H, mode: 'down', opts: 'layer=quarters,part=v', dur: 2.4, from: 3.4, ghost: 0 }),
      struck(COIN_MAXIMIAN, -6.4, 29.2, 2.5, 5),
      // 293: the second line, and a Caesar under each Augustus
      draft('diocletian-map', [FOOT[0], FOOT[1], FOOT[2] + 0.04], { h: H, mode: 'right', opts: 'layer=quarters,part=h', dur: 2.4, from: 8.2, ghost: 0 }),
      struck(COIN_CONSTANTIUS, -6.8, 47.6, 2.1, 10.2),
      struck(COIN_GALERIUS, 38.6, 52.2, 2.1, 11.4),
    ],
    captions: [
      say(0.6, 6.8, 'One man can’t hold the Rhine and the Euphrates at once. In 286 he makes his comrade Maximian co-emperor.'),
      say(7.7, 6.8, 'In 293 each takes a junior emperor, a Caesar, as his heir: Constantius in the west, Galerius in the east.'),
      say(14.7, 4.8, 'He rules as Jovius, for Jupiter; Maximian as Herculius, for Hercules.'),
    ],
    still: 15.6,
    sources: ['Aurelius Victor, On the Caesars 39', 'Eutropius 9.22', 'Lactantius, On the Deaths of the Persecutors 7-8', 'Panegyrici Latini 10 (2) and 11 (3)'],
  }),

  globe('world', 19.4, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 293], [7.2, 296], [9.8, 298]),
    roman: keys([0, 'tetrarchy-293ce'], [13, 'galerius-mesopotamia-298ce']),
    shots: [k(0, { at: [17, 44], d: 1.15 }), k(8, { at: [15, 44], d: 1.15 }, 'inOut'), k(19.4, { at: [34.5, 37.6], d: 0.9 }, 'inOut')],
    routes: [
      { id: 'britain', path: [GESORIACUM, LONDINIUM], from: 7.2, to: 8.4, ink: 'rome' },
      { id: 'egypt', path: [ANTIOCH, [34.8, 32.1], [32.3, 31.1], ALEXANDRIA], from: 9, to: 11, ink: 'rome' },
      { id: 'persia', path: [ANTIOCH, [38.3, 37.1], SATALA], from: 13.2, to: 15.2, ink: 'rome' },
    ],
    marks: [
      // the west's names go before the camera leaves them, so a phone never shows them cut
      { id: 'trier', at: TRIER, text: 'Trier', glyph: 'crown', from: 1, to: 13.4 },
      { id: 'milan', at: MILAN, text: 'Milan', glyph: 'crown', from: 2, to: 13.4 },
      { id: 'sirmium', at: SIRMIUM, text: 'Sirmium', glyph: 'crown', from: 3 },
      { id: 'nicomedia', at: NICOMEDIA, text: 'Nicomedia', glyph: 'crown', from: 4 },
      { id: 'london', at: LONDINIUM, text: 'Britain, 296', glyph: 'ship', from: 8.2, to: 13.4 },
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'siege', from: 10.8 },
      { id: 'satala', at: SATALA, text: 'Persia beaten, 298', glyph: 'battle', from: 15 },
      // the five regions east of the upper Tigris, where no region of the app's map lies: a mark
      { id: 'tigris', at: [42.4, 37.9], text: 'Beyond the Tigris', glyph: 'dot', from: 15.8 },
    ],
    names: 'story',
    captions: [
      say(0.4, 6.8, 'Their courts face the frontiers: Trier the Rhine, Milan the Alps, Sirmium the Danube, Nicomedia the east.'),
      say(7.2, 5.8, 'For a while it works. Britain is won back in 296, and Alexandria after an eight-month siege.'),
      say(13.2, 6, 'In 298 Galerius routs the Persian king, and the peace gives Rome five lands beyond the Tigris.'),
    ],
    still: 17,
    sources: ['Aurelius Victor, On the Caesars 39', 'Eutropius 9.22-25', 'Petrus Patricius, fragment 14 (the peace of 299)', 'the Arras medallion (Constantius at London, 296)'],
  }),
];
