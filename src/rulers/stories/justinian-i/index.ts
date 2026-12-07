import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { BUILT } from './built';
import { END } from './end';
import { NIKA } from './nika';
import { OPENING } from './opening';
import { PLAGUE } from './plague';
import { QUESTIONS } from './qa';
import { WARS } from './wars';

/**
 * Justinian, in glass and gold. the device is the apse of San Vitale at Ravenna, where he and
 * Theodora stand with their courts in mosaic, face on, on a gold ground: the story opens on his
 * face there and ends on it, and every scene between is set as another panel of those walls. first
 * person twice: in the emperor's box with the Gospels as the crowd shouts Nika, and walking into
 * his new Hagia Sophia with the eyes going up to the dome.
 */
// named too: the stage lab (?dev=stage&story=justinian-i) reads `story` before the default
export const story: Story = {
  id: 'justinian-i',
  style: 'gold-mosaic',
  scenes: [...OPENING, ...NIKA, ...BUILT, ...WARS, ...PLAGUE, ...END],
  sources: [
    'Procopius, Wars, Buildings and Secret History',
    'John Malalas, Chronicle 17-18',
    'Chronicon Paschale',
    'Corippus, In Praise of Justin II',
    'Justinian, the Digest and the Novels',
    'the mosaics of San Vitale, Ravenna',
    'Peter Sarris, Justinian: Emperor, Soldier, Saint (2023)',
    'Kyle Harper, The Fate of Rome (2017)',
    'Deborah Mauskopf Deliyannis, Ravenna in Late Antiquity (2010)',
  ],
};

const justinian: RulerStory = { story, qa: QUESTIONS };

export default justinian;
