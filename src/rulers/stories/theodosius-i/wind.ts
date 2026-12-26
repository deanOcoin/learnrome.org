import { army, far, fig, fx, globe, k, keys, quote, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, Scene, Vec2, Vec3 } from '../../../stage/script';
import { tablet } from './look';

/**
 * the last civil war: Valentinian II dead at Vienne and Eugenius raised in the west, the march from
 * Constantinople on the globe, and the second day at the Frigidus, when the wind came down the
 * valley into Eugenius's lines. the banners, the dust and the volleys all go one way, east to west.
 */

const CONSTANTINOPLE: Vec2 = [28.98, 41.01];
const FRIGIDUS: Vec2 = [13.9, 45.88];
const MARCH: readonly Vec2[] = [CONSTANTINOPLE, [26.56, 41.67], [24.75, 42.15], [23.32, 42.7], [21.9, 43.32], [20.46, 44.82], [19.61, 44.97], [16.37, 45.48], [14.51, 46.05], FRIGIDUS];

// Eugenius's men on the left, facing east into the wind; Theodosius's on the right
const WEST_MAN: ArtRef = { kit: 'legionary', v: { era: 'late' } };
const EAST_MAN: ArtRef = { kit: 'guard-late', v: { shield: 'imperial-purple' } };

// each gust: when it starts, how high it runs, its seed
const GUSTS: readonly (readonly [number, number, number])[] = [
  [7.6, 2.6, 1],
  [9.3, 2.0, 2],
  [11.0, 3.0, 3],
  [12.7, 2.2, 4],
  [14.4, 2.8, 5],
];

