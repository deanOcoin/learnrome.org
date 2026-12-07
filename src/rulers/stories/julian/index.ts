import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { GAUL } from './gaul';
import { GODS } from './gods';
import { OPENING } from './opening';
import { PERSIA } from './persia';
import { QUESTIONS } from './qa';

/**
 * Julian, on a painted Greek book roll. he wrote in Greek all his life, letters, speeches, hymns
 * to the Sun and a satire on his own beard, so his story is told on his pages: columns of his
 * writing stand beside the pictures and the camera reads along the roll from one to the next. it
 * opens inside the beard Antioch laughed at, crowns him in first person at Paris, rides with him
 * into the skirmish where the spear found him (the blow told, never shown), and ends at his tomb
 * with the line of Homer cut on it. the dying cry is told as the legend it is.
 */
// named too: the stage lab (?dev=stage&story=julian) reads `story` before the default
export const story: Story = {
  id: 'julian',
  style: 'papyrus',
  scenes: [...OPENING, ...GAUL, ...GODS, ...PERSIA],
  // his ink is the brown-black of oak galls, not the lamp-black of an Egyptian painter
  tune: { uInk: 'iron-gall', uRed: 'cinnabar' },
  sources: [
    'Ammianus Marcellinus, Res Gestae 15-25',
    'Julian, Misopogon, Letter to the Athenians, Letters and Hymn to King Helios',
    'Libanius, Orations 17 and 18',
    'Zosimus, New History 3',
    'Eutropius, Breviarium 10.14-18',
    'Theodoret, Church History 3',
    'Socrates, Church History 3',
    'G. W. Bowersock, Julian the Apostate (1978)',
    'Polymnia Athanassiadi, Julian: An Intellectual Biography (1992)',
    'Shaun Tougher, Julian the Apostate (2007)',
  ],
};

const julian: RulerStory = { story, qa: QUESTIONS };

export default julian;
