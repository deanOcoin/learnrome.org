import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { CITY } from './city';
import { FOUNDING } from './founding';
import { OPENING } from './opening';
import { QUESTIONS } from './questions';
import { STORM } from './storm';

/**
 * Romulus, told as a legend by lamplight: puppets pressed to a lit cloth, sharp where they touch
 * it, soft and pale where they are held back toward the lamp. the listeners' heads open the story
 * and close it. the king leaves it as a puppet leaves a shadow play, drawn back into the light;
 * the coda turns from the legend to the huts the Palatine really holds. the look comes back on
 * purpose for Romulus Augustulus, the last of the name.
 */
// named too: the stage lab (?dev=stage&story=romulus) reads `story` before the default
export const story: Story = {
  id: 'romulus',
  style: 'shadow',
  scenes: [...OPENING, ...FOUNDING, ...CITY, ...STORM],
  sources: [
    'Livy, History of Rome, preface and 1.1-1.16',
    'Plutarch, Life of Romulus',
    'Dionysius of Halicarnassus, Roman Antiquities 1.76-1.90 and 2.1-2.56',
    'Ovid, Fasti 2-4',
    'T. J. Cornell, The Beginnings of Rome (1995)',
    'Mary Beard, SPQR (2015), ch. 2',
  ],
};

const romulus: RulerStory = { story, qa: QUESTIONS };
export default romulus;
