import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ACTIUM_SCENES } from './actium';
import { GERMANY } from './germany';
import { HEIR } from './heir';
import { MARBLE_SCENES } from './marble';
import { NOLA } from './nola';
import { PRINCEPS_SCENES } from './princeps';
import { QUESTIONS } from './qa';
import { TRIUMVIRS } from './triumvirs';

/**
 * Augustus, cut in stone. his own account of his life, the Res Gestae, is carved over the picture
 * line by line as he says it (the res-gestae effect), and the chapters take their titles from it;
 * the narration says what happened, which is not always what the stone says. Rome of brick turns
 * to marble in a wipe from the limestone look to the relief look, and the Altar of Peace walks
 * past in marble. the globe takes Philippi, Actium and the frontiers, and Varus's march; he dies
 * in first person at Nola, asking his friends to applaud.
 */
// named too: the stage lab (?dev=stage&story=augustus) reads `story` before the default
export const story: Story = {
  id: 'augustus',
  style: 'stone',
  scenes: [...HEIR, ...TRIUMVIRS, ...ACTIUM_SCENES, ...PRINCEPS_SCENES, ...MARBLE_SCENES, ...GERMANY, ...NOLA],
  sources: [
    'Augustus, Res Gestae Divi Augusti (the Monumentum Ancyranum), ed. and trans. Alison Cooley (2009)',
    'Suetonius, The Deified Augustus',
    'Cassius Dio, Roman History 45-56',
    'Appian, Civil Wars 3-5',
    'Plutarch, Lives of Antony, Brutus and Cicero',
    'Nicolaus of Damascus, Life of Augustus',
    'Velleius Paterculus, Roman History 2.59-123',
    'Pliny the Elder, Natural History 7.147-150',
    'Ronald Syme, The Roman Revolution (1939)',
    'Adrian Goldsworthy, Augustus: From Revolutionary to Emperor (2014)',
  ],
};

const augustus: RulerStory = { story, qa: QUESTIONS };

export default augustus;
