import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { DINNER } from './dinner';
import { END } from './end';
import { MASTER } from './master';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';

/**
 * Domitian, in the woodcut look, cut cold: slate for the tone block and gold for its one colour.
 * the device is the stone he had the walls of his colonnades faced with, polished so he could see
 * who was behind him (Suetonius, Domitian 14): it opens the story, you walk toward it in first
 * person near the end, and it is how the story sees his murder. the other first person is the
 * black dinner, as a guest. the anecdotes are the senators' and are told as theirs: every account
 * of him was written after the senate condemned his memory, which the coda says.
 */
// named too: the stage lab (?dev=stage&story=domitian) reads `story` before the default
export const story: Story = {
  id: 'domitian',
  style: 'woodcut',
  scenes: [...OPENING, ...MASTER, ...DINNER, ...END],
  // a cold print: slate where Sulla's was brown, gold where his was red
  tune: { uPaper: 'marble', uTone: 'tessera-blue-grey', uRed: 'gold' },
  sources: [
    'Suetonius, The Twelve Caesars: Domitian; Titus',
    'Cassius Dio, Roman History 67 (in the Byzantine epitome)',
    'Tacitus, Agricola',
    'Pliny the Younger, Panegyricus',
    'Martial, Epigrams',
    'Josephus, Jewish War 7',
    'Pliny the Elder, Natural History 36.163',
    'Statius, Silvae 4.2',
    'Frontinus, Stratagems 1.3.10',
    'Jordanes, Getica 76-78',
    'Philostratus, Life of Apollonius 8.25',
    'Brian W. Jones, The Emperor Domitian (1992)',
    'Harriet Flower, The Art of Forgetting (2006)',
  ],
};

const domitian: RulerStory = { story, qa: QUESTIONS };

export default domitian;
