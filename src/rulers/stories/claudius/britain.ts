import { army, crowd, far, fig, globe, ground, k, keys, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';

/**
 * 43: the legions cross, the emperor follows with his elephants, sixteen days in Britain, and the
 * triumph at home. the professionals did the fighting; the globe shows whose route was whose.
 */

const OSTIA: readonly [number, number] = [12.29, 41.75];
const MASSILIA: readonly [number, number] = [5.37, 43.3];
const LUGDUNUM: readonly [number, number] = [4.83, 45.76];
const GESORIACUM: readonly [number, number] = [1.6, 50.73];
const RUTUPIAE: readonly [number, number] = [1.33, 51.29];
const MEDWAY: readonly [number, number] = [0.5, 51.37];
const THAMES: readonly [number, number] = [-0.08, 51.5];
const CAMULODUNUM: readonly [number, number] = [0.9, 51.89];

const LEGION: ArtRef = { kit: 'legionary', v: { shield: 'legion-red' } };
const legion = (n: number, from = 0): ArtRef[] => Array.from({ length: n }, (_, i) => ({ ...LEGION, seed: from + i + 1 }));
const BRITONS: ArtRef[] = [1, 2, 3, 4].map((seed) => ({ kit: 'briton', seed }));

export const BRITAIN: readonly Scene[] = [
  globe('channel', 18, {
    chapter: 'Britain',
    year: 43,
    roman: keys([0, 'claudius-41ce'], [16.4, 'britain-43ce']),
    // the camera stays on the two rivers while the caption is about them, and only then goes to
    // fetch the emperor from Ostia
    shots: [
      k(0, { at: [1.6, 50.6], d: 0.4 }),
      k(7.4, { at: [1.0, 51.1], d: 0.34 }, 'inOut'),
      k(10.4, { at: [0.9, 51.2], d: 0.33 }, 'inOut'),
      k(13, { at: [5.6, 46.8], d: 0.86 }, 'inOut'),
      k(18, { at: [1.4, 51.0], d: 0.42 }, 'inOut'),
    ],
    routes: [
      { id: 'plautius', path: [GESORIACUM, RUTUPIAE, MEDWAY, THAMES], from: 1.2, to: 7.4, ink: 'rome' },
      // Dio 60.21.3-4: by sea to Massilia, by land and river to the coast, across, and on to the
      // legions waiting at the Thames, then over it to Camulodunum
      { id: 'claudius', path: [OSTIA, [8.9, 43.6], MASSILIA, LUGDUNUM, [3.2, 48.2], GESORIACUM, RUTUPIAE, MEDWAY, THAMES, CAMULODUNUM], from: 12.2, to: 17.2, ink: 'accent' },
    ],
    marks: [
      { id: 'gesoriacum', at: GESORIACUM, text: 'Gesoriacum', glyph: 'ship', from: 0.8 },
      { id: 'medway', at: MEDWAY, text: 'Medway', glyph: 'battle', from: 4.4 },
      { id: 'thames', at: THAMES, text: 'Thames', glyph: 'battle', from: 6.6 },
      { id: 'ostia', at: OSTIA, text: 'Ostia', glyph: 'ship', from: 11.8, to: 15.5 },
      { id: 'massilia', at: MASSILIA, text: 'Massilia', glyph: 'city', from: 13.2, to: 15.5 },
      { id: 'camulodunum', at: CAMULODUNUM, text: 'Camulodunum', glyph: 'crown', from: 17 },
    ],
    lit: [
      { target: { polity: 'britons' }, from: 0.6, to: 16.4, ink: 'rival' },
      { target: { region: 'britannia-south' }, from: 16.4, ink: 'rome', pulse: true },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.1, 'In 43 Aulus Plautius takes four legions across to Britain. Caesar had landed twice and left.'),
      say(7, 5.4, 'Plautius wins at two rivers. Under orders to go no farther, he sends for Claudius.'),
      say(12.8, 5, 'Fresh troops come with Claudius by road and sea. So do elephants.'),
    ],
    sources: ['Cassius Dio 60.19-21', 'Suetonius, Claudius 17', 'Tacitus, Agricola 13-14'],
  }),

  stage('camulodunum', 15, {
    set: {
      sky: { preset: 'morning', sun: { az: 70, el: 14 }, clouds: 0.5 },
      ground: ground('grass'),
      far: [far('hills', -900, { h: 70, seed: 3 })],
      fog: { density: 0.22 },
      light: { from: 'right', strength: 1.15 },
    },
    camera: {
      keys: [k(0, { pos: [-8, 1.3, 8.5], look: [-3, 3.4, -10], fov: 38 }), k(15, { pos: [-0.5, 1.4, 7.8], look: [3.5, 3.6, -10], fov: 38 }, 'inOut')],
      keep: [9, 5],
    },
    cast: [
      // the Britons' chief town behind its earthworks, smoke over its roofs
      fig('oppidum', [10, 0, -170], { h: 46 }),
      fig('tree-oak', [-34, 0, -60], { h: 14 }),
      fig('tree-oak', [-22, 0, -70], { h: 11, face: -1 }),
      fig('tree-oak', [48, 0, -70], { h: 13 }),
      // its defenders on the bank, giving way
      army('briton', [21, 0, -13], 22, { kind: 'stand', pose: 'fight', rows: 2, gap: [1.25, 1.6], face: -1, variants: BRITONS, seed: 7, jitter: 0.35 }),
      army('briton', [27, 0, -19], 8, { kind: 'run', rows: 1, gap: [1.6, 1], speed: 2.4, dir: [1, 0, -0.2], variants: BRITONS, seed: 9 }),
      // the elephants lead the column, the legions behind them
      army({ kit: 'elephant-rider', v: { kind: 'carthage' } }, [-6, 0, -9], 3, { kind: 'walk', shape: 'line', gap: [7, 0], speed: 0.9, dir: [1, 0, 0], seed: 4 }),
      army(LEGION, [-24, 0, -12], 36, { kind: 'march', rows: 3, gap: [1.2, 1.4], speed: 0.9, dir: [1, 0, 0], variants: legion(4), seed: 12 }),
      fig({ ...LEGION, v: { shield: 'legion-red', carry: 'eagle' } }, [-11.5, 0, -10.6], { pose: 'march', motion: { kind: 'march', speed: 0.9, dir: [1, 0, 0] } }),
      fig({ kit: 'rider-emperor', v: { beard: 'none', crown: 'laurel' } }, [-9.4, 0, -5.6], { pose: 'walk', motion: { kind: 'walk', speed: 0.9, dir: [1, 0, 0] } }),
      // close by, the reeds of the marsh the army has crossed
      fig('reeds', [-6.6, 0, 3.2], { h: 1.6, pose: 'sway' }),
      fig('reeds', [5.8, 0, 2.6], { h: 1.4, pose: 'sway', face: -1 }),
    ],
    captions: [
      say(0.8, 6.4, "Dio gives him sixteen days in Britain. He takes Camulodunum, the late king Cunobelinus's capital."),
      // the arch says "sine ulla iactura", without any loss: not quite "not a man lost"
      say(7.8, 6.4, 'His arch in Rome claims eleven British kings surrendered to him without a single loss.'),
    ],
    // the sixteen days are at Dio 60.23.1
    sources: ['Cassius Dio 60.21-23', 'The inscription of the arch of Claudius (CIL VI 920)', 'Suetonius, Claudius 17.2'],
  }),

  stage('triumph', 11, {
    set: {
      sky: { preset: 'afternoon', sun: { az: -40, el: 16 }, clouds: 0.25 },
      ground: ground('stone'),
      far: [far('hills', -600, { h: 70, seed: 7 })],
      fog: { density: 0.25 },
      light: { from: 'left', strength: 1.1 },
    },
    camera: {
      keys: [k(0, { pos: [-3, 1.5, 12], look: [-1, 4.2, -16], fov: 42 }), k(11, { pos: [1.5, 1.6, 11], look: [1, 4.6, -16], fov: 42 }, 'inOut')],
      keep: [12, 9],
    },
    cast: [
      // the Capitol and Jupiter's temple above the arch
      fig({ kit: 'temple-roman', v: { columns: 6 } }, [-22, 0, -90], { h: 30 }),
      fig({ kit: 'arch', v: { bays: 1 } }, [0.5, 0, -26], { h: 19 }),
      crowd('crowd-person', [0.5, 0, -20], 34, { cheer: true, spread: 1.3, seed: 41, variants: ['crowd-person', 'citizen', 'woman', 'child'] }),
      fig({ kit: 'chariot', v: { kind: 'triumph' } }, keys([0, [-8, 0, -12]], [11, [3.5, 0, -12], 'linear']), { pose: 'walk', motion: { kind: 'walk', speed: 1.05 } }),
      army(LEGION, [-17, 0, -13.5], 18, { kind: 'march', rows: 2, gap: [1.3, 1.3], speed: 1.05, dir: [1, 0, 0], variants: legion(3, 10), seed: 22 }),
      crowd('crowd-person', [-8.5, 0, 3], 4, { cheer: true, spread: 1.2, seed: 42 }),
      crowd('crowd-person', [9, 0, 2.6], 4, { cheer: true, spread: 1.2, seed: 43 }),
    ],
    captions: [say(0.8, 6.3, 'He rides in triumph through Rome, then climbs the steps of the Capitol on his knees, Dio says.'), say(7.2, 3.8, 'They rename his little son Britannicus.')],
    sources: ['Cassius Dio 60.22-23', 'Suetonius, Claudius 17.3 and 27.2'],
  }),
];
