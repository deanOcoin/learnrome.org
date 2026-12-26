import { fig, fx, globe, k, keys, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec3 } from '../../../stage/script';
import { AURELIAN, BYZANTIUM, FIELD, SIRMIUM, struck } from './look';

const CAENOPHRURIUM: readonly [number, number] = [27.9, 41.2];

/**
 * 275: on the road to a Persian war, the secretary's forged list, read in first person by one of
 * the officers named on it; the murder told and not drawn past the moment the swords come out;
 * and the god's coin struck after.
 */

const OFFICER_A: ArtRef = { kit: 'general', v: { helmet: true, beard: 'short' }, seed: 61 };
const OFFICER_B: ArtRef = { kit: 'general', v: { helmet: true, beard: 'full' }, seed: 63 };
const OFFICER_C: ArtRef = { kit: 'general', v: { helmet: false, beard: 'short' }, seed: 65 };

/** an officer walking in on the emperor from `from` to `to`, drawing his sword as he stops */
function closing(art: ArtRef, from: Vec3, to: Vec3, t0: number, t1: number) {
  const face: 1 | -1 = to[0] >= from[0] ? 1 : -1;
  return fig(art, keys<Vec3>([0, from], [t0, from], [t1, to, 'inOut']), {
    pose: keys<string>([0, 'stand'], [t0, 'walk'], [t1, 'stand'], [t1 + 0.5, 'fight']),
    motion: { kind: 'walk', speed: 0.9 },
    face,
    h: 2.2,
  });
}

export const END: readonly Scene[] = [
  globe('thrace', 8.6, {
    chapter: 'The forged list',
    into: { kind: 'fade', dur: 1.2 },
    year: 275,
    roman: 'aurelian-270ce',
    shots: [k(0, { at: [22.4, 43.2], d: 0.52 }), k(8.6, { at: [26.6, 41.6], d: 0.34 }, 'inOut')],
    routes: [{ id: 'march', path: [SIRMIUM, [21.9, 43.32], [23.32, 42.7], [24.75, 42.15], [26.55, 41.68], CAENOPHRURIUM], from: 0.8, to: 6.6, ink: 'rome' }],
    marks: [
      { id: 'byzantium', at: BYZANTIUM, text: 'Byzantium', glyph: 'city', from: 4.6 },
      { id: 'caenophrurium', at: CAENOPHRURIUM, text: 'Caenophrurium', glyph: 'death', from: 6.6 },
    ],
    names: 'story',
    captions: [say(0.6, 6.8, 'In 275 he sets off east again to fight Persia. In Thrace he makes camp just short of Byzantium.')],
    still: 7,
    sources: ['Zosimus 1.62', 'Historia Augusta, Aurelian 35.4-5', 'Eutropius 9.15', 'Aurelius Victor, On the Caesars 35.8'],
  }),

  stage('list', 15.4, {
    // out of the coin: night in the officers' tent, in first person, the list in your hands by
    // the lamp, the secretary who brought it watching you read
    style: 'cinema',
    into: { kind: 'dip', dur: 1.2 },
    set: { sky: { preset: 'interior' }, ground: { kind: 'floor', tint: 'umber' }, fog: { density: 0.55 }, light: { from: 'left', strength: 0.9 } },
    camera: {
      keys: [k(0, { pos: [0, 1.6, 2], look: [0, 0.6, -6], fov: 46 }), k(15.4, { pos: [0, 1.58, 1.6], look: [0, 0.5, -6], fov: 46 }, 'inOut')],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'hold-scroll', pose: 'read' }] },
      // wide enough that a phone held upright keeps the lamp the list is read by, not just its glow
      keep: [4.8, 3.6],
    },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [0, 0, -9.5], { h: 5.2, flat: true }),
      fig({ kit: 'scholar', seed: 14 }, [0.75, 0, -3.3], { face: -1, h: 2.1 }),
      fig({ kit: 'lampstand', pose: 'burn', seed: 2 }, [-1.5, 0, -3.8], { h: 1.9 }),
    ],
    fx: [fx('glow', [-1.5, 1.9, -3.8], { size: 4.5, colour: 'fire', strength: 0.75, flicker: 0.35 })],
    captions: [
      title(0.5, 3.4, 'Thrace, 275'),
      say(0.9, 6.6, 'Zosimus says Aurelian has threatened his secretary Eros over a mistake. Eros dreads the punishment.'),
      say(8.0, 6.6, "Eros forges the emperor's handwriting on a list of officers to be executed. Your name is on it."),
    ],
    still: 10,
    sources: ['Zosimus 1.62', 'Historia Augusta, Aurelian 35.4-36.6'],
  }),

  stage('road', 11.6, {
    // still out of the coin: dusk on the road, the officers closing in; nothing drawn past the swords
    style: 'cinema',
    into: { kind: 'dip', dur: 1 },
    set: {
      sky: { preset: 'dusk', sun: { az: -14, el: 2 }, clouds: 0.4 },
      ground: { kind: 'dry' },
      fog: { density: 0.38 },
      far: [
        { kind: 'hills', z: -500, h: 50, seed: 7 },
        { kind: 'mountains', z: -2600, h: 300, seed: 3 },
      ],
      light: { from: 'left' },
    },
    camera: { keys: [k(0, { pos: [0.4, 1.45, 1.4], look: [0, 1.7, -10], fov: 40 }), k(11.6, { pos: [0.2, 1.4, 0.2], look: [0, 1.65, -10], fov: 40 }, 'inOut')], keep: [7, 4] },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [-5.6, 0, -16], { h: 4.4 }),
      fig({ kit: 'tent' }, [6.4, 0, -19], { h: 3.6, face: -1 }),
      fig({ kit: 'draco-standard' }, [-2.8, 0, -14.5], { pose: 'fly', h: 3.2 }),
      fig(AURELIAN, [0, 0, -8], { face: 1, h: 2.3 }),
      // the swords out while the caption says so: by 6 all three stand drawn round him, and the
      // third comes in behind his back, clear of him so his crown of rays still reads
      closing(OFFICER_A, [-4.6, 0, -8.4], [-1.05, 0, -8.3], 0.8, 4.6),
      closing(OFFICER_B, [4.8, 0, -8.6], [1.1, 0, -8.4], 1.2, 5.0),
      closing(OFFICER_C, [-4.4, 0, -11.2], [-2.0, 0, -9.9], 1.6, 5.4),
    ],
    captions: [say(0.8, 6.6, 'The officers draw their swords on Aurelian at Caenophrurium near Byzantium. All are on the list.')],
    still: 7,
    sources: ['Zosimus 1.62', 'Historia Augusta, Aurelian 35.5-37.2', 'Aurelius Victor, On the Caesars 35.8', 'Eutropius 9.15', 'Lactantius, On the Deaths of the Persecutors 6'],
  }),

  stage('divus', 13.4, {
    into: { kind: 'dip', dur: 1.4 },
    set: FIELD,
    camera: struck(13.4),
    cast: [fig({ kit: 'aurelian-head', v: { who: 'aurelian', legend: 'divo' } }, [0, 0, 0], { h: 3.9, flat: true })],
    // the still holds the second line, the coda into the questions
    still: 9.6,
    captions: [
      say(0.6, 6, 'They discover the forgery too late. Rome makes him a god. His face returns to the coins.'),
      say(7, 6.3, 'Aurelian has made one empire of three in five years. Nine years later Diocletian begins to reshape it.'),
    ],
    sources: ['Eutropius 9.15', 'Roman Imperial Coinage V.1, the coins of the deified Aurelian', 'Historia Augusta, Aurelian 37 and 41'],
  }),
];
