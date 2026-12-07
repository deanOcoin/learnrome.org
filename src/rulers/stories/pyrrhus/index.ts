import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ARGOS } from './argos';
import { ASCULUM_SCENES } from './asculum';
import { FABRICIUS_SCENES } from './fabricius';
import { ITALY } from './italy';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { SICILY } from './sicily';

/**
 * Pyrrhus of Epirus, as black-figure: his war painted round a pot, each scene a turn of it. it
 * opens and ends on the roof tile, the one thing on the vase in added red: lifted over a street
 * in Argos, and in first person in the old woman's own hands.
 */
// named too: the stage lab (?dev=stage&story=pyrrhus) reads `story` before the default
export const story: Story = {
  id: 'pyrrhus',
  style: 'vase-black',
  scenes: [...OPENING, ...ITALY, ...FABRICIUS_SCENES, ...ASCULUM_SCENES, ...SICILY, ...ARGOS],
  sources: [
    'Plutarch, Life of Pyrrhus',
    'Pliny the Elder, Natural History 8.16',
    'Livy 35.14',
    'Pausanias, Description of Greece 1.11-13 and 2.21',
    'Justin, Epitome of Pompeius Trogus 17-18 and 23-25',
    'Dionysius of Halicarnassus, Roman Antiquities 19-20',
    'Cassius Dio, Roman History 9-10 (in Zonaras 8)',
    'Appian, Samnite History 10',
    'Florus, Epitome 1.13',
    'Eutropius, Breviarium 2.11-14',
    'Pierre Lévêque, Pyrrhos (1957)',
    'Jeff Champion, Pyrrhus of Epirus (2009)',
  ],
};

const pyrrhus: RulerStory = { story, qa: QUESTIONS };

export default pyrrhus;
