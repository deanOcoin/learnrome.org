import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { BOY_SCENES } from './boy';
import { DANUBE } from './danube';
import { EAST } from './east';
import { END } from './end';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';

/**
 * Marcus Aurelius, in pen and ink: a winter notebook, the ink gone blue-black on a pale page and
 * the ruling grey. the device is his own table in his tent on the Danube, seen through his eyes:
 * the wax tablets he kept his notes on, in Greek, the lamp, the camp in the snow through the door.
 * the story opens there, comes back there in the middle of the war, and ends there, the stylus
 * laid down and then the lamp out. his own lines are quoted with book and section; Dio is cited
 * by Boissevain's books: 71.1-2 for the first years, 72.3-36 for the rest of the reign (the Loeb
 * runs the two together as 71), 73 for Commodus.
 */
// named too: the stage lab (?dev=stage&story=marcus-aurelius) reads `story` before the default
export const story: Story = {
  id: 'marcus-aurelius',
  style: 'ink',
  scenes: [...OPENING, ...BOY_SCENES, ...EAST, ...DANUBE, ...END],
  // a cold page: the ink blue-black, the faded strokes and the ruled border a river grey
  tune: { uParch: 'marble-warm', uParchDark: 'limestone-dark', uInk: 'grade-shadow', uFaded: 'tessera-blue-grey' },
  sources: [
    'Marcus Aurelius, Meditations',
    'Cassius Dio, Roman History 69-73 (in the Byzantine epitome)',
    'Historia Augusta, Lives of Hadrian, Marcus, Verus and Avidius Cassius',
    'Herodian, History of the Empire 1',
    'Galen, Method of Healing',
    'Eutropius, Breviarium 8',
    'Eusebius, Church History 5',
    'The Column of Marcus Aurelius, Rome',
    'Anthony Birley, Marcus Aurelius: A Biography (1987)',
    'Pierre Hadot, The Inner Citadel (1998)',
    'Kyle Harper, The Fate of Rome (2017)',
  ],
};

const marcus: RulerStory = { story, qa: QUESTIONS };

export default marcus;
