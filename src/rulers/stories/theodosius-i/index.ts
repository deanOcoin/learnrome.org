import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { EAST } from './east';
import { END } from './end';
import { OBELISK } from './obelisk';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { THESSALONICA } from './thessalonica';
import { WIND } from './wind';

/**
 * Theodosius I, cut in stone as the base of his obelisk in the Hippodrome is carved: figures face on
 * in rows, the emperor in the middle of his box a head taller than anyone, the crowd in a band
 * below. the base opens the story and closes it; the court scenes between are composed as its
 * panels are. the turn is Thessalonica, told with restraint (the stands full, then empty), and
 * the bishop at the church door in first person, as Theodoret tells it, with Ambrose's own letter
 * beside it. the obelisk goes up as its base's lower relief shows, capstans and ropes, under its
 * own boastful verse; the Frigidus is the wind; the end is the bier at Milan and two boys on the
 * globe.
 */
// named too: the stage lab (?dev=stage&story=theodosius-i) reads `story` before the default
export const story: Story = {
  id: 'theodosius-i',
  style: 'stone',
  scenes: [...OPENING, ...EAST, ...THESSALONICA, ...OBELISK, ...WIND, ...END],
  sources: [
    'Theodosian Code 16.1.2 and 16.10.10-12',
    'Ambrose, Letter 51 (Extra collectionem 11) and On the Death of Theodosius',
    'Theodoret, Church History 5',
    'Sozomen, Church History 7',
    'Rufinus, Church History 11',
    'Zosimus, New History 4',
    'Orosius, Seven Books of History against the Pagans 7.34-35',
    'Claudian, On the Third Consulship of Honorius',
    'The Latin and Greek verses on the obelisk base, Istanbul',
    'Gerda Bruns, Der Obelisk und seine Basis auf dem Hippodrom zu Konstantinopel (1935)',
    'Neil McLynn, Ambrose of Milan (1994)',
    'Stephen Williams and Gerard Friell, Theodosius: The Empire at Bay (1994)',
  ],
};

const theodosius: RulerStory = { story, qa: QUESTIONS };

export default theodosius;
