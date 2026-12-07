import { army, crowd, fadeOut, fig, fx, k, keys, say, stage, title, view } from '../../../stage/dsl';
import type { CastSpec, FxSpec, Scene, Vec3 } from '../../../stage/script';
import { CRENEL_X, EMPEROR, EMPEROR_ARMED, EYE, JANISSARY, outerWall, parapet, people, stockade, torch } from './look';

/**
 * 28 and 29 May: the last service in Hagia Sophia, Greeks and Latins together; the assault before
 * dawn in first person from the wall at the gate of St Romanus; Giustiniani carried off; the flags
 * on the tower; the emperor last seen on foot. nothing of anyone's death is shown.
 */

/**
 * the nave: the east end at the back, and down either side the two storeys of columns as wings of a
 * stage, flat, each 62 m wide with its inner edge on the nave's side, 15 m out from the middle
 */
export function nave(z: number, light: 'day' | 'night'): CastSpec[] {
  const cast: CastSpec[] = [fig({ kit: 'constantine-xi-apse', v: { light } }, [0, 0, z], { h: 56, flat: true })];
  // one drawing for every wing (the arcade has no variants), so the nave costs two textures
  for (let i = 0; i < 4; i++) {
    const zz = z + 12 + i * 15;
    cast.push(fig({ kit: 'constantine-xi-arcade', seed: 1 }, [-46.2 - i * 0.6, 0, zz], { h: 26, flat: true }));
    cast.push(fig({ kit: 'constantine-xi-arcade', seed: 1 }, [46.2 + i * 0.6, 0, zz], { h: 26, flat: true }));
  }
  return cast;
}

/** hanging lamps down the nave, lit, and their light */
function lamps(z0: number, lit: boolean): { cast: CastSpec[]; fx: FxSpec[] } {
  const cast: CastSpec[] = [];
  const fxs: FxSpec[] = [];
  // two rows down the nave, going away
  const spots: Vec3[] = [];
  for (let i = 0; i < 5; i++) spots.push([-6.5 + (i % 2) * 0.8, 0, z0 - i * 9], [6.8 - (i % 2) * 0.8, 0, z0 - 4 - i * 9]);
  spots.forEach((p, i) => {
    // the chains hang from far up; the hoops ride four or five metres over the heads
    // the hoop hangs 8.5% of the drawing's height above its foot: about 2.5 m over where it stands
    cast.push(fig({ kit: 'constantine-xi-lamp', v: { lit }, seed: i }, [p[0], 2.2 + (i % 2) * 0.5, p[2]], { h: 30, pose: lit ? 'burn' : 'still' }));
    if (lit) fxs.push(fx('glow', [p[0], 4.8 + (i % 2) * 0.5, p[2]], { size: 5, colour: 'fire', strength: 0.55, flicker: 0.3 }));
  });
  return { cast, fx: fxs };
}

const SERVICE_LAMPS = lamps(-14, true);
const ASSAULT_TORCHES = [torch([-14, 0, -52], 1, 0.8), torch([6, 0, -64], 2, 0.8), torch([22, 0, -50], 3, 0.8), torch([-30, 0, -80], 4, 0.8), torch([12, 0, -96], 5, 0.8), torch([-6, 0, -120], 6, 0.8)];

