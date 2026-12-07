import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { GAUL } from './gaul';
import { IDES } from './ides';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { ROME_SCENES } from './rome';
import { RUBICON } from './rubicon';
import { WAR } from './war';

/**
 * Julius Caesar, in the cinema look: dusk silhouettes, the low sun on their edges, a film's bars.
 * his own Commentaries give the chapters their voice (he wrote of himself as "Caesar", never "I"),
 * and the Rubicon is crossed in first person, at night, a torch in hand.
 */
// named too: the stage lab (?dev=stage&story=julius-caesar) reads `story` before the default
export const story: Story = {
  id: 'julius-caesar',
  style: 'cinema',
  scenes: [...OPENING, ...GAUL, ...RUBICON, ...WAR, ...ROME_SCENES, ...IDES],
  // the one scene in the coin look (his portrait denarius of 44) is struck in silver, not gold
  tune: { uMetal: 'silver', uMetalLight: 'marble-light', uMetalDark: 'silver-dark' },
  sources: [
    'Caesar, Gallic War and Civil War',
    'Suetonius, The Deified Julius',
    'Plutarch, Life of Caesar',
    'Appian, Civil Wars 2',
    'Cassius Dio, Roman History 37-45',
    'Pliny the Elder, Natural History 2.93-94 and 7.91-92',
    'Cicero, Philippics 2',
    'Adrian Goldsworthy, Caesar: Life of a Colossus (2006)',
  ],
};

const caesar: RulerStory = { story, qa: QUESTIONS };

export default caesar;
