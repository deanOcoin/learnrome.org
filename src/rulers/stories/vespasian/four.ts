import { fig, globe, k, keys, pushIn, say, stage, title } from '../../../stage/dsl';
import type { ArtRef, CameraSpec, Scene, Vec2 } from '../../../stage/script';
import { EMPEROR, FIELD, JOLT, land, STRUCK } from './look';

/**
 * 68 to 70: the year the mints could not keep up, three heads struck one after another; the
 * legions of the east making their own man in July 69 and taking Rome for him in December; and
 * the healings at Alexandria, told as Tacitus tells them.
 */

/**
 * a head struck on a coin: the die lands with a flash and a jolt. on a phone held upright the lens
 * slides the picture down while the coin stays put, so the head is set a little high (0.3 m)
 * and the legend kept a little inside the beads, which holds it clear of them on both
 */
function struck(dur: number): CameraSpec {
  return { ...pushIn({ pos: [0, -0.3, 10], look: [0, -0.3, 0], t1: dur, by: 0.05, fov: 30 }), shake: JOLT, keep: [5.4, 5.4] };
}
const head = (who: string, legend = 'own'): ArtRef => ({ kit: 'vespasian-head', v: { who, legend } });

const ALEXANDRIA: Vec2 = [29.92, 31.2];
const CAESAREA: Vec2 = [34.89, 32.5];
const POETOVIO: Vec2 = [15.87, 46.42];
const BEDRIACUM: Vec2 = [10.43, 45.15];
const ROME: Vec2 = [12.48, 41.9];

