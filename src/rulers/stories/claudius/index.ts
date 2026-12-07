import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { BRITAIN } from './britain';
import { CURTAIN } from './curtain';
import { END } from './end';
import { QUESTIONS } from './qa';
import { SCHOLAR } from './scholar';
import { WIVES } from './wives';
import { WORKS } from './works';

/**
 * Claudius, in pen and ink on parchment: the scholar's own kind of history, drawn as he might
 * have had it illustrated, with the ruled border in red as a scribe rules a page. a curtain opens
 * it, seen from behind as he saw it, and a curtain closes it, drawn back over him at his books.
 * Seneca's satire breaks in at the end, told as the satire it is.
 */
// named too: the stage lab (?dev=stage&story=claudius) reads `story` before the default
export const story: Story = {
  id: 'claudius',
  style: 'ink',
  scenes: [...CURTAIN, ...SCHOLAR, ...BRITAIN, ...WORKS, ...WIVES, ...END],
  // a scribe's rubric: the page's ruling and the faded strokes in red, the one accent on the page
  tune: { uFaded: 'red-ink' },
  sources: [
    'Suetonius, The Deified Claudius',
    'Tacitus, Annals 11-12',
    'Cassius Dio, Roman History 60',
    'Josephus, Jewish Antiquities 19',
    'Seneca, Apocolocyntosis',
    'Pliny the Elder, Natural History 16 and 36',
    'The arch of Claudius (CIL VI 920) and the Lyon tablet (CIL XIII 1668)',
    'Barbara Levick, Claudius (1990)',
  ],
};

const claudius: RulerStory = { story, qa: QUESTIONS };

export default claudius;
