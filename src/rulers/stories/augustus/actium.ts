import { dolly, far, fig, globe, k, quote, say, stage } from '../../../stage/dsl';
import type { ArtRef, Scene } from '../../../stage/script';
import { carve, tablet } from './stone';

/**
 * 31 BCE: the blockade on the globe, the man called Lucky and his donkey called Victor on the
 * morning of the battle, and the battle itself, cut in stone as his account claims it. the
 * breakout is told as the app tells it (Actium's own event): planned, under sail, with the
 * treasury. Cleopatra gets a nod: her story is her own.
 */

const ACTIUM: readonly [number, number] = [20.77, 38.96];

// Agrippa's light galleys, Antony's heavy ones, Cleopatra's squadron under sail
const LIGHT: ArtRef = { kit: 'liburnian', v: { sail: false } };
const HEAVY: ArtRef = { kit: 'quinquereme', v: { sail: false } };
const SAIL: ArtRef = { kit: 'trireme', v: { sail: true } };

export const ACTIUM_SCENES: readonly Scene[] = [
  globe('blockade', 15, {
    // inside the second line, Methone marked: the middle fell in the gap between the two
    still: 12,
    chapter: 'The war I won at Actium',
    year: [k(0, -32), k(5, -31)],
    roman: [k(0, 'will-seized-32bce'), k(11, 'actium-31bce')],
    shots: [k(0, { at: [17.5, 40.2], d: 0.5 }), k(6, { at: [20.2, 39.2], d: 0.24 }, 'inOut'), k(15, { at: [20.8, 38.95], d: 0.12 }, 'inOut')],
    routes: [
      { id: 'crossing', path: [[17.94, 40.64], [19.9, 39.7], [20.6, 39.18]], from: 1, to: 5.5, ink: 'rome' },
      { id: 'agrippa', path: [[17.94, 40.64], [19.6, 38.4], [21.7, 36.82]], from: 2, to: 7.5, ink: 'rome', dashed: true },
    ],
    marks: [
      { id: 'methone', at: [21.7, 36.82], text: 'Methone', glyph: 'ship', from: 7.2 },
      { id: 'actium', at: ACTIUM, text: 'Actium', glyph: 'battle', from: 5.6 },
    ],
    lit: [{ target: { polity: 'ptolemaic' }, from: 1, ink: 'rival' }],
    names: 'story',
    captions: [
      say(0.6, 6.4, "All summer in 31 BCE a blockade traps Antony and Cleopatra's fleet in a gulf off western Greece."),
      say(7.6, 6.8, "Agrippa, Octavian's commander, seizes the supply ports. Fever and hunger thin the crews. Men desert."),
    ],
    sources: ['Plutarch, Antony 61-63', 'Cassius Dio 50.11-15', 'Velleius Paterculus 2.84'],
  }),

  stage('lucky', 13, {
    still: 10.8,
    set: tablet({ far: [far('sea', -300, { seed: 5 })] }),
    camera: { ...dolly({ from: [-1, 1.3, 5], to: [0.8, 1.3, 4.4], look: [[-0.6, 1.35, -4.4], [0.9, 1.35, -4.4]], t1: 13, fov: 34 }), keep: [5.2, 2.8] },
    cast: [
      fig(LIGHT, [-22, 0, -120], { h: 8, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig(LIGHT, [30, 0, -150], { h: 8, face: -1, motion: { kind: 'float', speed: 0.12, amount: 0.2 } }),
      fig('tree-olive', [-5.2, 0, -15], { h: 3.4 }),
      // Octavian on his way down to the ships, and the pair coming up the road
      fig({ kit: 'emperor', v: { dress: 'cuirass', crown: 'none', age: 'grown', seat: 'none' }, seed: 7 }, [2.6, 0, -4.4], { face: -1 }),
      // the driver walks behind his donkey, as a driver does
      fig({ kit: 'citizen', seed: 14 }, [k(0, [-5.4, 0, -4.2]), k(9, [-1.1, 0, -4.2], 'out')], { pose: [k(0, 'walk'), k(9, 'stand')], motion: { kind: 'walk', speed: 0.8 } }),
      fig('augustus-donkey', [k(0, [-3.3, 0, -4.6]), k(9, [0.8, 0, -4.6], 'out')], { pose: [k(0, 'walk'), k(9, 'stand')], motion: { kind: 'walk', speed: 0.8 } }),
    ],
    // their names as Suetonius gives them, in Greek: Eutychus and Nicon
    fx: [carve('EVTYCHVS NICON', { from: 7.8, time: 2.6, y: 0.2, size: 0.07 })],
    captions: [
      say(0.8, 6.4, 'That morning, Suetonius says, Octavian meets Lucky, a man driving a donkey called Victor.'),
      say(7.6, 5, 'After the battle he has the pair cast in bronze, Eutychus and Nicon.'),
    ],
    sources: ['Suetonius, Augustus 96.2', 'Plutarch, Antony 65.3'],
  }),

  stage('battle', 21.5, {
    still: 13.5,
    set: tablet(),
    camera: { ...dolly({ from: [4, 15, 14], to: [-3, 18, 13], look: [[3, 1.2, -60], [-4, 1.1, -60]], t1: 21.5, fov: 38 }), keep: [30, 15] },
    cast: [
      // Cleopatra's squadron far off, under sail, through the centre and away
      // the rest of both fleets, far out on the water
      fig(LIGHT, [-70, 0, -190], { h: 6, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig(LIGHT, [-10, 0, -210], { h: 6, face: -1, motion: { kind: 'float', speed: 0.11, amount: 0.2 } }),
      fig(HEAVY, [64, 0, -200], { h: 7, face: -1, motion: { kind: 'float', speed: 0.09, amount: 0.2 } }),
      // Cleopatra's squadron behind the line, under sail, through the gap in its centre and away
      fig(SAIL, [k(0, [30, 0, -104]), k(7.4, [30, 0, -104]), k(21.5, [-58, 0, -112], 'inOut')], { face: -1, h: 13, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      fig(SAIL, [k(0, [48, 0, -118]), k(8.2, [48, 0, -118]), k(21.5, [-40, 0, -126], 'inOut')], { face: -1, h: 13, motion: { kind: 'float', speed: 0.1, amount: 0.2 } }),
      // Antony's heavy ships in their line, a gap in the middle
      fig(HEAVY, [-27, 0, -66], { h: 11, motion: { kind: 'float', speed: 0.08, amount: 0.2 } }),
      fig(HEAVY, [25, 0, -70], { h: 11, face: -1, motion: { kind: 'float', speed: 0.09, amount: 0.2 } }),
      // and Agrippa's light ones closing on them from either side, oars going
      fig({ ...LIGHT, pose: 'row' }, [k(0, [30, 0, -36]), k(21.5, [19, 0, -38])], { face: -1, h: 8, motion: { kind: 'row', speed: 0.6 } }),
      fig({ ...LIGHT, pose: 'row' }, [k(0, [-31, 0, -32]), k(21.5, [-20, 0, -34])], { h: 8, motion: { kind: 'row', speed: 0.6 } }),
    ],
    fx: [carve('IVRAVIT IN MEA VERBA TOTA ITALIA SPONTE SVA|ET ME BELLI QVO VICI AD ACTIVM DVCEM DEPOPOSCIT', { from: 0.6, time: 6.2 })],
    captions: [
      quote(0.8, 7, 'All Italy of its own free will swore allegiance to me, and chose me to lead in the war I won at Actium.', 'Augustus, Res Gestae 25'),
      say(8.2, 6.6, "On 2 September the afternoon wind rises. Cleopatra's sixty ships set sail and break through. Antony follows."),
      say(15, 6.4, 'The remaining ships surrender. Within a year both die in Alexandria. Cleopatra has her own story here.'),
    ],
    sources: ['Res Gestae 25', 'Plutarch, Antony 64-68', 'Cassius Dio 50.31-35', 'Virgil, Aeneid 8.675-713'],
  }),
];
