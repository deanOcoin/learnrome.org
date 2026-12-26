import { army, aside, dolly, fadeIn, fadeOut, fig, fx, k, keys, pushIn, quote, ride, say, stage, title, view } from '../../../stage/dsl';
import type { Scene, SetSpec, Vec3 } from '../../../stage/script';
import {
  ALEXANDER,
  ALEXANDER_BOY,
  ALEXANDER_CHLAMYS,
  ALEXANDER_YOUTH,
  ARISTOTLE,
  BUCEPHALAS,
  BUCEPHALAS_BLACK,
  COMPANION,
  DARIUS,
  DIOGENES,
  HEPHAESTION,
  HOLD_BRIDLE_CALM,
  HOLD_BRIDLE_SHY,
  HOLD_REINS,
  OLYMPIAS,
  PELLA_PLAIN,
  PHALANX,
  PHILIP,
  PHILIP_THRONE,
  THEBAN,
  WAR_ELEPHANT,
  riding,
  shadowOf,
  vase,
} from './look';

/**
 * act 1, the boy and the horse (356 to 335 BCE): Pella, the horse no one could mount turned to face
 * the sun (first person), Aristotle at Mieza, Chaeronea, Philip's murder at Aigai, Diogenes asking
 * for his sun back (first person), and Thebes. the cast and the places are in look.ts.
 *
 * Diogenes comes before Thebes, not after as Plutarch tells it: the Greeks named him their general
 * at Corinth in 336, a year before Thebes rose, and the titles run in time order
 */

// a painted frieze holds its figures still: one frame of a moving pose, and the pot turns instead
const HELD = { kind: 'gallop', speed: 0 } as const;
const HELD_WALK = { kind: 'walk', speed: 0 } as const;

// the court at the far end of the plain, against the sun once he has turned the horse round
const COURT = (z: number) => [
  fig(PHILIP_THRONE, [-3.4, 0, z], { pose: 'sit', face: -1 }),
  army('crowd-person', [0.6, 0, z + 1], 6, { kind: 'stand', shape: 'line', gap: [1.1, 1], seed: 7 }),
];

/**
 * the plain below Pella with the sun a little higher than PELLA_PLAIN's: at 8 degrees the shadows
 * run to the horizon as streaks; at 13 they keep the shape of a boy and a rearing horse. the sun
 * is behind you here and ahead in the next scene, so the change never shows
 */
const SHADOW_PLAIN: SetSpec = { ...PELLA_PLAIN, sky: { ...PELLA_PLAIN.sky, sun: { az: 176, el: 13 } } };

/** Corinth, the cypress grove outside the walls: the sun behind you and low, so your shadow reaches him */
const CRANEION: SetSpec = {
  // the sun straight behind you, so your shadow runs straight ahead and lies across him
  sky: { preset: 'afternoon', sun: { az: 179, el: 15 }, clouds: 0.25, tint: 'saffron' },
  // pale dust, so the shadow you cast on it is dark enough to see
  ground: { kind: 'sand' },
  fog: { density: 0.3 },
  far: [
    { kind: 'hills', z: -600, h: 50, seed: 4 },
    { kind: 'mountains', z: -3200, h: 600, seed: 9 },
  ],
  light: { from: 'right' },
};

