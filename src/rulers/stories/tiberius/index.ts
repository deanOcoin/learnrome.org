import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { HEIR } from './heir';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { REIGN } from './reign';
import { SEJANUS_SCENES } from './sejanus';

/**
 * Tiberius, as a shadow play at night: cut-outs pressed to a lit cloth, sharp where they touch it,
 * soft and pale where they are held back toward the lamp. Capri's cliff opens the story, the old
 * man on its top watching for fires across the water, and the story comes back to it when the fires
 * are lit. Sejanus is a shadow: at the edge of the early scenes, then a huge soft figure over Rome,
 * until the letter pulls him away from the lamp. Suetonius's stories of Capri are named, never shown.
 */
// named too: the stage lab (?dev=stage&story=tiberius) reads `story` before the default
export const story: Story = {
  id: 'tiberius',
  style: 'shadow',
  scenes: [...OPENING, ...HEIR, ...REIGN, ...SEJANUS_SCENES, ...END],
  // night on the cloth: the lamp's hot middle pale as moonlight, its edges gone dark
  tune: { uHot: 'marble-light', uEdge: 'umber' },
  sources: [
    'Tacitus, Annals 1-6',
    'Suetonius, The Twelve Caesars: Tiberius; Caligula 1-2 and 37',
    'Cassius Dio, Roman History 54-58',
    'Velleius Paterculus, Roman History 2.94-131',
    'Juvenal, Satires 10',
    'The senate’s decree on Piso, 20 CE (Senatus consultum de Cn. Pisone patre)',
    'Barbara Levick, Tiberius the Politician (2nd edn, 1999)',
  ],
};

const tiberius: RulerStory = { story, qa: QUESTIONS };
export default tiberius;
