import type { RulerStory } from '../types';
import { FALL } from './fall';
import { HORSE } from './horse';
import { QUESTIONS } from './questions';
import { RISE } from './rise';
import { SEA } from './sea';

/**
 * Caligula, told as a farce on a lit stage: each act opens on the curtain, an officer of the guard
 * waits in the wings, and the last act brings the curtain down on the killing rather than show it.
 * every joke is in the sources, told as they tell it; the questions sort the true from the told.
 */
const caligula: RulerStory = {
  story: {
    id: 'caligula',
    style: 'theatre',
    scenes: [...RISE, ...SEA, ...HORSE, ...FALL],
    sources: [
      'Suetonius, The Twelve Caesars: Caligula; Claudius 10',
      'Cassius Dio, Roman History 59, 60.1',
      'Philo of Alexandria, Embassy to Gaius',
      'Josephus, Jewish Antiquities 19',
      'Tacitus, Annals 1.31-44',
      'Frontinus, On the Aqueducts 13',
      'Pliny the Elder, Natural History 16.201-202, 36.74',
      'Anthony A. Barrett, Caligula: The Abuse of Power (2nd edn, 2015)',
      'Aloys Winterling, Caligula: A Biography (2011)',
    ],
  },
  qa: QUESTIONS,
};

// the stage lab (?dev=stage&story=caligula) reads the story itself under this name
export const story = caligula.story;

export default caligula;
