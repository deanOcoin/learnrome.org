import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { ROMA_SCENES } from './roma';
import { SACK } from './sack';
import { STILICHO_SCENES } from './stilicho';

/**
 * Honorius, in the woodcut look printed in black and a marsh green with one red. the device is
 * the bird he called Roma (Procopius, Wars 3.2.25-26): she opens the story at her own height, eats
 * from your hand in first person as the news of 410 comes, and closes it, still standing in the
 * yard as the words say Rome still stands. the one red is fire's and her comb's, so the two Romas
 * carry the one colour.
 */
// named too: the stage lab (?dev=stage&story=honorius) reads `story` before the default
export const story: Story = {
  id: 'honorius',
  style: 'woodcut',
  scenes: [...OPENING, ...STILICHO_SCENES, ...SACK, ...ROMA_SCENES, ...END],
  // a print in black and marsh green, where Sulla's was brown and Domitian's slate
  tune: { uPaper: 'print-paper', uTone: 'green-earth', uRed: 'print-red' },
  sources: [
    'Zosimus, New History 5-6',
    'Olympiodorus of Thebes, fragments (in Photius, Library 80)',
    'Procopius, Wars 3.2 and 5.1',
    'Orosius, Seven Books of History against the Pagans 7.36-43',
    'Sozomen, Church History 9',
    'Claudian, poems for Honorius and Stilicho',
    'Jerome, Letters 123 and 127',
    'Augustine, City of God',
    'Philostorgius, Church History 12',
    'Prosper of Aquitaine and Hydatius, Chronicles',
    'Peter Heather, The Fall of the Roman Empire (2005)',
    'Michael Kulikowski, Rome’s Gothic Wars (2007)',
  ],
};

const honorius: RulerStory = { story, qa: QUESTIONS };

export default honorius;
