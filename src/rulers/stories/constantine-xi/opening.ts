import { army, fig, fx, globe, k, say, stage, title, view } from '../../../stage/dsl';
import type { LitArea, Scene, Vec2, Vec3 } from '../../../stage/script';
import { camp, EMPEROR, EYE, people } from './look';

/**
 * the hook: a night on the land walls in April 1453, in first person, the Ottoman camp's fires
 * out on the plain. then back to 1449: what was left of the empire on the globe, and the
 * proclamation at Mistra under the Taygetus.
 */

const CITY: Vec2 = [28.95, 41.01];
const MISTRA: Vec2 = [22.37, 37.07];
const EDIRNE: Vec2 = [26.56, 41.68];

// the corpus keeps the east as it stood in 476 until its last event, so in a story of 1449 the
// globe is cleared to the corpus's first, empty map and the story lights the lands itself
export const CLEAR = 'iron-age-villages-1000bce';

// the Morea of the despots in 1449. the app's one region there (achaea) takes in Athens and Thebes,
// which were not the empire's, so the story draws the Peloponnese itself: loosely, since the globe
// lights only the land inside. along the gulfs of Patras and Corinth, across the Isthmus, down the
// Saronic side clear of Salamis and Aegina, round Maleas and Tainaron clear of Kythera, and up the
// west coast clear of Zakynthos. the Venetian ports (Modon, Coron, Nauplia, Argos) are too small to
// cut out at this height: the caption says 'most of'
const MOREA: LitArea = {
  id: 'morea',
  ring: [
    [21.06, 37.95], [21.25, 38.24], [21.6, 38.24], [21.775, 38.319], [21.86, 38.355], [22.0, 38.345], [22.2, 38.31], [22.5, 38.24],
    [22.75, 38.1], [22.87, 37.985], [22.955, 37.95], [23.02, 37.905], [23.2, 37.8], [23.3, 37.69], [23.47, 37.64], [23.56, 37.5],
    [23.68, 37.33], [23.4, 37.15], [23.25, 36.75], [23.25, 36.4], [22.95, 36.43], [22.6, 36.5], [22.48, 36.34], [22.2, 36.6],
    [21.9, 36.66], [21.6, 36.72], [21.5, 37.0], [21.2, 37.5], [21.06, 37.7],
  ],
  // the Isthmus, where the Hexamilion wall ran
  border: [[[22.955, 37.95], [23.02, 37.905]]],
};

// the wall's top is one drawing in perspective (constantine-xi-walk), true from one spot: the eye a
// step up on the walk (0.7 m, so the plain shows over the merlons), the card 12 m ahead, its
// horizon 11.52 m above its foot, the wall running away 32 degrees left of straight ahead. the same
// numbers as WALK_VIEW in the kit file
const STAND: Vec3 = [0, EYE + 0.7, 2];
const CARD: Vec3 = [0, EYE + 0.7 - 11.52, -10];
const WALL_SIN = Math.sin((32 * Math.PI) / 180);
const WALL_COS = Math.cos((32 * Math.PI) / 180);
/** a place on the plain: s metres along the wall from where he stands, r metres out from it */
function plain(s: number, r: number, y = 0): Vec3 {
  return [r * WALL_COS - s * WALL_SIN, y, STAND[2] - (s * WALL_COS + r * WALL_SIN)];
}

const NIGHT_CAMP = camp(-330, 700, 22, 4, 250);
/** campfires scattered over the plain beyond the outer wall, a fixed scatter */
const CAMPFIRES: readonly Vec3[] = Array.from({ length: 54 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  return plain((a - Math.floor(a)) * 640, 70 + (b - Math.floor(b)) * 430, 1);
});

// Mistra's hill: the drawing of the Galata ridge without its timber way, 400 m across and 80 high
const MISTRA_Z = -260;
/** the ridge's height at x, as drawn (src/stage/kit/extra/constantine-xi.ts ridgeY) */
function onHill(x: number): number {
  const u = (x - 40) / 400 + 0.5;
  const v = (u - 0.52) / 0.3;
  return (Math.exp(-v * v) * 0.86 + 0.06) * 80;
}

