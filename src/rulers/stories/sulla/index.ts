import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { EAST } from './east';
import { END } from './end';
import { QUESTIONS } from './qa';
import { RISE } from './rise';
import { WAR } from './war';

/**
 * Sulla, in the woodcut look: black lines on white paper and one red. the device is the lists:
 * whitewashed boards nailed up in the Forum, names in black under a red heading. they hang in the
 * first picture, you run a finger down one in first person, and the story ends on the one more
 * inscription he left, his epitaph, in red letters on his tomb.
 */
// named too: the stage lab (?dev=stage&story=sulla) reads `story` before the default
export const story: Story = {
  id: 'sulla',
  style: 'woodcut',
  scenes: [...RISE, ...EAST, ...WAR, ...END],
  sources: [
    'Plutarch, Life of Sulla',
    'Appian, Civil Wars 1 and Mithridatic Wars',
    'Velleius Paterculus 2.15-28',
    'Sallust, Jugurthine War',
    'Strabo, Geography 13.1.54',
    'Suetonius, The Deified Julius 1 and 77',
    'Valerius Maximus 9.2-3',
    'Arthur Keaveney, Sulla: The Last Republican (2nd edn, 2005)',
  ],
};

const sulla: RulerStory = { story, qa: QUESTIONS };

export default sulla;