export const ACT1: readonly Scene[] = [
  // the hook: the pot turning under your hand, his whole life in one frieze
  stage('pot', 15.4, {
    chapter: 'The boy and the horse',
    still: 7,
    set: vase(),
    camera: { ...dolly({ from: [-9.5, 1.7, 9.5], to: [12, 2, 10], look: [[-9.5, 1.8, 0], [12, 2.2, 0]], t1: 15.4, fov: 36, ease: 'linear' }), keep: [7, 4.4] },
    cast: [
      fig(BUCEPHALAS, [-9.6, 0, 0], { pose: 'rear', face: -1, motion: HELD }),
      fig('tree-olive', [-7.2, 0, -0.6], { h: 2.4 }),
      fig(ARISTOTLE, [-6, 0, 0], { pose: 'point' }),
      fig(ALEXANDER_YOUTH, [-5, 0, 0], { pose: 'sit', face: -1 }),
      fig(riding({ arm: 'lance' }), [-1.8, 0, 0], { pose: 'gallop', motion: HELD }),
      army(PHALANX, [1.6, 0, -0.4], 6, { kind: 'stand', rows: 2, gap: [0.8, 0.5], seed: 11 }),
      fig(DARIUS, [7.2, 0, 0], { pose: 'gallop', motion: HELD }),
      fig(WAR_ELEPHANT, [14, 0, 0], { pose: 'walk', face: -1, motion: HELD_WALK }),
    ],
    captions: [
      title(0.8, 3.5, 'Macedon, 356 to 323 BCE'),
      say(1.4, 6.6, "Alexander marches an army from Greece to India. At thirty-two he's dead."),
      aside(8.4, 7, 'Arrian, our most careful guide, writes four centuries later from the lost memoirs of Ptolemy and Aristobulus.'),
    ],
    sources: ['Arrian, Anabasis 7.28.1 and preface 1-2 (Ptolemy and Aristobulus)', 'Plutarch, Alexander 75-77'],
  }),

  stage('pella', 13, {
    set: vase(),
    // the whole frieze inside the frame, the queen at one end and the racehorse at the other
    camera: { ...pushIn({ pos: [-0.2, 1.5, 8.2], look: [-0.2, 1.5, 0], t1: 13, by: 0.1, fov: 36 }), keep: [7, 3.8] },
    cast: [
      // two panels, as a painter divides a pot: the queen at Pella, and the king away at war
      fig(OLYMPIAS, [-3.3, 0, 0]),
      fig('tree-olive', [-2.35, 0, -0.5], { h: 1.8 }),
      // 356: two years before the arrow at Methone, so both his eyes
      fig({ ...PHILIP, v: { carry: 'scroll', eye: 'whole' } }, [-1.3, 0, 0]),
      // three messengers come in one after another: the battle won, the race won, the son born
      ...([[3, -0.15, 0, 0.4], [5, 0.65, -0.1, 1.4], [9, 1.45, 0, 2.4]] as const).map(([seed, x, z, t]) =>
        fig({ kit: 'crowd-person', seed }, keys<Vec3>([0, [x + 4.2, 0, z]], [t, [x + 4.2, 0, z]], [t + 2.6, [x, 0, z], 'out']), {
          face: -1,
          pose: keys([0, 'walk'], [t + 2.6, seed === 3 ? 'point' : 'stand']),
          motion: { kind: 'walk', speed: 1.6 },
          show: keys([0, 0], [t, 0], [t + 0.5, 1]),
        }),
      ),
      fig({ kit: 'horse', v: { colour: 'bay', tack: true } }, [2.9, 0, -0.2], { face: -1 }),
    ],
    captions: [
      title(0.6, 3.5, 'Pella, summer 356 BCE'),
      say(1.4, 6.8, "One day brings Philip news of a victory, an Olympic win for his racehorse and a son's birth, Plutarch says."),
      aside(8.4, 4.6, 'That same day, they say, the temple of Artemis burns at Ephesus.'),
    ],
    sources: ['Plutarch, Alexander 3.5-3.8', 'Justin 12.16'],
  }),

  stage('horse-fair', 13, {
    set: vase({ weather: { kind: 'dust', amount: 0.2 } }),
    camera: { ...dolly({ from: [-2.8, 1.5, 8.6], to: [-0.2, 1.6, 8], look: [[-2, 1.7, 0], [0, 1.7, 0]], t1: 13, fov: 36 }), keep: [7, 3.8] },
    cast: [
      fig({ kit: 'general', v: { helmet: false, beard: 'full' }, seed: 12 }, [-5.9, 0, -0.4]),
      fig({ kit: 'general', v: { helmet: false, beard: 'full' }, seed: 11 }, [-5.1, 0, -0.4]),
      fig(PHILIP_THRONE, [-4.1, 0, 0], { pose: 'sit' }),
      fig(ALEXANDER_BOY, [-2.3, 0, 0.2], { pose: keys([0, 'stand'], [7.4, 'point']) }),
      // the grooms: one with his arms up as the horse comes down at him, one thrown to his knees
      fig({ kit: 'crowd-person', seed: 2 }, [-0.3, 0, 0.3], { pose: keys([0, 'raise'], [4.2, 'stand'], [5.4, 'raise']) }),
      fig(BUCEPHALAS, [1.2, 0, 0], { face: -1, pose: keys([0, 'rear'], [4.2, 'stand'], [5.4, 'rear'], [9, 'stand'], [10, 'rear']) }),
      fig({ kit: 'crowd-person', seed: 4 }, [2.8, 0, -0.3], { pose: 'kneel', face: -1 }),
    ],
    captions: [
      say(0.8, 6.6, 'A Thessalian wants thirteen talents for a black horse he offers Philip. Alexander is about twelve.'),
      say(7.8, 5, 'No one can mount Bucephalas. Alexander bets the full price that he can.'),
    ],
    sources: ['Plutarch, Alexander 6.1-6.4', 'Pliny, Natural History 8.154 (who gives sixteen talents)', 'Arrian, Anabasis 5.19.5'],
  }),

  // first person: the horse rears at his own shadow, the low sun at your back
  stage('shadow', 9, {
    style: 'cinema',
    still: 4.5,
    set: SHADOW_PLAIN,
    camera: {
      keys: [
        k(0, view([0, 1.55, 0], [0.4, 0.1, -16], 50)),
        k(6.4, view([0, 1.55, -0.3], [-1.2, 0.2, -16], 50), 'inOut'),
        // the turn begins
        k(9, view([0, 1.55, -0.4], [-12, 1, -20], 50), 'in'),
      ],
      rig: { kind: 'stand', amount: 0.8, hold: [HOLD_BRIDLE_SHY] },
      shake: keys([0, 0.25], [2, 0.6], [3, 0.2], [5, 0.55], [6, 0.15], [9, 0.1]),
      keep: [6, 3.4],
    },
    cast: [
      fig('tree-olive', [-14, 0, -40], { h: 6 }),
      fig('tree-olive', [22, 0, -60], { h: 7, face: -1 }),
      // the grooms backing off
      fig({ kit: 'crowd-person', seed: 2 }, keys<Vec3>([0, [-5.4, 0, -9]], [9, [-8.2, 0, -10.4]]), { pose: 'walk', face: -1, motion: { kind: 'walk', speed: 0.35 } }),
      fig({ kit: 'crowd-person', seed: 4 }, keys<Vec3>([0, [5.2, 0, -11]], [9, [7.8, 0, -12]]), { pose: 'walk', motion: { kind: 'walk', speed: 0.31 } }),
      // behind the camera, out of the picture: the boy and the horse, whose shadows the sun throws ahead
      shadowOf(ALEXANDER_BOY, keys<Vec3>([0, [0.3, 0, 0.8]], [9, [0.3, 0, 0.4]]), { eye: [0, 1.55, 0] }),
      shadowOf(BUCEPHALAS_BLACK, [-0.9, 0, 1.3], { eye: [0, 1.55, 0], ahead: [-0.9, 0, -4], pose: keys([0, 'rear'], [2.2, 'stand'], [3.4, 'rear'], [5.6, 'stand']) }),
    ],
    captions: [say(1.2, 6.4, 'The boy spots what the others missed. Bucephalas shies away from his own shadow.')],
    sources: ['Plutarch, Alexander 6.5-6.6'],
  }),

  // the same plain and the same sun: the camera carries the turn round until the sun is ahead
  stage('sun', 10, {
    style: 'cinema',
    into: { kind: 'cut' },
    still: 6,
    set: PELLA_PLAIN,
    camera: {
      keys: [
        k(0, view([0, 1.55, -0.4], [-30, 1.4, -6], 50)),
        k(3.2, view([0, 1.55, -0.4], [-3, 1.6, 30], 50), 'out'),
        k(10, view([0, 1.55, -0.2], [0.6, 1.7, 30], 48), 'inOut'),
      ],
      rig: { kind: 'stand', amount: 0.5, hold: [HOLD_BRIDLE_CALM] },
      keep: [6, 3.4],
    },
    cast: [...COURT(36), fig('tree-cypress', [9, 0, 48], { h: 12 })],
    fx: [fx('glow', [0, 5, 80], { size: 34, strength: 0.55, colour: 'flame' })],
    captions: [say(1.2, 6.6, "He turns Bucephalas toward the sun, strokes him until he's still and swings onto his back.")],
    sources: ['Plutarch, Alexander 6.6-6.7'],
  }),

  // the first ride, toward the sun and back to his father
  stage('gallop', 11, {
    style: 'cinema',
    into: { kind: 'cut' },
    set: PELLA_PLAIN,
    camera: ride({ path: [[0, 0, -30], [1.5, 0, 0], [0, 0, 40]], t1: 11, rig: 'gallop', hold: [HOLD_REINS], fov: 52, shake: 0.12 }),
    cast: [
      fig('tree-olive', [-9, 0, -10], { h: 6 }),
      fig('tree-olive', [9, 0, 12], { h: 6.5, face: -1 }),
      fig('tree-olive', [-10, 0, 30], { h: 7 }),
      fig('rock', [4, 0, 6], { h: 1 }),
      fig(PHILIP_THRONE, [6.4, 0, 74], { pose: 'sit', face: -1 }),
      army('crowd-person', [10.6, 0, 75], 6, { kind: 'stand', shape: 'line', gap: [1.1, 1], seed: 7 }),
    ],
    fx: [fx('glow', [0, 5, 140], { size: 40, strength: 0.5, colour: 'flame' })],
    captions: [
      say(1.4, 4.8, 'As the boy rides back, Plutarch says, Philip weeps for joy.'),
      quote(6.6, 4.4, 'My son, find a kingdom to match you. Macedon is too small for you.', 'Philip, in Plutarch (Alexander 6.8)'),
    ],
    sources: ['Plutarch, Alexander 6.7-6.8'],
  }),

  stage('mieza', 14, {
    // inside the second line: the middle fell on a line's first or last instant, when it shows no words
    still: 10.5,
    chapter: "Aristotle's pupil",
    set: vase(),
    camera: { ...pushIn({ pos: [0.2, 1.5, 7.2], look: [0.2, 1.45, 0], t1: 14, by: 0.12, fov: 36 }), keep: [6, 3.6] },
    cast: [
      // the grove: a tree at each end of the frieze, whole, as a painter closes a scene (oaks at
      // the edges were cut to floating crowns)
      fig('tree-olive', [-2.95, 0, -0.5], { h: 2.5 }),
      fig('tree-olive', [3.3, 0, -0.5], { h: 2.3, face: -1 }),
      fig(ARISTOTLE, [-1.6, 0, 0], { pose: keys([0, 'stand'], [3, 'point']) }),
      fig(ALEXANDER_YOUTH, [0.2, 0, 0], { pose: 'sit', face: -1 }),
      fig(HEPHAESTION, [1.25, 0, -0.2], { face: -1 }),
      fig({ kit: 'scholar', seed: 6 }, [2.3, 0, 0], { pose: 'sit', face: -1 }),
    ],
    captions: [
      say(0.8, 6.2, 'In a grove sacred to the nymphs at Mieza, Philip has Aristotle teach the boy.'),
      say(7.4, 6.4, "Under his pillow lie a dagger and Aristotle's text of the Iliad. Plutarch says it's a lifelong habit."),
    ],
    sources: ['Plutarch, Alexander 7.2-7.4 and 8.2', 'Curtius 3.12.16 (Hephaestion brought up with him)'],
  }),

  stage('chaeronea', 14, {
    set: vase({ weather: { kind: 'dust', amount: 0.25 } }),
    camera: { ...dolly({ from: [-6, 1.4, 10], to: [3, 1.6, 9.4], look: [[-5, 1.8, 0], [3.6, 1.8, 0]], t1: 14, fov: 38 }), keep: [7, 4.4] },
    cast: [
      // the Theban line, and the four men nearest him, who fall where he strikes it
      army(THEBAN, [7.6, 0, -0.6], 8, { kind: 'stand', shape: 'line', gap: [0.95, 0], pose: 'fight', face: -1, seed: 31 }),
      ...[0.4, 1.35, 2.3, 3.25].flatMap((x, i) => {
        // a falling pose loops: it plays once, then he lies where he fell
        const t = 8.4 + i * 0.3;
        const at: Vec3 = [x, 0, -0.6];
        const man = { ...THEBAN, seed: 33 + i };
        return [fig(man, at, { face: -1, pose: 'fight', to: t + 0.25 }), fig(man, at, { face: -1, pose: 'fall', from: t, to: t + 1.2 }), fig(man, at, { face: -1, pose: 'lie', from: t + 0.95 })];
      }),
      ...([[-14, -2.4, 0.3, 4], [-16, -4.3, -0.3, 6], [-18.2, -6.1, 0.6, 8]] as const).map(([x0, x1, z, seed]) =>
        fig({ ...COMPANION, seed }, keys<Vec3>([0, [x0, 0, z]], [8, [x1, 0, z], 'out']), { pose: keys([0, 'gallop'], [8, 'rear']), motion: { kind: 'gallop', speed: 1.5 } }),
      ),
      fig(riding({ arm: 'sword' }), keys<Vec3>([0, [-11, 0, 0.9]], [7, [1.4, 0, 0.9], 'out']), { pose: keys([0, 'gallop'], [7, 'rear']), motion: { kind: 'gallop', speed: 1.8 } }),
    ],
    fx: [fx('dust-cloud', [0, 0, -0.2], { width: 18, size: 2, amount: 0.4 })],
    captions: [
      title(0.6, 3.5, 'Chaeronea, 338 BCE'),
      say(1.2, 6.4, "At eighteen Alexander commands his father's left wing against the armies of Thebes and Athens."),
      say(8, 5.8, 'He breaks the Theban line. The Sacred Band, three hundred strong, falls where it stands.'),
    ],
    sources: ['Diodorus 16.85-86', 'Plutarch, Alexander 9.2-3', 'Plutarch, Pelopidas 18.5'],
  }),

  // the procession goes right, the statues first; Philip walks alone behind them, his guards held back
  stage('aigai', 15, {
    chapter: 'King at twenty',
    // the still is the son hailed, which the chapter's title names; reduced motion shows only it
    still: 12.6,
    set: vase(),
    camera: { ...dolly({ from: [0.4, 1.6, 8.6], to: [-2.2, 1.6, 7.6], look: [[0.6, 2, 0], [-2.4, 1.8, 0]], t1: 15, fov: 36 }), keep: [7, 4] },
    cast: [
      fig('theatre-greek', [0, 0, -36], { h: 12 }),
      // the twelve gods (the painter shows six), and last Philip's own statue, gone on ahead of him
      ...[1.4, 2.6, 3.8, 5, 6.2, 7.4].map((x, i) => fig({ kit: 'statue', v: { kind: 'god' }, seed: i + 1 }, [x + 1.2, 0, -0.5], { h: 2.6 })),
      fig({ kit: 'statue', v: { kind: 'emperor' }, seed: 8 }, [1.2, 0, -0.4], { h: 2.6 }),
      fig(PHILIP, keys<Vec3>([0, [-3.6, 0, 0]], [6, [-1.2, 0, 0]]), { pose: keys([0, 'walk'], [6, 'stand']), motion: { kind: 'walk', speed: 0.4 }, show: fadeOut(10.6, 0.8) }),
      fig({ kit: 'hoplite', seed: 2 }, [-5.4, 0, -0.2], { pose: keys([0, 'stand'], [11.6, 'raise']) }),
      fig({ kit: 'hoplite', seed: 3 }, [-6.2, 0, -0.3], { pose: keys([0, 'stand'], [12, 'raise']) }),
      fig({ kit: 'hoplite', seed: 4 }, [-7, 0, -0.4], { pose: keys([0, 'stand'], [12.3, 'raise']) }),
      // Pausanias, one of the bodyguards, comes up behind him
      fig({ kit: 'general', v: { helmet: false, beard: 'short' }, seed: 13 }, keys<Vec3>([0, [-4.7, 0, 0.1]], [8.4, [-4.7, 0, 0.1]], [9.4, [-2.2, 0, 0.1]]), {
        pose: keys([0, 'stand'], [8.4, 'run'], [9.4, 'fight']),
        motion: { kind: 'run', speed: 3 },
        show: fadeOut(10.6, 0.8),
      }),
      // and the army hails his son
      fig(ALEXANDER, [-2.2, 0, 0], { pose: 'raise', show: fadeIn(11.2, 1) }),
    ],
    captions: [
      title(0.6, 3.5, 'Aigai, 336 BCE'),
      say(1.2, 6.8, "Statues of the twelve gods lead Philip into the theater at his daughter's wedding. His own goes with them."),
      say(8.4, 6.4, "Pausanias, one of his bodyguards, stabs him. The army hails Alexander king. He's twenty."),
    ],
    sources: ['Diodorus 16.91-94', 'Aristotle, Politics 1311b', 'Plutarch, Alexander 10.4-6', 'Arrian, Anabasis 1.1.1'],
  }),

  // first person: you walk up and stand over him, then step out of his sun
  stage('diogenes', 17, {
    style: 'cinema',
    still: 10,
    set: CRANEION,
    camera: {
      keys: [
        k(0, view([0.2, 1.7, 6], [0.3, 0.95, -6], 46)),
        // standing over him, looking down: your shadow on the ground between you
        k(6, view([0.2, 1.7, 2.9], [0.35, 0.36, -3], 46), 'inOut'),
        k(11.6, view([0.2, 1.7, 2.9], [0.35, 0.34, -3], 46), 'linear'),
        k(14.4, view([2.3, 1.7, 2.7], [0.4, 0.78, -4.4], 46), 'inOut'),
        k(17, view([2.5, 1.7, 2.9], [0.6, 1, -6], 46), 'linear'),
      ],
      rig: { kind: 'stand', amount: 0.5 },
      keep: [4.5, 3],
    },
    cast: [
      fig(DIOGENES, [0, 0, -1.6], { pose: keys([0, 'bask'], [8.2, 'look'], [9.4, 'wave'], [14.6, 'bask']) }),
      // the Cynics took their name from the dog
      fig('dog', [1.75, 0, -1], { pose: 'stand', face: -1 }),
      // the cypress grove of the Craneion
      fig('tree-cypress', [-9, 0, -44], { h: 8 }),
      fig('tree-cypress', [-13, 0, -56], { h: 9.5 }),
      fig('tree-cypress', [10, 0, -50], { h: 8.5, face: -1 }),
      fig('tree-cypress', [15, 0, -64], { h: 10, face: -1 }),
      // a little to the right of the eye, so the shadow's head and shoulders fall on him, not the jar
      shadowOf(ALEXANDER_CHLAMYS, keys<Vec3>([0, [0.45, 0, 6.8]], [6, [0.45, 0, 3.7], 'inOut'], [11.6, [0.45, 0, 3.7]], [14.4, [2.3, 0, 3.5], 'inOut'], [17, [2.5, 0, 3.7]]), { eye: [0.2, 1.7, 6] }),
    ],
    // his sun: on him as you come up, gone while you stand in it, back when you step aside
    fx: [
      fx('light-shaft', [0.5, 9, -1.6], { angle: 14, length: 10, width: 2.4, strength: 0.4, shafts: 2 }, { to: 6.2 }),
      fx('light-shaft', [0.5, 9, -1.6], { angle: 14, length: 10, width: 2.4, strength: 0.45, shafts: 2 }, { from: 13.8 }),
    ],
    captions: [
      title(0.8, 3.5, 'Corinth, 336 BCE'),
      say(1.6, 6.4, 'The Greeks choose him to lead them against Persia. Philosophers come to see him. Diogenes stays put.'),
      quote(8.4, 3.6, 'Stand a little out of my sun.', 'Diogenes, asked if he wanted anything (Plutarch, Alexander 14.4)'),
      quote(12.6, 4.2, 'If I were not Alexander, I would be Diogenes.', 'Alexander, walking away (Plutarch, Alexander 14.5)'),
    ],
    sources: ['Plutarch, Alexander 14.1-5', 'Diogenes Laertius 6.23 and 6.38 (the jar, and the same story)'],
  }),

  stage('thebes', 13.4, {
    still: 9.6,
    set: vase({ weather: { kind: 'embers', amount: 0.4 } }),
    camera: { ...pushIn({ pos: [1, 1.7, 9], look: [1, 2.2, -2], t1: 13, by: 0.12, fov: 38 }), keep: [7, 4.4] },
    cast: [
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-7.2, 0, -5], { h: 4.5 }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [7.2, 0, -5], { h: 4.5 }),
      fig('tower', [-2.6, 0, -4.8], { h: 6.4 }),
      fig({ kit: 'tower', seed: 2 }, [5.6, 0, -4.8], { h: 6.4 }),
      // Pindar's house, left standing
      fig({ kit: 'house-greek', seed: 9 }, [1.4, 0, -2.4], { h: 2.6 }),
      army(PHALANX, [-6, 0, 0], 8, { kind: 'stand', rows: 2, gap: [0.8, 0.6], seed: 21 }),
      // the rest led away to be sold
      army('crowd-person', [1.2, 0, 0.3], 5, { kind: 'walk', shape: 'line', gap: [1.1, 0], speed: 0.45, dir: [1, 0, 0], seed: 2, from: 7.8 }),
    ],
    fx: [
      fx('fire', [-4.6, 4.2, -5.6], { size: 2.6 }),
      fx('fire', [0.4, 4.2, -5.8], { size: 2.2 }),
      fx('fire', [3.6, 4.2, -5.6], { size: 2.8 }),
      fx('smoke', [-4.6, 6.2, -5.6], { height: 30 }),
      fx('smoke', [3.6, 6.2, -5.6], { height: 30 }),
    ],
    captions: [
      title(0.6, 3.5, 'Thebes, 335 BCE'),
      say(1.2, 6.4, 'Thebes rebels on a false report of his death. Alexander takes the city. Diodorus counts six thousand dead.'),
      say(8, 5.2, "The survivors are sold. Only the temples and the poet Pindar's house escape destruction."),
    ],
    sources: ["Arrian, Anabasis 1.7-9 (1.9.10 for Pindar's house)", 'Diodorus 17.8-14', 'Plutarch, Alexander 11'],
  }),
];
