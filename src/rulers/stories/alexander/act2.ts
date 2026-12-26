import { army, aside, dolly, fig, fx, globe, k, keys, pushIn, quote, say, stage, title, view } from '../../../stage/dsl';
import type { ArtRef, CastSpec, MarkSpec, Scene, SetSpec, Vec2, Vec3 } from '../../../stage/script';
import { ACT2B } from './act2b';
// the cast and the sets
import { ALEXANDER_CHLAMYS, ALEXANDER_HELMET, ALEXANDER_MOSAIC, COMPANION, DARIUS, HEPHAESTION, PERSIAN, alexanderWith, riding, vase } from './look';
// the places of the march
import { AMPHIPOLIS, CELAENAE, ELAEUS, GORDION, GRANICUS, HALICARNASSUS, MILETUS, PELLA, PERGE, PHASELIS, SARDIS, SESTOS, TROY } from './look';

/**
 * act 2, into Asia (334 to 331 BCE): the crossing, the spear, the Granicus, the knot (first person,
 * two scenes: what is held keeps one pose a scene, so the stroke is the cut between them), Issus in
 * the mosaic's stones, Darius's family, Tyre, and (in act2b.ts, spread in last) Egypt and Alexandria
 */

const FADE = { kind: 'fade', dur: 1.2 } as const;
const HELD = { kind: 'gallop', speed: 0 } as const;
const gallop = (speed: number) => ({ kind: 'gallop', speed }) as const;

/** the shrine on the citadel at Gordion, lamplit */
const SHRINE: SetSpec = { sky: { preset: 'interior' }, ground: { kind: 'floor' }, fog: { density: 0.5 }, light: { from: 'left' } };

/** the plain at Issus as the floor at Pompeii lays it */
const ISSUS_FLOOR: SetSpec = {
  sky: { preset: 'morning', sun: { az: -40, el: 20 } },
  ground: { kind: 'dry' },
  fog: { density: 0.2 },
  far: [{ kind: 'hills', z: -400, h: 30, seed: 3 }],
  light: { from: 'left' },
};

const WOMAN = (seed: number): ArtRef => ({ kit: 'woman', v: { veil: true }, seed });
const mark = (id: string, at: Vec2, glyph: MarkSpec['glyph'], from: number, text?: string): MarkSpec => ({ id, at, glyph, from, text: text ?? id[0].toUpperCase() + id.slice(1) });

/** a man who fights, falls once at t (the pose loops) and lies there */
const falls = (art: ArtRef, at: Vec3, t: number, o: { face?: 1 | -1; from?: number; to?: number } = {}): CastSpec[] => [
  fig(art, at, { face: o.face, pose: 'fight', ...(o.from !== undefined ? { from: o.from } : {}), to: t + 0.25 }),
  fig(art, at, { face: o.face, pose: 'fall', from: t, to: t + 1.2 }),
  fig(art, at, { face: o.face, pose: 'lie', from: t + 0.95, ...(o.to !== undefined ? { to: o.to } : {}) }),
];

// the shrine: the wagon, its pole out to the knot, a brazier behind it so it stands black on the fire
const SHRINE_CAST = (knot: 'still' | 'cut') => [
  fig('cart', [-2.3, 0, -0.75], { h: 2.6 }),
  fig('alexander-1-knot', [0, 1.1, -0.6], { pose: knot, flat: true }),
  fig('brazier', [0.5, 0, -2.8], { pose: 'burn' }),
  fig({ kit: 'lampstand', seed: 2 }, [2.8, 0, -2.6], { pose: 'burn' }),
  fig({ kit: 'philosopher', seed: 3 }, [-3.8, 0, -3.6]),
  fig({ kit: 'philosopher', seed: 4 }, [4.1, 0, -3.8], { face: -1 }),
];
const SHRINE_LIGHT = [
  fx('glow', [0.5, 1.3, -2.8], { size: 3.4, strength: 0.9, colour: 'fire', flicker: 0.4 }),
  fx('glow', [2.8, 2.2, -2.6], { size: 2.4, colour: 'fire', flicker: 0.35 }),
];

