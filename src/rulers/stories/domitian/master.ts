import { army, aside, fig, globe, k, keys, quote, say, stage, view } from '../../../stage/dsl';
import type { Scene, Vec2, Vec3 } from '../../../stage/script';
import { GUARD, MOGONTIACUM, OESCUS, ROME, SARMIZEGETUSA, senators, TAPAE, VIMINACIUM } from './look';

/**
 * the reign as the provinces knew it and as the senate felt it: the city rebuilt and the
 * governors watched, the court where letters spoke of a master and god, and the wars on the two
 * rivers, the Rhine's quietly won and the Danube's ending in a peace that paid Decebalus.
 */

// the line of forts and watchtowers the Flavians ran from the Rhine to the Danube, as the
// agri decumates event draws it: the Taunus, the Wetterau, the Main, the Odenwald, to the Danube
const LIMES: readonly Vec2[] = [
  [7.33, 50.5],
  [8.3, 50.33],
  [8.9, 50.38],
  [9.02, 49.95],
  [9.3, 49.4],
  [9.6, 48.95],
  [10.4, 48.92],
  [11.78, 48.85],
];

export const MASTER: readonly Scene[] = [
  stage('builder', 14, {
    chapter: 'Master and god',
    into: { kind: 'ink', dur: 1.2 },
    set: {
      sky: { preset: 'morning', sun: { az: -40, el: 18 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.25 },
      far: [{ kind: 'city', z: -700, h: 60, v: { city: 'rome', era: 'flavian' }, seed: 7 }],
      light: { from: 'left' },
    },
    camera: { keys: [k(0, view([-2, 1.7, 10], [-4, 6, -60], 40)), k(14, view([1, 1.8, 9], [3, 7, -60], 40), 'inOut')], keep: [40, 22] },
    cast: [
      // the Capitol's temple going up again after the fire of 80, and the palace on the Palatine
      fig({ kit: 'temple-roman', v: { columns: 6, order: 'corinthian' } }, [-22, 0, -70], { h: 26 }),
      fig('palace', [26, 0, -110], { h: 40, face: -1 }),
      fig('rock', [-3.5, 0, -6], { h: 1.1 }),
      fig('rock', [5.5, 0, -9], { h: 1.3, face: -1 }),
      fig({ kit: 'worker', seed: 3 }, [-2.2, 0, -6.4], { pose: 'work', face: -1 }),
      fig({ kit: 'worker', seed: 8 }, [4.2, 0, -9.3], { pose: 'work' }),
      fig({ kit: 'cart', seed: 2 }, [9, 0, -14], { face: -1 }),
      fig({ kit: 'mule', v: { load: 'none' }, seed: 4 }, [12.2, 0, -14.2], { face: -1 }),
      army({ kit: 'worker', v: { tool: 'none' } }, [-14, 0, -30], 6, { kind: 'walk', shape: 'line', gap: [2.2, 1], speed: 0.6, seed: 9 }),
      // with the governors' line, a courier rides out with the emperor's letters, at a steady canter
      fig('cavalry', keys<Vec3>([7.2, [20, 0, -19]], [14, [-10.6, 0, -19], 'linear']), { face: -1, pose: 'gallop', motion: { kind: 'gallop', speed: 4.5 }, from: 7.2 }),
    ],
    captions: [
      say(0.8, 6.6, 'He rebuilds the burned Capitol, and on the Palatine the palace emperors will live in for 300 years.'),
      say(7.8, 6, 'He watches his governors so closely that, Suetonius admits, they were never more honest or just.'),
    ],
    still: 9.5,
    sources: ['Suetonius, Domitian 5 and 8.2', 'Martial, Epigrams 8.36', 'Statius, Silvae 4.2'],
  }),

  stage('dominus', 12, {
    into: { kind: 'dip', dur: 0.9 },
    set: {
      sky: { preset: 'afternoon', sun: { az: 40, el: 20 }, clouds: 0.2 },
      ground: { kind: 'marble' },
      fog: { density: 0.18 },
      light: { from: 'right', strength: 1.05 },
    },
    // low, from among the kneeling senators, up the aisle to the throne
    camera: { keys: [k(0, view([0.3, 1.0, 4.4], [0, 2.3, -7], 36)), k(12, view([0.2, 1.1, 2.4], [0, 2.5, -7], 34), 'inOut')], keep: [4.6, 3.8] },
    cast: [
      // two stretches of wall that meet behind the throne (25.5 m wide each at this height): an
      // overlap of the two would flicker
      fig({ kit: 'domitian-wall', v: { mirror: false } }, [-12.75, 0, -10], { h: 8.5, flat: true }),
      fig({ kit: 'domitian-wall', v: { mirror: false }, seed: 2 }, [12.75, 0, -10], { h: 8.5, flat: true }),
      fig({ kit: 'statue-hero', v: { holds: 'spear', metal: true } }, [-4.6, 0, -9.2], { h: 5.4 }),
      fig({ kit: 'statue-hero', v: { holds: 'globe', metal: true } }, [4.6, 0, -9.2], { h: 5.4, face: -1 }),
      // the emperor raised up: a tribunal (its top at 0.97 m), the throne on it, and he standing
      // before it face on, as a god's image stands, to be addressed as one
      fig({ kit: 'tribunal', v: { kind: 'stone' } }, [0, 0, -7], { h: 1.8 }),
      fig('throne', [0, 0.97, -7.15], { h: 2.3 }),
      fig({ kit: 'emperor-front', v: { dress: 'toga', crown: 'laurel', nimbus: false, holding: 'scroll', beard: 'none' }, seed: 3 }, [0, 0.97, -6.85]),
      fig({ ...GUARD, seed: 2 }, [-2.5, 0, -6.4], { face: 1 }),
      fig({ ...GUARD, seed: 4 }, [2.5, 0, -6.4], { face: -1 }),
      // the senators on their knees either side of the aisle
      army('senator', [-2.4, 0, -3.4], 2, { kind: 'stand', pose: 'kneel', shape: 'line', gap: [1.1, 1], seed: 3, variants: senators(2, 10), jitter: 0.2 }),
      army('senator', [2.5, 0, -3.6], 2, { kind: 'stand', pose: 'kneel', shape: 'line', gap: [1.1, 1], seed: 4, face: -1, variants: senators(2, 13), jitter: 0.2 }),
      army('senator', [-1.9, 0, -1.2], 2, { kind: 'stand', pose: 'kneel', shape: 'line', gap: [1.2, 1], seed: 5, variants: senators(2, 20), jitter: 0.2 }),
      army('senator', [2.0, 0, -1.4], 2, { kind: 'stand', pose: 'kneel', shape: 'line', gap: [1.2, 1], seed: 6, face: -1, variants: senators(2, 23), jitter: 0.2 }),
    ],
    captions: [
      quote(0.8, 4.6, 'Our master and god orders this done.', "a letter he sent out in his officials' names, as Suetonius gives it (Domitian 13)"),
      // the letter is Suetonius's word alone: nothing of his own that survives uses the title
      aside(5.8, 6, 'The poet Martial flatters him with it. No surviving coin or inscription of his uses it.'),
    ],
    still: 8.5,
    sources: ['Suetonius, Domitian 13', 'Martial, Epigrams 5.8 and 10.72', 'Cassius Dio 67.4.7', 'Brian W. Jones, The Emperor Domitian (1992)'],
  }),

  globe('rivers', 20, {
    into: { kind: 'fade', dur: 1.2 },
    year: keys([0, 83], [7, 85], [11, 86], [15.2, 89]),
    roman: keys([0, 'domitian-81ce'], [3.4, 'agri-decumates-85ce']),
    shots: [k(0, { at: [10.6, 47.4], d: 0.42 }), k(6, { at: [10, 49], d: 0.3 }, 'inOut'), k(10.6, { at: [21.4, 45.2], d: 0.36 }, 'inOut'), k(20, { at: [20.6, 45.6], d: 0.42 }, 'inOut')],
    routes: [
      { id: 'north', path: [ROME, [10.4, 44.4], [9.2, 47], MOGONTIACUM], from: 0.6, to: 3, ink: 'rome' },
      { id: 'limes', path: LIMES, from: 3.2, to: 6.2, ink: 'rome' },
      { id: 'raid', path: [SARMIZEGETUSA, [23.7, 44.4], OESCUS], from: 7.6, to: 9.4, ink: 'rival', dashed: true },
      { id: 'fuscus', path: [VIMINACIUM, [22, 45], TAPAE], from: 10.4, to: 12.4, ink: 'rome' },
    ],
    marks: [
      // gone once the camera leaves the Rhine: on a phone it lingers cut at the edge over Dacia
      { id: 'mogontiacum', at: MOGONTIACUM, text: 'Mogontiacum', glyph: 'city', from: 2.4, to: 8 },
      { id: 'chatti', at: [9.2, 50.75], text: 'the Chatti', glyph: 'battle', from: 3.4, to: 7 },
      { id: 'decebalus', at: SARMIZEGETUSA, text: 'Decebalus', glyph: 'crown', from: 8 },
      { id: 'moesia', at: OESCUS, text: 'Moesia', glyph: 'death', from: 9.2 },
      { id: 'tapae', at: TAPAE, text: 'Tapae', glyph: 'battle', from: 12.2 },
    ],
    lit: [
      { target: { region: 'agri-decumates' }, from: 3.6, ink: 'rome', pulse: true },
      { target: { polity: 'dacians' }, from: 7.4, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'In 83 he leads an army over the Rhine himself, and closes the gap to the Danube with forts.'),
      say(7.4, 6.8, 'In 85 the Dacians cross the Danube and kill a governor. Then their new king, Decebalus, destroys an army.'),
      say(14.4, 5.6, 'In 89 Domitian makes peace, and pays Decebalus every year. Trajan will come for him.'),
    ],
    still: 13,
    sources: ['Suetonius, Domitian 6', 'Cassius Dio 67.3.5, 67.6-7 and 67.10', 'Frontinus, Stratagems 1.3.10', 'Jordanes, Getica 76-78'],
  }),
];

