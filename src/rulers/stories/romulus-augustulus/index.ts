import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { REIGN } from './reign';

/**
 * Romulus Augustulus, in the founder's look again: the same shadow play by lamplight as Romulus's
 * story, its listeners, its rods, its hills, played for the last emperor of the name. it opens on
 * the founder's she-wolf and lifts the boy into her place; the soldiers want the founder's field;
 * the chest of regalia goes over the waves as the twins' basket did; and it closes on the coin the
 * founder's story ended on. the one first-person moment is his: the doors opening at Ravenna.
 */
// named too: the stage lab (?dev=stage&story=romulus-augustulus) reads `story` before the default
export const story: Story = {
  id: 'romulus-augustulus',
  style: 'shadow',
  scenes: [...OPENING, ...REIGN, ...END],
  sources: [
    'Anonymus Valesianus, part 2 (7.36-8.38 and 12.64)',
    'Procopius, Wars 5.1',
    'Jordanes, Getica 241-243 and Romana 344',
    'Marcellinus Comes, Chronicle, years 475-476',
    'Fasti Vindobonenses priores, years 475-476',
    'Malchus of Philadelphia, fragment 14 (Blockley; 10 Müller)',
    'John of Antioch, fragment 209',
    'Priscus, fragments 11-15 (Blockley)',
    'Cassiodorus, Variae 3.35',
    'Eugippius, Life of Severinus',
    'Brian Croke, A.D. 476: The Manufacture of a Turning Point (1983)',
    'Peter Heather, The Fall of the Roman Empire (2005)',
  ],
};

const romulusAugustulus: RulerStory = { story, qa: QUESTIONS };
export default romulusAugustulus;
