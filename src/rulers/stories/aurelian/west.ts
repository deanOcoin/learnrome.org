import { fig, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { CHALONS, EASTERN, GALLIC, land, ROME, SOLDIER, TRIER, ZENOBIA } from './look';

/**
 * 273 and 274: the west, where the Gallic emperor wants out and says so in a line of Virgil; the
 * empire whole again; and the triumph, told as the Historia Augusta tells it, with Zosimus's other
 * ending beside it.
 */

const LUGDUNUM: Vec2 = [4.83, 45.76];

// the procession moves right to left at a walk, and the camera walks with it, so the procession
// holds its place in the coin's field and the arch it will pass through comes to meet it
const WALK = 0.32;
const DUR = 15.8;
const along = (x0: number, z: number, y = 0) => keys<Vec3>([0, [x0, y, z]], [DUR, [x0 - WALK * DUR, y, z], 'linear']);
const GONE = WALK * DUR;

export const WEST: readonly Scene[] = [
  globe('gaul', 17.4, {
    chapter: 'Save me, unconquered one',
    into: { kind: 'fade', dur: 1.2 },
    year: 274,
    // Gaul as Claudius II left it (Spain back, Narbonensis in doubt) until Chalons, then all of
    // it; the east is out of shot until then
    roman: keys([0, 'claudius-ii-268ce'], [12.2, 'aurelian-270ce']),
    // out to the whole empire by 15.6 and held there, so the still (and a reader who asked for less
    // motion, who sees the key in force) has the empire whole when the caption says so
    shots: [k(0, { at: [7.6, 46.2], d: 0.62 }), k(10.6, { at: [5.2, 48], d: 0.42 }, 'inOut'), k(15.6, { at: [16, 44], d: 1.45 }, 'inOut')],
    routes: [{ id: 'march', path: [ROME, [10.4, 44.4], [7.3, 45.1], LUGDUNUM, [4.6, 47.3], CHALONS], from: 1, to: 7, ink: 'rome' }],
    marks: [
      { id: 'trier', at: TRIER, text: 'Tetricus', glyph: 'crown', from: 0.6, to: 12.2 },
      { id: 'chalons', at: CHALONS, text: 'Châlons', glyph: 'battle', from: 7 },
    ],
    lit: [
      ...GALLIC.map((region) => ({ target: { region }, from: 0.4, to: 12.2, ink: 'rival' as const })),
      ...[...GALLIC, ...EASTERN].map((region) => ({ target: { region }, from: 12.2, ink: 'rome' as const, pulse: true })),
    ],
    names: 'story',
    captions: [
      say(0.6, 6.4, 'In 274 he turns toward Gaul. Eutropius says its emperor Tetricus has already written to him in secret.'),
      quote(7.2, 4.4, 'Save me from these troubles, unconquered one.', 'Tetricus to Aurelian, in a line of Virgil (Eutropius 9.13)'),
      say(11.9, 5.4, 'At Châlons Tetricus surrenders. His men are cut down. The empire is whole again.'),
    ],
    still: 16,
    sources: ['Eutropius 9.13', 'Aurelius Victor, On the Caesars 35.3-5', 'Virgil, Aeneid 6.365', 'Historia Augusta, Thirty Tyrants 24'],
  }),

  stage('triumph', DUR, {
    into: { kind: 'turn', dur: 0.9 },
    set: land({}, true),
    // the procession as a coin strikes one, side on and nothing else in the field: the queen led in
    // her chain, the four horses and the car behind her with the emperor standing in it, all of it
    // inside the beads, and the arch it will pass through
    camera: {
      keys: [k(0, { pos: [0.4, 1.6, 3.8], look: [0.4, 1.4, -8.4], fov: 40 }), k(DUR, { pos: [0.4 - GONE, 1.6, 3.8], look: [0.4 - GONE, 1.4, -8.4], fov: 40 }, 'linear')],
      // a phone's beads take in about three quarters of the keep's width: wide enough for the soldier
      keep: [9.6, 7.6],
    },
    cast: [
      fig({ kit: 'arch', v: { bays: 1 } }, [-9.6, 0, -26], { h: 10 }),
      // the queen, chained in gold, led before the chariot by a soldier holding the chain's end
      fig(SOLDIER, along(-2.5, -8.2), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: WALK }, h: 2.3 }),
      fig('aurelian-chain', along(-2.25, -8.1, 1.04), { h: 0.34 }),
      fig(ZENOBIA, along(-0.8, -8.2), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: WALK }, h: 2.25 }),
      // and the emperor in the triumphal car behind her
      fig({ kit: 'chariot', v: { kind: 'triumph' } }, along(1.6, -8.8), { face: -1, pose: 'walk', motion: { kind: 'walk', speed: WALK }, h: 2.7 }),
    ],
    captions: [
      title(0.5, 3.4, 'Rome, 274'),
      say(0.9, 7, 'In his triumph, says the Historia Augusta, Zenobia walks in gold chains, stooped under her heavy jewels.'),
      say(8.3, 7, 'Zosimus says she died on the way to Rome. Tetricus walks in the triumph and later governs in Italy.'),
    ],
    still: 14,
    sources: ['Historia Augusta, Aurelian 32-34 and Thirty Tyrants 24 and 30', 'Zosimus 1.59', 'Aurelius Victor, On the Caesars 35.5', 'Eutropius 9.13'],
  }),
];
