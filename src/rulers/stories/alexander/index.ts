import type { Scene, Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ACT1 } from './act1';
import { ACT2 } from './act2';
import { ACT3 } from './act3';
import { ACT4 } from './act4';
import { QUESTIONS } from './qa';

/**
 * Alexander, the long one, told on a red-figure pot: his life is the frieze round it, and every
 * chapter turns the pot to a new side. Issus is told in the stones of the Alexander Mosaic, the
 * picture of him that Rome kept on its floors, and the mosaic comes back for the Romans who
 * remembered him. what the pot cannot show, his own eyes, is film: seven first-person scenes, from
 * the horse turned to face the sun to the helmet of water poured into the sand. the shared cast,
 * places and sets are in look.ts; the plan is .claude/handoff/rulers/batch2/alexander/PLAN.md.
 */

const SCENES: readonly Scene[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4];

// named too: the stage lab (?dev=stage&story=alexander) reads `story` before the default
export const story: Story = {
  id: 'alexander',
  style: 'vase-red',
  scenes: SCENES,
  sources: [
    'Arrian, Anabasis of Alexander and Indica',
    'Plutarch, Life of Alexander; Lives of Caesar, Pompey and Demetrius',
    'Plutarch, On the Fortune or Virtue of Alexander; On Tranquillity of Mind',
    'Diodorus Siculus, Library of History 16-18',
    'Quintus Curtius Rufus, History of Alexander',
    'Justin, Epitome of Pompeius Trogus 11-13',
    'Diogenes Laertius, Lives of the Philosophers 6',
    'Strabo, Geography 15 and 17',
    'Suetonius, The Deified Julius 7; The Deified Augustus 18',
    'Cassius Dio, Roman History 51.16 and 78.7-9',
    'Herodian, History of the Empire 4.8-9',
    'A. J. Sachs and H. Hunger, Astronomical Diaries and Related Texts from Babylonia, vol. 1 (1988)',
    'the Alexander Mosaic, from the House of the Faun, Pompeii (Naples, Museo Archeologico Nazionale, inv. 10020)',
    'A. B. Bosworth, Conquest and Empire: The Reign of Alexander the Great (1988)',
    'Robin Lane Fox, Alexander the Great (1973)',
    'Peter Green, Alexander of Macedon, 356-323 B.C. (1991)',
  ],
};

const alexander: RulerStory = { story, qa: QUESTIONS };

export default alexander;