export const OPENING: readonly Scene[] = [
  stage('walls', 15, {
    chapter: 'The walls',
    still: 9,
    set: {
      // the moon over the wall's line, on the left, where the light comes from
      sky: { preset: 'night', moon: { az: -10, el: 9, phase: 0.6 }, stars: 0.9, clouds: 0.25 },
      ground: { kind: 'dry' },
      fog: { density: 0.3 },
      far: [
        { kind: 'camp', z: -900, h: 40, seed: 3 },
        { kind: 'hills', z: -2400, h: 140, seed: 6 },
      ],
      light: { from: 'left', strength: 0.8 },
    },
    // first person on the inner wall's walk, a step up so the eye clears the merlons. he stands
    // where the drawing is true and turns his head: from the towers running away along the wall,
    // out over the battlements to the plain and the fires of the camp
    camera: {
      keys: [k(0, view(STAND, [-2.6, STAND[1] - 0.9, CARD[2]], 46)), k(15, view(STAND, [1.4, STAND[1] - 1.3, CARD[2]], 46), 'inOut')],
      rig: { kind: 'walk', amount: 0.3 },
      // a phone keeps a tower, the battlements and the plain over them. the card reaches 21 m left
      // of him and 15 m right: enough for a phone on its side, the widest view, at both ends of the turn
      keep: [8, 4.6],
    },
    cast: [
      // the walk, the battlements, the towers and the outer wall below, as he sees them
      fig('constantine-xi-walk', CARD, { flat: true }),
      ...NIGHT_CAMP.cast,
      // the great gun, dark on the plain, and the sultan's tent with its banner
      fig('bombard', plain(80, 110), { h: 4 }),
      fig({ kit: 'tent', seed: 40 }, plain(250, 190), { h: 10 }),
      fig('banner', plain(250, 194, 10), { pose: 'fly', h: 6, motion: { kind: 'sway', speed: 0.3, amount: 2 } }),
    ],
    fx: [
      ...NIGHT_CAMP.fx,
      // the nearer fires, each far enough out to stand clear above the merlon it is seen over (he
      // only turns his head, so nothing slides: a fire at a merlon's top edge would sit on it)
      ...[
        [60, 100],
        [112, 120],
        [40, 124],
        [164, 132],
        [92, 176],
        [224, 112],
      ].map(([s, r]) => fx('fire', plain(s, r), { size: 3.4, width: 3, embers: 0.6 })),
      // the camp's fires by the hundred across the plain, and their glow on the sky
      ...CAMPFIRES.map((at) => fx('glow', at, { size: 10, colour: 'fire', strength: 0.85, flicker: 0.45 })),
      fx('glow', [180, 30, -900], { size: 700, strength: 0.5, colour: 'ember', flicker: 0.1 }),
    ],
    captions: [
      title(0.8, 3.6, 'Constantinople, April 1453'),
      say(1.4, 6.4, 'Nearly fifteen centuries have passed since Augustus. An emperor of the Romans still reigns.'),
      say(8.2, 6.2, 'Constantine XI walks the walls. Across the plain he can see the fires of the Ottoman camp.'),
    ],
    sources: ['George Sphrantzes, Chronicle 35', 'Nicolò Barbaro, Diary of the Siege of Constantinople (April 1453)', 'Steven Runciman, The Fall of Constantinople 1453 (1965)'],
  }),

  globe('what-is-left', 14.5, {
    chapter: 'The last emperor',
    into: { kind: 'fade', dur: 1.2 },
    // all three places named and the Ottoman lands lit
    still: 11,
    year: 1449,
    roman: CLEAR,
    // a little north of the middle of the three places: a phone, standing back, shows less of Africa
    shots: [k(0, { at: [24.8, 41], d: 0.62 }), k(14.5, { at: [25.6, 40.6], d: 0.42 }, 'inOut')],
    marks: [
      { id: 'city', at: CITY, text: 'Constantinople', glyph: 'city', from: 0.8 },
      { id: 'mistra', at: MISTRA, text: 'Mistra', glyph: 'crown', from: 2.4 },
      { id: 'edirne', at: EDIRNE, text: 'Edirne', glyph: 'city', from: 8 },
    ],
    // the empire's own land first, in Rome's colour: the Morea, as Mistra is named (the city is a
    // mark; its few towns and islands are too small to light). then only a region that was the
    // sultans' in 1449, all but a few towns the first caption names: Thrace. not macedonia (its
    // western point runs into Albania, where Skanderbeg and the Arianiti held out), moesia (the
    // Serbian despot still held its north-west), bithynia-pontus (Sinop was the Candarids' and
    // Trebizond its own empire's until 1461) or asia (its shape takes in the city itself). the
    // captions say what each colour is
    lit: [
      { target: { area: MOREA }, from: 2.4, ink: 'rome' },
      { target: { region: 'thracia' }, from: 7.6, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.8, 6.6, 'In 1449 the empire, in gold, holds one city, a few towns and islands and most of the Peloponnese.'),
      say(7.8, 6.2, 'The lands around it, including Thrace, are Ottoman, in blue. The sultans rule from Edirne.'),
    ],
    sources: ['George Sphrantzes, Chronicle (1448-1449)', 'Donald M. Nicol, The Immortal Emperor (1992)', 'Halil Inalcik, The Ottoman Empire: The Classical Age 1300-1600 (1973)'],
  }),

  stage('mistra', 15, {
    into: { kind: 'dip', dur: 1 },
    // the proclamation, inside its caption
    still: 5,
    set: {
      // looking west at the hill town under the Taygetus, as the winter sun goes down behind it
      sky: { preset: 'dusk', sun: { az: 28, el: 2 }, clouds: 0.3 },
      ground: { kind: 'dry' },
      fog: { density: 0.26 },
      weather: { kind: 'mist', amount: 0.25 },
      far: [
        { kind: 'hills', z: -900, h: 60, seed: 12 },
        // the Taygetus behind the town
        { kind: 'mountains', z: -2600, h: 1100, seed: 5 },
      ],
      light: { from: 'right' },
    },
    // the box is far off at the hill, so it is wide: a phone keeps the emperor and the bishop.
    // when the 1446 caption comes the camera rises off the proclamation to the castle and its wall
    // on the crest, so the Isthmus is not told over the ceremony
    camera: {
      keys: [
        k(0, view([-1, 1.15, 7.5], [5, 11, -120], 40)),
        k(7.2, view([-0.4, 1.17, 6.2], [5, 11.5, -120], 39), 'inOut'),
        k(10.8, view([3, 4, 4], [40, 75, -260], 34), 'inOut'),
        k(15, view([3.2, 4.1, 3.8], [40, 75.5, -260], 34), 'inOut'),
      ],
      keep: [70, 7],
    },
    cast: [
      // the hill town: the castle on the crest, the palace of the despots and a church on the shoulders
      fig({ kit: 'constantine-xi-hill', v: { way: false }, seed: 6 }, [40, 0, MISTRA_Z], { h: 80, flat: true }),
      fig({ kit: 'tower', seed: 2 }, [44, onHill(44) - 1.5, MISTRA_Z + 1], { h: 15 }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [62, onHill(62) - 2, MISTRA_Z + 1.2], { h: 8 }),
      fig({ kit: 'palace', seed: 3 }, [118, onHill(128) - 1.5, MISTRA_Z + 1], { h: 14, face: -1 }),
      fig('church', [-46, onHill(-55) - 1, MISTRA_Z + 1], { h: 12 }),
      // the new emperor among the men of Mistra, the bishop before him
      fig(EMPEROR, [1.3, 0, -4.4], { face: -1 }),
      fig({ kit: 'bishop', seed: 4 }, [-0.5, 0, -4.9], { face: 1 }),
      army('crowd-person', [1, 0, -11], 12, { kind: 'stand', rows: 2, gap: [1.3, 1.4], pose: 'stand', jitter: 0.5, seed: 9, variants: people(6, 20) }),
      army('guard-late', [4.6, 0, -7], 3, { kind: 'stand', shape: 'line', gap: [1.3, 1], pose: 'stand', face: -1, seed: 5 }),
    ],
    fx: [fx('light-shaft', [30, 40, -40], { angle: 28, length: 70, width: 10, strength: 0.3, shafts: 3 })],
    captions: [
      title(0.8, 3.6, 'Mistra, 6 January 1449'),
      // born in February 1404 (Sphrantzes 35.10 gives him 49 years, 3 months and 20 days at his death)
      say(1.4, 6.6, 'At forty-four Constantine Palaiologos is proclaimed emperor here at Mistra, in the Peloponnese.'),
      say(8.4, 6.2, 'In 1446 he saw Ottoman guns batter down his wall across the Isthmus of Corinth.'),
    ],
    sources: ['George Sphrantzes, Chronicle (1446-1449)', 'Laonikos Chalkokondyles, Histories 7', 'Donald M. Nicol, The Immortal Emperor (1992)'],
  }),
];
