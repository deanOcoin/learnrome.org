import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { CAPTA } from './capta';
import { END } from './end';
import { FOUR } from './four';
import { JUDAEA } from './judaea';
import { BRONZE } from './look';
import { MONEY } from './money';
import { MULETEER } from './muleteer';
import { QUESTIONS } from './qa';

/**
 * Vespasian, struck in bronze. every scene is the field of a sestertius, the coin his victory and
 * his face went round the empire on, worn bright on its high points and green in its hollows. the
 * device is the money itself: the three heads of 69 struck one after another, Judaea mourning
 * under her palm, a coin from the urine tax held under a son's nose, and the god's coin at the
 * end. the one scene out of the bronze is Nero's recital, in first person, the eyes closing.
 */
// named too: the stage lab (?dev=stage&story=vespasian) reads `story` before the default
export const story: Story = {
  id: 'vespasian',
  style: 'coin',
  scenes: [...MULETEER, ...JUDAEA, ...FOUR, ...CAPTA, ...MONEY, ...END],
  tune: BRONZE,
  sources: [
    'Suetonius, The Twelve Caesars: Vespasian; Galba; Otho; Vitellius; Titus',
    'Tacitus, Histories 1-5 and Annals 16.5',
    'Josephus, The Jewish War 3-7',
    'Cassius Dio, Roman History 64-66 (in the Byzantine epitome)',
    'Martial, On the Spectacles 2',
    'Géza Alföldy, Eine Bauinschrift aus dem Colosseum (1995)',
    'Barbara Levick, Vespasian (1999)',
    'Martin Goodman, Rome and Jerusalem (2007)',
  ],
};

const vespasian: RulerStory = { story, qa: QUESTIONS };

export default vespasian;
