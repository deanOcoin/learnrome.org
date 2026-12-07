import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ACTIUM_SCENES } from './actium';
import { ANTONY_SCENES } from './antony';
import { CAESAR_SCENES } from './caesar';
import { END } from './end';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';

/**
 * Cleopatra, as an Egyptian painting on papyrus: flat figures in profile standing in registers,
 * ink and colour on a ruled sheet, read along its rows as a scroll is unrolled. the Ptolemies are
 * painted as the temples paint them (src/stage/kit/extra/cleopatra.ts); Romans walk into the
 * painting in their own dress. two moments are seen from inside: the sack she was carried in to
 * Caesar, and the doors Octavian's men opened. the asp is told as Plutarch tells it, as a story no
 * one could check. the scroll opens on the first picture and rolls shut on the last (the
 * scroll-unroll effect, src/stage/fx/special/).
 */
// named too: the stage lab (?dev=stage&story=cleopatra) reads `story` before the default
export const story: Story = {
  id: 'cleopatra',
  style: 'papyrus',
  scenes: [...OPENING, ...CAESAR_SCENES, ...ANTONY_SCENES, ...ACTIUM_SCENES, ...END],
  sources: [
    'Plutarch, Life of Antony and Life of Caesar 48-49',
    'Cassius Dio, Roman History 42 and 48-51',
    'Caesar, Civil War 3.103-112, and the Alexandrian War',
    'Suetonius, The Deified Julius 52 and The Deified Augustus 17-18',
    'Appian, Civil Wars 2 and 5',
    'Pliny the Elder, Natural History 9.119-121',
    'Strabo, Geography 17.1',
    'Augustus, Res Gestae',
    'Günther Hölbl, A History of the Ptolemaic Empire (2001)',
    'Adrian Goldsworthy, Antony and Cleopatra (2010)',
    'Duane W. Roller, Cleopatra: A Biography (2010)',
  ],
};

const cleopatra: RulerStory = { story, qa: QUESTIONS };

export default cleopatra;