export const FOUR: readonly Scene[] = [
  stage('galba', 7, {
    chapter: 'The year of the four emperors',
    into: STRUCK,
    set: FIELD,
    camera: struck(7),
    cast: [fig(head('galba'), [0, 0, 0], { h: 3.9, flat: true })],
    captions: [say(0.5, 6.4, 'Nero dies in June 68. Galba, the old governor of Spain, lasts seven months. The guard kills him.')],
    sources: ['Tacitus, Histories 1.4-49', 'Suetonius, Galba 10-23', 'Plutarch, Galba'],
  }),

  stage('otho', 6.6, {
    into: STRUCK,
    set: FIELD,
    camera: struck(6.6),
    cast: [fig(head('otho'), [0, 0, 0], { h: 3.9, flat: true })],
    captions: [say(0.4, 6.2, 'Otho, who bought the guard, lasts three months. When the Rhine legions win, he kills himself.')],
    sources: ['Tacitus, Histories 1.71-2.49', 'Suetonius, Otho 6-11', 'Plutarch, Otho'],
  }),

  stage('vitellius', 6.6, {
    into: STRUCK,
    set: FIELD,
    camera: struck(6.6),
    cast: [fig(head('vitellius'), [0, 0, 0], { h: 3.9, flat: true })],
    // the senate grants him everything in April; the east swears to Vespasian on 1 July, before
    // Vitellius has even reached Rome, so nothing here may put the east after the summer
    captions: [say(0.4, 6.2, 'Vitellius, the Rhine legions’ man, rules from April. The eastern legions want their own.')],
    sources: ['Tacitus, Histories 2.55-3.86', 'Suetonius, Vitellius 7-17'],
  }),

  globe('east', 14, {
    into: { kind: 'fade', dur: 1.2 },
    year: 69,
    roman: 'four-emperors-69ce',
    shots: [k(0, { at: [31.6, 32.6], d: 0.44 }), k(5.6, { at: [26, 37.5], d: 0.9 }, 'inOut'), k(12.4, { at: [15.5, 42.6], d: 0.62 }, 'inOut')],
    routes: [
      // he goes to Alexandria to hold Egypt's grain; the Danube legions march on Italy for him
      { id: 'sail', path: [CAESAREA, [33.6, 31.4], ALEXANDRIA], from: 3.4, to: 5.4, ink: 'rome', dashed: true },
      { id: 'italy', path: [POETOVIO, [13.37, 45.77], [10.99, 45.44], BEDRIACUM], from: 6.4, to: 9.2, ink: 'rome' },
      { id: 'march', path: [BEDRIACUM, [12.3, 44.1], [13.0, 43.84], [12.52, 42.52], ROME], from: 9.4, to: 11.8, ink: 'rome' },
    ],
    marks: [
      { id: 'alexandria', at: ALEXANDRIA, text: 'Alexandria', glyph: 'crown', from: 0.8 },
      { id: 'bedriacum', at: BEDRIACUM, text: 'Bedriacum', glyph: 'battle', from: 9.0 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 11.4 },
    ],
    // his side in the accent, Vitellius's Italy cool until his army takes it. all of it is done by
    // the still, which has to come before the healing starts to arrive (12.8 s): in reduced motion
    // that arrival is a cut
    lit: [
      { target: { region: 'aegyptus' }, from: 0.8, ink: 'accent', pulse: true },
      { target: { region: 'judaea' }, from: 1.8, ink: 'accent' },
      { target: { region: 'syria' }, from: 2.6, ink: 'accent' },
      { target: { region: 'pannonia' }, from: 6.4, ink: 'accent' },
      { target: { region: 'cisalpina' }, from: 6, to: 11.4, ink: 'rival' },
      { target: { region: 'etruria' }, from: 6, to: 11.4, ink: 'rival' },
      { target: { region: 'latium' }, from: 6, to: 11.4, ink: 'rival' },
      { target: { region: 'umbria' }, from: 6, to: 11.4, ink: 'rival' },
    ],
    names: 'story',
    captions: [
      say(0.6, 6.2, 'On 1 July 69 the legions in Egypt swear to Vespasian. Judaea and Syria follow within two weeks.'),
      say(7.2, 6.6, 'The Danube legions invade Italy for him, beat Vitellius’s army at Bedriacum and take Rome in December.'),
    ],
    still: 12.2,
    sources: ['Tacitus, Histories 2.74-86 and 3.1-86', 'Suetonius, Vespasian 6-7', 'Josephus, Jewish War 4.601-618'],
  }),

  stage('healing', 14.6, {
    into: { kind: 'fade', dur: 1.2 },
    set: land(
      {
        sky: { preset: 'morning', sun: { az: -50, el: 20 } },
        ground: { kind: 'none' },
        far: [{ kind: 'sea', z: -260, seed: 4 }],
      },
      true,
    ),
    // a coin of Alexandria's: the lighthouse far off, Serapis's temple behind, the emperor's hand
    camera: { ...pushIn({ pos: [0.1, 1.55, 0.6], look: [0, 1.45, -6.4], t1: 14.6, by: 0.06, fov: 40 }), keep: [5.4, 5.4] },
    cast: [
      fig('pharos', [-17, 0, -110], { h: 30 }),
      fig({ kit: 'temple-greek' }, [4.4, 0, -24], { h: 7.5 }),
      // two Alexandrians hailing him, off to one side, so nothing crosses the emperor's hand
      fig({ kit: 'egyptian', seed: 12 }, [-3.1, 0, -11], { pose: 'raise' }),
      fig({ kit: 'crowd-person', seed: 13 }, [-2.2, 0, -11.6], { pose: 'raise' }),
      // the emperor's hand over the blind man's eyes; the man with the crippled hand waits his turn
      fig(EMPEROR, [1.0, 0, -6.4], { face: -1, pose: keys<string>([0, 'stand'], [5.2, 'point']) }),
      fig({ kit: 'citizen', seed: 21 }, [0.22, 0, -6.2], { pose: 'kneel', face: 1 }),
      fig({ kit: 'egyptian', seed: 4 }, [-0.95, 0, -6.6], { pose: 'kneel', face: 1 }),
    ],
    captions: [
      title(0.4, 3.4, 'Alexandria, 70'),
      say(0.8, 6.6, 'At Alexandria a blind man and a man with a crippled hand beg him to heal them. He laughs, then tries.'),
      say(7.8, 6.6, 'The blind man sees and the hand works, Tacitus says. He adds that eyewitnesses still swear to it.'),
    ],
    still: 9.4,
    sources: ['Tacitus, Histories 4.81-82', 'Suetonius, Vespasian 7.2-3', 'Cassius Dio 66.8'],
  }),
];