export const FALL: readonly Scene[] = [
  stage('service', 16, {
    chapter: 'The last night',
    into: { kind: 'dip', dur: 1.2 },
    still: 10,
    set: {
      sky: { preset: 'interior' },
      ground: { kind: 'marble' },
      fog: { density: 0.45 },
      light: { from: 'right', strength: 0.9 },
    },
    camera: { keys: [k(0, view([0.6, 1.7, 16], [0, 8, -60], 46)), k(16, view([0.2, 1.8, 9.5], [0, 10, -60], 46), 'inOut')], keep: [24, 16] },
    cast: [
      ...nave(-62, 'night'),
      ...SERVICE_LAMPS.cast,
      // the people of the city and the Italians together, either side of the aisle; the emperor
      // kneeling in it before the clergy
      crowd('crowd-person', [-6.2, 0, -9], 22, { spread: 1.25, seed: 81, variants: people(8, 80) }),
      crowd('crowd-person', [6.4, 0, -9.5], 22, { spread: 1.25, seed: 82, variants: people(8, 80) }),
      crowd('crowd-person', [-5.8, 0, -1], 8, { spread: 1.4, seed: 83, variants: people(4, 100) }),
      crowd('crowd-person', [6, 0, -1.5], 8, { spread: 1.4, seed: 84, variants: people(4, 100) }),
      fig({ kit: 'priest', seed: 2 }, [-1.4, 0, -19], { face: 1 }),
      fig({ kit: 'bishop', seed: 6 }, [1.3, 0, -19.4], { face: -1 }),
      fig({ kit: 'monk', seed: 3 }, [3.4, 0, -18.6], { face: -1 }),
      fig({ ...EMPEROR, v: { ...EMPEROR.v, crown: 'none' } }, [-0.2, 0, -14], { pose: 'kneel', face: 1 }),
    ],
    fx: [
      ...SERVICE_LAMPS.fx,
      // the sanctuary full of lamps, behind the east end's openings, and the light round the altar
      fx('glow', [0, 5, -66], { size: 40, colour: 'fire', strength: 0.9, flicker: 0.15 }),
      fx('glow', [-24, 8, -66], { size: 26, colour: 'fire', strength: 0.6, flicker: 0.15 }),
      fx('glow', [24, 8, -66], { size: 26, colour: 'fire', strength: 0.6, flicker: 0.15 }),
      fx('glow', [0, 3, -20], { size: 10, colour: 'fire', strength: 0.5, flicker: 0.25 }),
    ],
    captions: [
      title(0.8, 3.6, 'Hagia Sophia, 28 May 1453'),
      // only Leonard (and those who copied him) tells of a service here; Philippides and Hanak doubt it
      say(1.4, 7, 'On the last evening, Leonard of Chios says, Greeks and Latins, long at odds, pray together in the church.'),
      say(8.8, 6.6, 'The emperor prays there and, as later accounts tell it, asks the forgiveness of everyone present.'),
    ],
    sources: [
      'Leonard of Chios, Letter to Pope Nicholas V (1453)',
      'the Chronicle of pseudo-Sphrantzes (the Maius), written about 1570',
      'Steven Runciman, The Fall of Constantinople 1453 (1965)',
      'Marios Philippides and Walter K. Hanak, The Siege and the Fall of Constantinople in 1453 (2011)',
    ],
  }),

  stage('assault', 17, {
    into: { kind: 'dip', dur: 1 },
    still: 10,
    set: {
      sky: { preset: 'night', stars: 0.4, clouds: 0.6, tint: 'wine' },
      ground: { kind: 'dry' },
      fog: { density: 0.42 },
      weather: { kind: 'embers', amount: 0.35 },
      far: [{ kind: 'camp', z: -900, h: 40, seed: 8 }],
      light: { from: 'right', strength: 0.9 },
    },
    // first person on the inner wall over the gate of St Romanus, a drawn sword in hand
    camera: {
      keys: [
        k(0, view([CRENEL_X, EYE, 0.75], [CRENEL_X - 6, -6, -90], 52)),
        k(8.8, view([CRENEL_X, EYE, 0.7], [CRENEL_X + 2, -7, -90], 52), 'inOut'),
        // with Giustiniani's caption, a look down into the breach: his men leaving the stockade
        k(15, view([CRENEL_X, EYE, 0.5], [CRENEL_X + 2, -40, -150], 52), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 1, hold: [{ kit: 'hold-sword', pose: 'still' }] },
      shake: keys<number>([0, 0.1], [5, 0.2], [5.4, 0.6], [6.4, 0.15], [12, 0.15], [12.3, 0.5], [13.4, 0.1]),
      keep: [50, 24],
    },
    cast: [
      ...parapet(-0.4, 'right'),
      ...outerWall(-20, 36),
      ...stockade(-20.6, 36),
      // the defenders on the near side of the stockade, the attackers climbing it and coming on behind
      army('archer', [-9, 0, -18.2], 6, { kind: 'stand', shape: 'line', gap: [3.4, 0], pose: 'fight', seed: 17, show: [k(0, 1), ...fadeOut(9.8, 0.8)] }),
      // ...and the same men going, off along the terrace toward a gate (where they stood at 9.8 s)
      army('archer', [4, 0, -20.5], 6, { kind: 'walk', speed: 1.4, dir: [-1, 0, 0.18], shape: 'line', gap: [3.4, 0], face: -1, seed: 17, from: 9.6, show: [k(9.6, 0), k(10.4, 1)] }),
      army({ kit: 'guard-late', seed: 3 }, [8, 0, -18.6], 4, { kind: 'stand', shape: 'line', gap: [2.6, 0], pose: 'fight', seed: 18, face: -1 }),
      army(JANISSARY, [0, 3.4, -21.6], 8, { kind: 'stand', shape: 'line', gap: [4, 0], pose: 'fight', jitter: 0.4, seed: 21 }),
      army(JANISSARY, [0, 0, -60], 50, { kind: 'march', speed: 0.9, dir: [0, 0, 1], rows: 5, gap: [2.2, 2.4], jitter: 0.5, seed: 19 }),
      army(JANISSARY, [-24, 0, -95], 40, { kind: 'march', speed: 0.9, dir: [0, 0, 1], rows: 4, gap: [2.4, 2.6], jitter: 0.5, seed: 23 }),
      ...ASSAULT_TORCHES.map((t) => t.cast),
    ],
    fx: [
      ...ASSAULT_TORCHES.map((t) => t.light),
      fx('arrows', [0, 0, 0], { from: [-10, 2, -70], to: [0, 6, -19], n: 40, spread: 18, flight: 1.4, height: 10, every: 2.2, volleys: 6 }, { from: 0.6 }),
      fx('arrows', [0, 0, 0], { from: [0, 3, -18], to: [4, 1, -60], n: 20, spread: 14, flight: 1.2, height: 6, every: 2.6, volleys: 5 }, { from: 2 }),
      fx('flash', [-30, 2.6, -160], { size: 34, strength: 1.4, decay: 0.6, colour: 'flame' }, { from: 5.1 }),
      fx('flash', [8, 4, -22], { size: 8, strength: 1, decay: 0.5, colour: 'flame' }, { from: 5.5 }),
      fx('flash', [40, 2.4, -170], { size: 30, strength: 1.3, decay: 0.6, colour: 'flame' }, { from: 12 }),
      fx('smoke', [0, 4, -40], { size: 6, rise: 1, wind: 1.5, amount: 0.5, height: 40, colour: 'ash' }),
      fx('fire', [-24, 0, -40], { size: 2, width: 2, embers: 0.6 }),
    ],
    captions: [
      title(0.8, 3.8, 'The gate of St Romanus, 29 May, before dawn'),
      say(1.6, 6.8, 'In the dark the attack comes in three waves, one after another, against the broken walls.'),
      say(9.2, 6.8, 'Near dawn Giustiniani is badly wounded. He is carried to a ship, and many of his men go with him.'),
    ],
    sources: ['Nicolò Barbaro, Diary of the Siege of Constantinople (29 May 1453)', 'Leonard of Chios, Letter to Pope Nicholas V (1453)', 'Kritoboulos, History of Mehmed the Conqueror 1', 'Doukas, History (the last assault)'],
  }),

  stage('last-seen', 17, {
    into: { kind: 'dip', dur: 1 },
    still: 7.5,
    set: {
      // looking west at the walls at sunrise: the sun is behind, and the light ahead is the fighting's
      sky: { preset: 'dawn', sun: { az: 170, el: 2 }, clouds: 0.55, tint: 'ash' },
      ground: { kind: 'stone' },
      fog: { density: 0.55 },
      weather: { kind: 'ash', amount: 0.4 },
      far: [{ kind: 'city', z: -900, h: 60, v: { city: 'constantinople' }, seed: 4 }],
      light: { from: 'left', strength: 0.8 },
    },
    // from inside the walls: the inner wall's towers, an Ottoman flag on one, and the emperor
    // walking down into the smoke at the gate with the last of his men
    camera: { keys: [k(0, view([2.2, 1.1, 5.4], [-2, 5.4, -40], 42)), k(17, view([1.4, 1.2, 3.6], [-3, 5.8, -40], 42), 'inOut')], keep: [14, 9] },
    cast: [
      fig({ kit: 'wall', v: { kind: 'theodosian' } }, [-10, 0, -60], { h: 26, flat: true }),
      // the stretches either side stand behind the middle one and tuck under its ends, so the lit
      // end of one never shows through a gap
      fig({ kit: 'wall', v: { kind: 'theodosian' } }, [72, 0, -60.4], { h: 26, flat: true }),
      fig({ kit: 'wall', v: { kind: 'theodosian' } }, [-92, 0, -60.4], { h: 26, flat: true }),
      fig('banner', [-10, 20.6, -60.6], { pose: 'fly', h: 5.6, from: 1.8, show: keys<number>([1.8, 0], [3, 1, 'out']), motion: { kind: 'sway', speed: 0.4, amount: 3 } }),
      fig({ ...EMPEROR_ARMED }, keys<Vec3>([0, [1.1, 0, -1.6]], [13, [-3.4, 0, -20], 'inOut']), {
        pose: keys<string>([0, 'walk'], [12, 'walk']),
        motion: { kind: 'walk', speed: 1 },
        face: -1,
        show: [k(0, 1), ...fadeOut(13.6, 2.4)],
      }),
      army('guard-late', [3.4, 0, -7], 4, { kind: 'walk', speed: 1.1, dir: [-0.3, 0, -1], rows: 2, gap: [1.2, 1.4], seed: 41, face: -1, show: [k(0, 1), ...fadeOut(12.6, 2)] }),
    ],
    fx: [
      fx('smoke', [-6, 0, -30], { size: 9, rise: 1.2, wind: 1, amount: 0.8, height: 30, colour: 'ash' }),
      fx('smoke', [8, 0, -36], { size: 9, rise: 1, wind: 1.2, amount: 0.7, height: 30, colour: 'ash' }),
      fx('smoke', [-2, 0, -20], { size: 6, rise: 0.8, wind: 0.8, amount: 0.55, height: 16, colour: 'ash' }),
      fx('glow', [-6, 3, -40], { size: 24, strength: 0.35, colour: 'ember', flicker: 0.3 }),
      // the fighting beyond the wall: its glow over the battlements, flashes of the guns
      fx('glow', [-10, 22, -70], { size: 60, strength: 0.5, colour: 'ember', flicker: 0.35 }),
      fx('flash', [20, 20, -80], { size: 30, strength: 0.7, decay: 0.6, colour: 'flame' }, { from: 4.5 }),
      fx('flash', [-40, 18, -80], { size: 30, strength: 0.6, decay: 0.6, colour: 'flame' }, { from: 10.5 }),
    ],
    captions: [
      say(0.8, 5, 'Ottoman flags appear on a tower. Janissaries are inside the walls.'),
      say(6.1, 5, 'The emperor is last seen near the gate of St Romanus, fighting on foot.'),
      // the accounts differ (Barbaro heard that he hanged himself); most have him fall fighting
      say(11.4, 5.6, 'Most accounts say he dies in the fighting. His body is never surely found.'),
    ],
    sources: ['George Sphrantzes, Chronicle 35', 'Nicolò Barbaro, Diary of the Siege of Constantinople (29 May 1453)', 'Doukas, History (the fall of the city)', 'Donald M. Nicol, The Immortal Emperor (1992)'],
  }),
];