export const ACT2: readonly Scene[] = [
  globe('hellespont', 20, {
    chapter: 'Into Asia',
    into: FADE,
    // the still (all reduced motion shows) has the march done, before the next scene arrives
    still: 18.6,
    // Macedon as he left it, after Thebes, then the year of the crossing
    year: keys([0, -335], [1.4, -334], [16, -333]),
    roman: 'alexander-336bce',
    shots: [k(0, { at: [23.4, 40.4], d: 0.42 }), k(7, { at: [26.6, 39.8], d: 0.36 }, 'inOut'), k(20, { at: [29.4, 38.6], d: 0.52 }, 'inOut')],
    routes: [
      { id: 'march-334', path: [PELLA, AMPHIPOLIS, SESTOS, ELAEUS, TROY, GRANICUS, SARDIS, MILETUS, HALICARNASSUS, PHASELIS, PERGE, CELAENAE, GORDION], from: 1.4, to: 18.6, ink: 'accent' },
    ],
    marks: [
      mark('pella', PELLA, 'city', 0.4),
      mark('troy', TROY, 'crown', 5.6),
      // battles carry their years: the globe shows none while a story plays
      mark('granicus', GRANICUS, 'battle', 6.6, 'Granicus, 334'),
      mark('sardis', SARDIS, 'city', 8.8),
      mark('miletus', MILETUS, 'siege', 10.1),
      mark('halicarnassus', HALICARNASSUS, 'siege', 10.8),
      mark('gordion', GORDION, 'dot', 18, 'Gordion, 333'),
    ],
    lit: [
      { target: { polity: 'argead-macedon' }, from: 0.6, ink: 'accent' },
      { target: { polity: 'achaemenid' }, from: 3, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.6, 'In spring 334 Alexander takes about 35,000 men across the Hellespont to fight the Persian empire.'),
      say(7.6, 6.6, "At Troy he lays a wreath on Achilles' tomb. His mother's family claimed descent from the hero."),
      say(14.4, 5.4, "City after city falls along the coast. By spring 333 he's inland at Gordion."),
    ],
    sources: ['Arrian, Anabasis 1.11-1.29', 'Diodorus 17.17-27', 'Plutarch, Alexander 15-18'],
  }),

  // the beach is the ground line, the sea in front of it
  stage('spear', 11, {
    // ashore, the spear standing in the sand, and the line still up (it starts 1.2 s later for that)
    still: 8.3,
    set: vase(),
    camera: { ...dolly({ from: [-4.6, 1.5, 8.2], to: [-0.8, 1.6, 7.6], look: [[-3, 1.9, 0], [-0.4, 1.9, 0]], t1: 11, fov: 36 }), keep: [6.4, 4] },
    cast: [
      fig({ kit: 'trireme', v: { sail: false } }, keys<Vec3>([0, [-13, 0, -0.6]], [6, [-5.8, 0, -0.6], 'out']), { h: 4, motion: { kind: 'float', speed: 0.12, amount: 0.2 } }),
      fig(alexanderWith(ALEXANDER_HELMET, 'spear'), keys<Vec3>([0, [-11, 0.8, -0.3]], [6, [-3.8, 0.8, -0.3], 'out']), { pose: keys([0, 'stand'], [5.4, 'raise']), to: 6.025 }),
      // overlap the quarter-second fades so he stays in sight as the spear leaves his hand
      fig(ALEXANDER_HELMET, keys<Vec3>([5.9, [-3.8, 0.8, -0.3]], [7.1, [-3.8, 0.8, -0.3]], [7.5, [-1.8, 1.6, 0.1], 'out'], [7.9, [0.2, 0, 0.3], 'in']), {
        pose: keys([5.9, 'point'], [7.1, 'run'], [7.9, 'raise']),
        from: 5.775,
      }),
      // the spear in flight, then standing in the sand of Asia
      fig('alexander-1-spear', keys<Vec3>([5.9, [-3.2, 3.1, -0.2]], [6.2, [-0.6, 3.4, -0.1]], [6.55, [1.7, 0, 0.1], 'in']), {
        h: 3.2,
        turn: keys([5.9, 64], [6.2, 44], [6.55, 26, 'in']),
        from: 5.9,
      }),
    ],
    captions: [say(2, 6.8, 'As the ship nears shore, Diodorus says, he hurls a spear into the sand. With that spear he claims Asia.')],
    sources: ['Diodorus 17.17.2', 'Arrian, Anabasis 1.11.6-7', 'Justin 11.5.10'],
  }),

  // the style draws no water: the reeds, the splash and the far bank say river
  stage('granicus', 16, {
    // Cleitus arriving as the second line says: the middle fell in the gap between the two
    still: 12.6,
    set: vase(),
    camera: { ...dolly({ from: [-5, 1.5, 9.4], to: [1.2, 1.7, 9], look: [[-4, 1.9, 0], [1.2, 2, 0]], t1: 16, fov: 38 }), keep: [7, 4.4] },
    cast: [
      // the Persian horse, where his charge meets it mid-scene
      army({ kit: 'horse-archer', v: { colour: 'bay' } }, [4.2, 0, -0.4], 5, { kind: 'stand', shape: 'line', gap: [2.2, 0], face: -1, seed: 41 }),
      fig(COMPANION, keys<Vec3>([0, [-10.4, 0, 0.2]], [9, [-4.8, 0, 0.2], 'out']), { pose: keys([0, 'gallop'], [9, 'stand']), motion: gallop(0.7) }),
      fig({ ...COMPANION, seed: 4 }, keys<Vec3>([0, [-12.2, 0, -0.2]], [9, [-6.6, 0, -0.2], 'out']), { pose: keys([0, 'gallop'], [9, 'stand']), motion: gallop(0.7) }),
      fig(riding({ arm: 'sword' }), keys<Vec3>([0, [-6.4, 0, 0.5]], [9, [1, 0, 0.5], 'out']), { pose: keys([0, 'gallop'], [9, 'rear']), motion: gallop(0.8) }),
      // a Persian on foot at his back, sword up; Cleitus the Black rides in and cuts him down
      ...falls({ ...PERSIAN, seed: 7 }, [-1.9, 0, 0.3], 12.2, { from: 10 }),
      fig({ ...COMPANION, seed: 9 }, keys<Vec3>([10.4, [-9.4, 0, 0.8]], [12, [-3.5, 0, 0.8], 'out']), { pose: keys([10.4, 'gallop'], [12, 'rear']), motion: gallop(2.4), from: 10.4 }),
      fig('reeds', [0, 0, 1], { h: 1.2, flat: true, crowd: { n: 5, shape: 'line', gap: [4, 0], jitter: 0, seed: 3 } }),
    ],
    fx: [
      fx('splash', [-2.4, 0, 0.6], { size: 2, drops: 50, colour: 'sea' }, { from: 4.6 }),
      fx('dust-cloud', [6, 0, -1.2], { width: 12 }),
    ],
    captions: [
      title(0.6, 3.5, 'The Granicus, May 334 BCE'),
      say(1.2, 6.6, 'Two white plumes on his helmet give him away as he rides across the river at the Persian cavalry.'),
      say(8.4, 6.8, 'A Persian splits his helmet. Cleitus the Black cuts down a second man raising a sword behind him.'),
    ],
    sources: ['Arrian, Anabasis 1.13-16 (1.15.7-8 for Cleitus)', 'Plutarch, Alexander 16', 'Diodorus 17.19-21'],
  }),

  // first person: the knot before you, the blade raised
  stage('gordion', 10.4, {
    chapter: 'The knot and the king',
    style: 'cinema',
    still: 8,
    set: SHRINE,
    camera: {
      keys: [k(0, view([0.1, 1.62, 3.4], [0, 1.02, -0.6], 44)), k(10.4, view([0, 1.58, 2.1], [0, 1.04, -0.6], 44), 'inOut')],
      rig: { kind: 'stand', amount: 0.6, hold: [{ kit: 'alexander-1-hold-blade', pose: 'raised' }] },
      keep: [2.8, 2.4],
    },
    cast: SHRINE_CAST('still'),
    fx: SHRINE_LIGHT,
    captions: [
      title(0.8, 3.5, 'Gordion, 333 BCE'),
      say(1.6, 6.8, "Untie this knot on the old wagon and you'll rule Asia, the story goes. Both ends lie buried inside."),
    ],
    sources: ['Arrian, Anabasis 2.3', 'Plutarch, Alexander 18.1-4', 'Curtius 3.1.14-18', 'Justin 11.7'],
  }),

  // the stroke is the cut: the blade has come down, the knot falls apart
  stage('gordion-cut', 7.4, {
    style: 'cinema',
    into: { kind: 'cut' },
    still: 3,
    set: SHRINE,
    camera: {
      keys: [k(0, view([0.1, 1.46, 1.95], [-0.1, 0.86, -0.6], 44, -3)), k(1.2, view([0, 1.54, 2.05], [0, 0.98, -0.6], 44), 'out'), k(7.4, view([0, 1.6, 2.6], [0, 1.02, -0.6], 44), 'inOut')],
      rig: { kind: 'stand', amount: 0.5, hold: [{ kit: 'alexander-1-hold-blade', pose: 'struck' }] },
      shake: keys([0, 0.7], [0.9, 0]),
      keep: [2.8, 2.4],
    },
    cast: SHRINE_CAST('cut'),
    fx: [...SHRINE_LIGHT, fx('flash', [0, 1.1, -0.5], { size: 1.8, strength: 0.4, decay: 0.4 }), fx('alexander-1-slash', [0.05, 1.02, -0.35], { size: 1.9, strength: 1.5, decay: 0.55 })],
    captions: [aside(1.2, 5.8, 'Most say he cuts it. Aristobulus, an eyewitness, says he pulls out the pin holding it.')],
    sources: ['Arrian, Anabasis 2.3.6-8 (Aristobulus)', 'Plutarch, Alexander 18.4'],
  }),

  // the device: the Alexander Mosaic as it lies on the floor, square-on and still
  stage('floor', 13, {
    style: 'mosaic',
    into: { kind: 'fade' },
    still: 3,
    set: ISSUS_FLOOR,
    camera: {
      keys: [k(0, view([-0.4, 1.9, 8.8], [-0.4, 1.9, 0], 36)), k(6, view([-0.4, 1.9, 8.8], [-0.4, 1.9, 0], 36), 'linear'), k(13, view([-1.4, 1.9, 8.4], [-1.2, 1.9, 0], 36), 'inOut')],
      keep: [10.5, 5.6],
    },
    cast: [
      // the mosaic's dead tree
      fig('alexander-1-bare-tree', [-6.6, 0, -1.4], { h: 5.2 }),
      fig('alexander-1-lances', [3.6, 0, -2.2], { h: 6.2 }),
      fig(ALEXANDER_MOSAIC, [-4.2, 0, 0], { pose: 'gallop', motion: HELD }),
      fig({ ...PERSIAN, seed: 3 }, [-1.7, 0, 0.5], { pose: 'fall', face: -1, motion: HELD }),
      fig({ ...PERSIAN, seed: 5 }, [-0.4, 0, 0.7], { pose: 'fight', face: -1, motion: HELD }),
      fig(DARIUS, [3.2, 0, -0.6], { pose: 'gallop', motion: HELD }),
    ],
    captions: [
      title(0.6, 3.5, 'The House of the Faun, Pompeii'),
      say(1.2, 6.6, 'Two centuries later a family in Pompeii commissions a floor. Over a million stones show him charging Darius.'),
      aside(8, 4.8, 'The Greek original was painted within a generation or so of his death.'),
    ],
    sources: ['the Alexander Mosaic (Naples, Museo Archeologico Nazionale, inv. 10020)', "Pliny, Natural History 35.110 (Philoxenus of Eretria's painting, a possible model)"],
  }),

  // the same picture, moving
  stage('issus', 18.4, {
    style: 'mosaic',
    into: { kind: 'cut' },
    set: ISSUS_FLOOR,
    // a phone follows the charge, not the whole floor (the floor scene has shown it all)
    camera: { ...dolly({ from: [-1.4, 1.9, 8.4], to: [3.4, 1.9, 8.8], look: [[-1.2, 1.9, 0], [3.8, 1.9, 0]], t1: 18.4, fov: 36 }), keep: [6.4, 4.4] },
    cast: [
      // the mosaic's dead tree
      fig('alexander-1-bare-tree', [-6.6, 0, -1.4], { h: 5.2 }),
      // the lances go down as the army breaks
      fig('alexander-1-lances', [3.6, 0, -2.2], { h: 6.2, turn: keys([0, 0], [8.6, 0], [10.4, -20, 'in']), show: keys([0, 1], [9.4, 1], [10.6, 0]) }),
      fig(ALEXANDER_MOSAIC, keys<Vec3>([0, [-4.2, 0, 0]], [6, [0.6, 0, 0], 'out']), { pose: keys([0, 'gallop'], [6, 'rear']), motion: gallop(0.8) }),
      fig({ ...PERSIAN, seed: 3 }, [-1.7, 0, 0.5], { pose: 'fall', face: -1, to: 1.2 }),
      fig({ ...PERSIAN, seed: 3 }, [-1.7, 0, 0.5], { pose: 'lie', face: -1, from: 0.95, to: 3 }),
      ...falls({ ...PERSIAN, seed: 5 }, [-0.4, 0, 0.7], 5.6, { face: -1, to: 7.4 }),
      fig(COMPANION, keys<Vec3>([4, [-8, 0, 0.6]], [10, [-3, 0, 0.6]]), { pose: 'gallop', motion: gallop(0.8), from: 4 }),
      fig({ ...COMPANION, seed: 6 }, keys<Vec3>([4.6, [-9.4, 0, -0.4]], [10.6, [-4.6, 0, -0.4]]), { pose: 'gallop', motion: gallop(0.8), from: 4.6 }),
      // he flees, still turned back
      fig(DARIUS, keys<Vec3>([0, [3.2, 0, -0.6]], [7, [3.2, 0, -0.6]], [18.4, [10, 0, -0.6], 'in']), { pose: 'gallop', motion: gallop(0.6) }),
      army(PERSIAN, [3.6, 0, 0.6], 6, { kind: 'run', speed: 2.4, dir: [1, 0, 0], shape: 'scatter', gap: [1.2, 0.6], seed: 51, from: 9 }),
    ],
    fx: [fx('dust-cloud', [2, 0, -1], { width: 14, size: 2.4, amount: 0.4 }, { from: 8 })],
    captions: [
      title(0.6, 3.5, 'Issus, November 333 BCE'),
      say(1.2, 6.6, 'On the narrow plain beside the sea, Alexander leads the Companions straight at Darius.'),
      say(8.2, 4.8, 'Darius wheels his chariot and runs. His army breaks behind him.'),
      aside(13.2, 5, "Arrian counts 100,000 Persian dead. Armies that size couldn't fit on this plain."),
    ],
    sources: ['Arrian, Anabasis 2.7-11 (2.11.8 for the dead)', 'Curtius 3.8-11', 'Diodorus 17.32-35', 'Plutarch, Alexander 20'],
  }),

  stage('tent', 16.8, {
    set: vase(),
    camera: { ...pushIn({ pos: [0, 1.5, 7], look: [0, 1.5, 0], t1: 16.8, by: 0.12, fov: 36 }), keep: [6, 3.6] },
    cast: [
      // set back and smaller: in the clay a big tent is a flat wall
      fig({ kit: 'tent', v: { kind: 'command' } }, [-0.4, 0, -3], { h: 3.6 }),
      fig({ kit: 'chest', v: { open: true } }, [3.4, 0, -0.6]),
      fig(ALEXANDER_CHLAMYS, [-1.5, 0, 0], { pose: keys([0, 'stand'], [12.8, 'point']) }),
      // the taller man, in front
      fig(HEPHAESTION, [-0.4, 0, 0.1]),
      fig(WOMAN(21), [1.3, 0, 0], { face: -1, pose: keys([0, 'stand'], [7.4, 'kneel'], [12.6, 'stand']) }),
      fig(WOMAN(22), [2.4, 0, -0.2], { face: -1 }),
      fig({ kit: 'child', v: { girl: true }, seed: 3 }, [2.9, 0, -0.1], { face: -1 }),
      fig(WOMAN(23), [3.3, 0, -0.3], { face: -1 }),
    ],
    captions: [
      say(0.8, 6.2, "Darius's family is in the camp. Alexander treats the king's mother, wife and children as royalty."),
      say(7.2, 5.6, 'His friend Hephaestion stands taller. The queen mother mistakes him for the king and bows.'),
      quote(13, 3.6, 'You made no mistake, Mother. He is Alexander too.', 'Alexander in the story Arrian tells, without vouching for it (Anabasis 2.12.6-8)'),
    ],
    sources: ['Arrian, Anabasis 2.12.3-8', 'Diodorus 17.37.5-6', 'Curtius 3.12.15-17', 'Plutarch, Alexander 21'],
  }),

  stage('tyre', 16, {
    // the walls burning under the second line: the middle fell in the gap between the two
    still: 12.4,
    chapter: 'Tyre and Egypt',
    set: vase(),
    camera: { ...dolly({ from: [-5, 2.2, 12.4], to: [2.6, 2.4, 11.6], look: [[-2.6, 2.6, 0], [3.4, 2.6, -1.6]], t1: 16, fov: 38 }), keep: [7.6, 5] },
    cast: [
      // the island city at the right
      fig({ kit: 'wall', v: { kind: 'greek' } }, [9.4, 0, -3], { h: 4.4 }),
      fig('tower', [4.6, 0, -2.8], { h: 6.2 }),
      fig({ kit: 'tower', seed: 2 }, [10.4, 0, -2.8], { h: 6.2 }),
      // the causeway out to it, the tower and the stone-thrower on its end
      fig('rock', [-5.2, 0, -1], { h: 0.7, flat: true, crowd: { n: 7, shape: 'line', gap: [1.5, 0], jitter: 0, seed: 7 } }),
      fig('siege-tower', [0.4, 0, -1.1], { pose: 'roll', h: 5.4 }),
      fig('catapult', [-3.2, 0, -1], { pose: 'fire', h: 2.4 }),
      // the men building it out, stone by stone
      fig({ kit: 'worker', seed: 3 }, [-7.4, 0, -0.6], { pose: 'work' }),
      fig({ kit: 'worker', seed: 7 }, [-5.6, 0, -0.5], { pose: 'work' }),
      fig({ kit: 'trireme', v: { sail: false } }, [7.4, 0, 1.4], { h: 2.8, face: -1, motion: { kind: 'float', speed: 0.12, amount: 0.12 } }),
    ],
    fx: [
      fx('arrows', [0, 0, 0], { from: [6, 6, -3], to: [0.4, 4, -1], n: 24, flight: 1.2, every: 2.2 }, { to: 9 }),
      fx('fire', [4.6, 5.8, -2.6], { size: 1.8 }, { from: 10.8 }),
      fx('fire', [9.4, 3.8, -2.8], { size: 1.6 }, { from: 11.6 }),
      fx('smoke', [4.6, 7.4, -2.6], { height: 24 }, { from: 11.4 }),
    ],
    captions: [
      title(0.6, 3.5, 'Tyre, 332 BCE'),
      say(1.2, 6.6, 'Tyre lies offshore on an island. Under fire from its walls, his men build a causeway out to sea.'),
      say(8.4, 6.4, 'Seven months later the walls give way. Arrian counts 8,000 dead and 30,000 sold into slavery.'),
    ],
    sources: ['Arrian, Anabasis 2.15-24 (2.24.4-5 for the numbers)', 'Diodorus 17.40-46', 'Curtius 4.2-4', 'Plutarch, Alexander 24-25'],
  }),

  ...ACT2B,
];
