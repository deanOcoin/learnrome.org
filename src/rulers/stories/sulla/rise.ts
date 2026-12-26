import { army, crowd, dolly, fig, fx, globe, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { board, CORFINIUM, felix, MARIAN, NOLA, people, ROME, SULLA_ARMED, SULLA_SEATED, SULLAN, SULLAN_SIGNUM, sullans } from './kit';

/**
 * the hook, the ring and the first march on Rome. the story opens on the device: a white board
 * with names on it, nailed to a wall in the Forum, and the gilded horseman of Sulla Felix.
 */

export const RISE: readonly Scene[] = [
  stage('board', 15, {
    chapter: 'Sulla the lucky',
    set: {
      sky: { preset: 'morning', sun: { az: -40, el: 12 }, clouds: 0.3 },
      ground: { kind: 'stone' },
      fog: { density: 0.3 },
      far: [{ kind: 'city', z: -700, h: 70, v: { city: 'generic' }, seed: 3 }],
      light: { from: 'left' },
    },
    // in on the boards for the first line, then across to the gilded horseman for the second, so a
    // phone held upright, which sees only the keep box, finds the statue the caption names
    camera: {
      keys: [
        k(0, { pos: [0.6, 1.75, 10], look: [0.0, 2.3, -4], fov: 38 }),
        k(6.8, { pos: [0.9, 1.82, 8.2], look: [0.6, 2.35, -4], fov: 38 }, 'inOut'),
        k(13.4, { pos: [3.3, 1.95, 6.6], look: [3.7, 2.55, -4], fov: 38 }, 'inOut'),
      ],
      keep: [7.2, 4.2],
    },
    cast: [
      // a wall of cut stone in the Forum, the boards nailed along it
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-6, 0, -5], { h: 6.5, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [14, 0, -5], { h: 6.5, flat: true }),
      board([-0.6, 1.25, -4.9], 0),
      board([-3.6, 1.4, -4.9], 4, { turn: 2 }),
      board([2.3, 1.3, -4.9], 9, { turn: -1.5 }, 12),
      // a new one going up: a man knocking in its nails
      fig({ kit: 'worker', seed: 5 }, [3.75, 0, -4.5], { pose: 'work', face: -1 }),
      // the gilded horseman on his pedestal: Sulla, Felix
      ...felix([5.3, 0, -4.3], 0.82),
      fig('basilica', [-30, 0, -46], { h: 22 }),
      // the people who come to read, and the ones who keep their distance
      crowd('crowd-person', [-0.6, 0, -3.2], 9, { spread: 0.9, seed: 4, variants: people(9) }),
      fig({ kit: 'citizen', seed: 12 }, [0.9, 0, -3.6], { pose: 'point', face: -1 }),
      fig({ kit: 'citizen', seed: 8 }, [-4.6, 0, -1.4], { face: 1 }),
    ],
    captions: [
      title(1, 3.6, 'Rome, 81 BCE'),
      say(0.8, 6.6, 'A white board in the Forum fills with names. Anyone who kills a man on the list gets paid.'),
      say(7.8, 6.6, "There's the man behind the lists. His gilded statue on horseback calls him Sulla Felix, the lucky."),
    ],
    sources: ['Plutarch, Sulla 31', 'Appian, Civil Wars 1.95-97', 'Velleius Paterculus 2.28'],
    still: 11,
  }),

  stage('ring', 15, {
    into: { kind: 'ink' },
    set: {
      sky: { preset: 'afternoon', sun: { az: 50, el: 20 }, clouds: 0.2 },
      ground: { kind: 'sand' },
      fog: { density: 0.3 },
      far: [
        { kind: 'camp', z: -260, h: 6, seed: 2 },
        { kind: 'dunes', z: -900, seed: 5 },
      ],
      light: { from: 'right' },
    },
    camera: {
      ...pushIn({ pos: [0.45, 1.6, 8.2], look: [0.45, 1.45, -3.2], t1: 15, by: 0.2, fov: 36 }),
      // a phone sees the keep box, and the closed ring about three fifths of it: the group fits
      keep: [5.6, 3.6],
    },
    cast: [
      fig({ kit: 'tent', v: { kind: 'command' } }, [0.8, 0, -9], { h: 5.2 }),
      // as Sulla's son later put it on a coin: Sulla raised on his seat, King Bocchus kneeling
      // to hand over Jugurtha, who kneels behind him, his hands bound
      fig('sulla-dais', [1.35, 0, -3.4], { h: 0.9 }),
      fig(SULLA_SEATED, [1.65, 0.9, -3.35], { pose: 'sit', face: -1 }),
      // Bocchus bearded and cloaked, a letter of surrender in his hand; Jugurtha bareheaded behind
      // him. (the kit's robed king wears the accent, and the print keeps its one red for Sulla)
      fig({ kit: 'scholar', seed: 21 }, [0.3, 0, -3.1], { pose: 'kneel', face: 1 }),
      fig({ kit: 'citizen', seed: 26 }, [-0.75, 0, -3.25], { pose: 'kneel', face: 1 }),
      fig({ ...SULLAN, seed: 5 }, [-3.4, 0, -4.4], { pose: 'stand', face: 1 }),
      fig({ ...SULLAN_SIGNUM, seed: 6 }, [4.1, 0, -4.6], { pose: 'stand', face: -1 }),
      fig('tree-palm', [-6.5, 0, -11], { h: 9 }),
      fig('tree-palm', [7.4, 0, -13], { h: 10, face: -1 }),
      fig('spears', [-4.6, 0, -5.6], { h: 2.2 }),
      // the bezel of the ring closes in: the scene becomes the picture cut in its stone
      fig('sulla-bezel', [0, 0, -1], { on: 'camera', h: 4, grow: keys([0, 3.2], [7.6, 3.2], [10.4, 1.15, 'inOut']), show: keys([0, 0], [7.5, 0], [7.8, 1]) }),
    ],
    captions: [
      title(0.8, 3.6, 'Mauretania, 105 BCE'),
      say(0.8, 6.6, "Years earlier Sulla, still Marius's young quaestor, persuades a king to give up his son-in-law Jugurtha."),
      say(7.8, 6.8, 'Sulla has the scene carved into his signet ring and uses that seal for life. Marius never forgives him.'),
    ],
    sources: ['Plutarch, Sulla 3 and Marius 10', 'Sallust, Jugurthine War 105-113', 'Pliny the Elder, Natural History 37.8-9', 'Crawford, Roman Republican Coinage 426/1'],
    still: 12,
  }),

  globe('italy', 14.8, {
    chapter: 'The march on Rome',
    year: keys([0, -91], [6.6, -89], [8.2, -88]),
    roman: keys([0, 'social-war-91bce'], [8.2, 'sulla-march-88bce']),
    shots: [k(0, { at: [13.6, 42.2], d: 0.3 }), k(7, { at: [13.6, 41.6], d: 0.24 }, 'inOut'), k(14.8, { at: [13.4, 41.5], d: 0.2 }, 'inOut')],
    routes: [{ id: 'march', path: [NOLA, [14.25, 41.08], [13.33, 41.6], ROME], from: 9, to: 13.4, ink: 'rome' }],
    marks: [
      // the state was Italia; its capital, Corfinium, was renamed Italica (Strabo 5.4.2, Velleius 2.16)
      { id: 'italia', at: CORFINIUM, text: 'Corfinium, renamed Italica', glyph: 'city', from: 1.4, to: 7.8 },
      { id: 'nola', at: NOLA, text: 'Nola', glyph: 'siege', from: 6.8 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 8.4 },
    ],
    lit: [
      { target: { region: 'samnium' }, from: 0.8, to: 7.6, ink: 'rival', pulse: true },
      { target: { region: 'picenum' }, from: 0.8, to: 7.6, ink: 'rival', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.6, "In 91 BCE Rome's Italian allies, denied citizenship for a generation, revolt and found their state, Italia."),
      say(7.6, 7.0, "Rome wins by granting the vote. In 88 a law gives Sulla's eastern command to Marius. Sulla marches on Rome."),
    ],
    sources: ['Appian, Civil Wars 1.39-57', 'Plutarch, Sulla 6-9', 'Velleius Paterculus 2.15-19'],
    still: 5,
  }),

  stage('march', 15, {
    into: { kind: 'dip' },
    set: {
      sky: { preset: 'afternoon', sun: { az: -50, el: 14 }, clouds: 0.35 },
      ground: { kind: 'stone' },
      fog: { density: 0.28 },
      far: [{ kind: 'city', z: -520, h: 60, v: { city: 'generic' }, seed: 6 }],
      light: { from: 'left' },
    },
    // the pan stops short of the gate's middle so a phone keeps the burning roofs on its left
    camera: { ...dolly({ from: [-7, 1.5, 11], to: [-3.5, 1.6, 9.6], look: [[-1.4, 4.4, -24], [0.2, 4.8, -24]], t1: 15, fov: 40 }), keep: [16, 8] },
    cast: [
      // the Esquiline gate and the old wall of cut stone either side of it
      fig('gate', [3, 0, -27], { h: 14 }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [-21, 0, -28], { h: 7.5, flat: true }),
      fig({ kit: 'wall', v: { kind: 'greek' } }, [27, 0, -28], { h: 7.5, flat: true }),
      // the houses inside, and the people on their roofs throwing tiles
      fig('insula', [-11, 0, -40], { h: 15 }),
      fig('insula', [16, 0, -44], { h: 17, face: -1 }),
      army({ kit: 'crowd-person', pose: 'raise' }, [-11, 15, -39.6], 5, { kind: 'stand', shape: 'line', gap: [1.4, 0], pose: 'raise', variants: people(5, 40), seed: 7 }),
      army({ kit: 'crowd-person', pose: 'raise' }, [16, 17, -43.6], 4, { kind: 'stand', shape: 'line', gap: [1.5, 0], pose: 'raise', variants: people(4, 50), seed: 8 }),
      // the legion marching in under the arch, the near ranks close by
      army(SULLAN, [-10, 0, -14], 36, { kind: 'march', rows: 3, gap: [1.5, 1.6], speed: 1.0, dir: [1, 0, -0.45], variants: [...sullans(4), SULLAN_SIGNUM], seed: 3 }),
      // Sulla on foot, a torch raised, and the archers he orders to shoot fire at the roofs
      fig(SULLA_ARMED, [-3.4, 0, -3.6], { pose: 'raise', face: 1 }),
      // the torch in his raised fist: its pole from the hand up, the flame on top (fx below)
      fig('torch', [-3.02, 1.45, -3.5], { h: 0.8, pose: 'burn' }),
      army('archer', [-6.4, 0, -5.4], 3, { kind: 'stand', shape: 'line', gap: [1.3, 0.6], pose: 'fight', seed: 9 }),
      // the few the city could raise against him
      army(MARIAN, [9, 0, -22], 5, { kind: 'stand', shape: 'line', gap: [1.4, 0], pose: 'fight', face: -1, seed: 10 }),
    ],
    fx: [
      fx('arrows', [0, 0, 0], { from: [-6, 2, -5.4], to: [-11, 15.5, -39.5], n: 9, spread: 3, flight: 1.6, height: 10, every: 5.2, volleys: 2 }, { from: 6.5 }),
      fx('arrows', [0, 0, 0], { from: [-6, 2, -5.4], to: [16, 17, -43.5], n: 9, spread: 3, flight: 1.6, height: 10, every: 5.2, volleys: 2 }, { from: 9.1 }),
      fx('fire', [-13, 13.6, -39.2], { size: 4.2, width: 5, embers: 0.7 }, { from: 8.2 }),
      // the second roof nearer the gate, where a phone's narrower picture still catches it
      fx('fire', [-7.0, 13.8, -39.2], { size: 3, width: 3.5, embers: 0.5 }, { from: 9.2 }),
      fx('smoke', [-12.5, 17, -40], { size: 3, height: 50, rise: 2, wind: 1.5, amount: 0.55 }, { from: 8.8 }),
      // the second volley reaches the other side of the gate
      fx('fire', [16, 16.2, -43.2], { size: 3.8, width: 4, embers: 0.5 }, { from: 10.7 }),
      fx('smoke', [16, 18.5, -44], { size: 2.6, height: 42, rise: 2, wind: 1.5, amount: 0.4 }, { from: 11.3 }),
      // keep the flame on the pole's head
      fx('fire', [-3.02, 2.1, -3.48], { size: 0.5, width: 0.24, embers: 0.5, glow: 0.8 }),
    ],
    captions: [
      say(0.8, 6.4, 'Only one officer agrees to go. The soldiers follow Sulla and become the first Roman army to take Rome.'),
      say(7.6, 6.8, 'Roof tiles rain down on the soldiers. Plutarch says Sulla grabs a torch and orders the houses burned.'),
    ],
    sources: ['Appian, Civil Wars 1.57-59', 'Plutarch, Sulla 9'],
    still: 10,
  }),
];
