import { fig, globe, k, say, stage } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { AURELIAN, EASTERN, FIELD, GALLIC, legend, PALMYRA, ROME, struck, TRIER } from './look';

/**
 * the hook: his coin struck, the radiate head and then its back, the restorer of the world
 * receiving the wreath; then the world he was handed in 270, in three pieces on the globe.
 */

export const OPENING: readonly Scene[] = [
  stage('obverse', 7.4, {
    chapter: 'Restorer of the world',
    set: FIELD,
    camera: struck(7.4),
    cast: [fig({ kit: 'aurelian-head', v: { who: 'aurelian', legend: 'own' } }, [0, 0, 0], { h: 3.9, flat: true })],
    captions: [say(0.6, 6.4, 'Aurelian on his everyday coin, bronze washed in silver, his head in the sun’s crown of rays.')],
    sources: ['Roman Imperial Coinage V.1, Aurelian', 'Alaric Watson, Aurelian and the Third Century (1999)'],
  }),

  stage('reverse', 7.8, {
    // the coin turns over in the hand (the look's own transition)
    set: FIELD,
    camera: struck(7.8, false),
    cast: [
      // as the reverse of 274 has it: a woman holds out a wreath to the emperor, his spear in his
      // hand; RESTITVTOR ORBIS round the field, XXI under the ground line
      fig({ kit: 'citizen', v: { woman: true }, seed: 12 }, [-0.56, -1.12, 0], { h: 2.5, flat: true, pose: 'raise' }),
      fig(AURELIAN, [0.62, -1.12, 0], { h: 2.6, flat: true, face: -1 }),
      fig('laurel', [0.1, 0.76, 0.02], { h: 0.36, flat: true }),
      legend('restitutor', [0, 0, 0.02], 3.9),
      legend('xxi', [0, -1.5, 0.02], 1.4, 'line'),
    ],
    captions: [say(0.5, 6.8, 'The back calls him *restitutor orbis*, restorer of the world. In 270 the world is in three pieces.')],
    sources: ['Roman Imperial Coinage V.1, Aurelian (the RESTITVTOR ORBIS reverses)', 'Alaric Watson, Aurelian and the Third Century (1999)'],
  }),

  globe('three', 15, {
    into: { kind: 'fade', dur: 1.2 },
    year: 270,
    // Spain already back with Claudius II, after Postumus died in 269
    roman: 'claudius-ii-268ce',
    shots: [k(0, { at: [17, 44.5], d: 1.6 }), k(15, { at: [19, 42], d: 1.25 }, 'inOut')],
    marks: [
      { id: 'trier', at: TRIER, text: 'Trier', glyph: 'crown', from: 1.2 },
      { id: 'palmyra', at: PALMYRA, text: 'Palmyra', glyph: 'crown', from: 7.8 },
      { id: 'rome', at: ROME, text: 'Rome', glyph: 'city', from: 12.4 },
    ],
    lit: [
      ...GALLIC.map((region) => ({ target: { region }, from: 1, ink: 'rival' as const, pulse: true })),
      ...EASTERN.map((region) => ({ target: { region }, from: 7.6, ink: 'rival' as const, pulse: true })),
    ],
    names: 'story',
    captions: [
      say(0.6, 6.6, 'Gaul and Britain obey an emperor of their own at Trier, with his own senate and consuls.'),
      say(7.6, 6.8, 'The east, and Egypt’s grain with it, is ruled from Palmyra by a queen, Zenobia, for her young son.'),
    ],
    // both pieces lit and named, and Rome between them
    still: 13.4,
    sources: ['Zosimus 1.44-50', 'Aurelius Victor, On the Caesars 33-35', 'Eutropius 9.9-13', 'John Drinkwater, The Gallic Empire (1987)'],
  }),
];