export const WIND: readonly Scene[] = [
  globe('west', 13.6, {
    chapter: 'The wind',
    year: keys([0, 392], [6.2, 394]),
    roman: 'pagan-ban-392ce',
    shots: [k(0, { at: [7.4, 45.6], d: 0.46 }), k(1.4, { at: [7.6, 45.6], d: 0.47 }, 'linear'), k(6.4, { at: [19.5, 43.4], d: 0.84 }, 'inOut'), k(13.6, { at: [15.2, 45.6], d: 0.32 }, 'inOut')],
    routes: [{ id: 'march', path: MARCH, from: 6.4, to: 12, ink: 'rome' }],
    marks: [
      { id: 'vienne', at: [4.87, 45.52], text: 'Vienne', glyph: 'death', from: 1 },
      { id: 'constantinople', at: CONSTANTINOPLE, text: 'Constantinople', glyph: 'city', from: 6 },
      { id: 'frigidus', at: FRIGIDUS, text: 'Frigidus', glyph: 'battle', from: 11.8 },
    ],
    // the west that Eugenius held, to the Julian Alps: Italy with the islands and the Alpine
    // provinces, Gaul and the Rhine, Spain, Britain (Africa, under Gildo, sat it out)
    lit: [
      'gallia-narbonensis', 'gallia-lugdunensis', 'gallia-aquitania', 'gallia-belgica', 'germania-superior', 'germania-inferior', 'britannia-south',
      'hispania-tarraconensis', 'hispania-interior', 'asturia-gallaecia', 'hispania-baetica', 'lusitania', 'baleares', 'raetia', 'noricum',
      'liguria', 'cisalpina', 'venetia', 'etruria', 'umbria', 'picenum', 'latium', 'campania', 'samnium', 'apulia', 'lucania-bruttium', 'magna-graecia', 'sicilia', 'sardinia-corsica',
    ].map((region) => ({ target: { region }, from: 2.2, ink: 'rival' as const })),
    names: 'story',
    // once the march has reached the Frigidus and its mark is up, before the fade into the battle
    still: 12.2,
    captions: [
      say(0.6, 5.6, 'At Vienne in 392 they find the young emperor of the west, Valentinian II, hanged.'),
      say(6.6, 6.6, 'His general Arbogast puts a former teacher, Eugenius, on the throne. In 394 Theodosius heads west.'),
    ],
    sources: ['Zosimus 4.53-58', 'Orosius 7.35.10-12', 'Sozomen, Church History 7.22 and 7.24', 'Rufinus, Church History 11.31-33'],
  }),

  stage('frigidus', 18.8, {
    still: 14.6,
    set: tablet({ far: [far('mountains', -500, { h: 110, seed: 3 }), far('alps', -2200, { h: 600, seed: 5 })] }),
    camera: {
      // a slow pan from his line, the wind at its back, to the enemy's, the wind in its face: a phone
      // sees one and then the other
      keys: [k(0, { pos: [1.4, 1.8, 0.6], look: [3.2, 2.0, -16], fov: 40 }), k(18.8, { pos: [-0.8, 1.75, -1.6], look: [-3.0, 2.0, -16], fov: 39 }, 'inOut')],
      keep: [9, 5],
      shake: keys<number>([0, 0], [7.6, 0], [9.2, 0.1, 'in']),
    },
    cast: [
      // Eugenius's line at the left, facing east into the wind, his dragon standards blown back over him
      army(WEST_MAN, [-7.2, 0, -16.6], 24, { kind: 'stand', rows: 3, gap: [1.2, 1.4], pose: 'stand', face: 1, seed: 191, jitter: 0.2 }),
      fig({ kit: 'draco-standard', pose: 'fly' }, [-3.8, 0, -15.6], { h: 4, face: -1 }),
      fig({ kit: 'draco-standard', pose: 'fly' }, [-9.2, 0, -16.2], { h: 4, face: -1 }),
      // his line at the right, coming on with the wind at their backs, their banner streaming ahead
      {
        ...army(EAST_MAN, [7.2, 0, -16], 24, { kind: 'stand', rows: 3, gap: [1.2, 1.4], pose: 'stand', face: -1, seed: 192, jitter: 0.2 }),
        at: keys<Vec3>([0, [7.2, 0, -16]], [10.6, [7.2, 0, -16]], [18.8, [5.6, 0, -16], 'inOut']),
        pose: keys<string>([0, 'stand'], [10.6, 'march']),
        motion: { kind: 'march' },
      },
      fig({ kit: 'banner', pose: 'fly' }, keys<Vec3>([0, [5, 0, -15.2]], [10.6, [5, 0, -15.2]], [18.8, [3.4, 0, -15.2], 'inOut']), { h: 4, face: -1 }),
      fig('labarum', keys<Vec3>([0, [10, 0, -16.6]], [10.6, [10, 0, -16.6]], [18.8, [8.4, 0, -16.6], 'inOut']), { h: 3.8 }),
      // the gale itself, carved: gust after gust down the valley from his side into theirs, from the
      // moment the caption names it (the engine's dust does not carve, and its weather drifts east)
      ...GUSTS.map(([t0, y, seed]) =>
        fig({ kit: 'theodosius-i-gale', seed }, keys<Vec3>([0, [13, y, -14.4]], [t0, [13, y, -14.4]], [t0 + 4.4, [-17, y, -14.4], 'linear']), {
          h: 3,
          flat: true,
          pose: 'blow',
          show: [k(0, 0), k(t0, 0), k(t0 + 0.5, 1), k(t0 + 3.9, 1), k(t0 + 4.4, 0)],
        }),
      ),
    ],
    fx: [
      // the gale: dust driven west along the valley floor
      fx('dust-cloud', [1, 0, -13], { width: 36, size: 5, amount: 1, drift: -11 }, { from: 7.8 }),
      fx('dust-cloud', [-5, 0, -18.5], { width: 30, size: 6, amount: 0.8, drift: -9 }, { from: 8.2 }),
      // their volley, flung back short of the line it was meant for
      fx('arrows', [0, 0, 0], { from: [-5.6, 2.4, -16], to: [-2, 0, -14.6], n: 30, spread: 6, flight: 1.3, height: 4, every: 2.4, volleys: 2 }, { from: 10.6 }),
      // the eastern volleys carried far into them
      fx('arrows', [0, 0, 0], { from: [5.4, 2.4, -15.5], to: [-7.6, 0.6, -17], n: 40, spread: 8, flight: 1.5, height: 8, every: 2.2, volleys: 3 }, { from: 12 }),
    ],
    captions: [
      title(0.6, 3.4, 'The river Frigidus, September 394'),
      say(1.0, 6.5, 'His Goths go in first. The day goes badly for Theodosius. Ten thousand Goths die, says Orosius.'),
      say(7.6, 4.8, "Next day a gale tears down the valley, straight into the enemy's faces."),
      // the poem speaks to Honorius, the boy emperor it was written for; Augustine quotes it of his father
      quote(12.8, 6, 'Beloved of God, for whom the sky fights, and the winds come, sworn allies, to your trumpets.', 'Claudian, a pagan poet, to Theodosius’s son Honorius, of this battle (Third Consulship of Honorius 96-98)'),
    ],
    sources: ['Orosius 7.35.13-21', 'Theodoret, Church History 5.24', 'Rufinus, Church History 11.33', 'Claudian, On the Third Consulship of Honorius 87-98', 'Augustine, City of God 5.26'],
  }),
];
