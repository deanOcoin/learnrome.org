import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { FAMILY } from './family';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { ROME_SCENES } from './rome';
import { WARS } from './wars';

/**
 * Septimius Severus, as a painting: the device is the Severan tondo, the round family portrait in
 * Berlin whose younger son's face was scraped off. the story opens on the panel as it survives,
 * finds it new on a painter's easel in Egypt, and ends on it whole and then scraped, which is where
 * Caracalla's story takes over. first person twice, both in his last years: the litter in
 * Caledonia and the bed at York.
 */
// named too: the stage lab (?dev=stage&story=septimius-severus) reads `story` before the default
export const story: Story = {
  id: 'septimius-severus',
  style: 'fresco',
  scenes: [...OPENING, ...ROME_SCENES, ...WARS, ...FAMILY, ...END],
  // the family's colours round every picture: a purple band with a gold line, on plaster
  tune: { uRed: 'tyrian', uYellow: 'gold' },
  sources: [
    'Cassius Dio, Roman History 74-78',
    'Herodian, History of the Empire 2-4',
    'Historia Augusta, Life of Severus',
    'Philostratus, Life of Apollonius 1.3, and Lives of the Sophists 2.30',
    'The Severan tondo, about 200 (Antikensammlung, Berlin)',
    'The Arch of Septimius Severus, Roman Forum, 203',
    'Anthony Birley, Septimius Severus: The African Emperor (1988)',
    'Eric R. Varner, Mutilation and Transformation: Damnatio Memoriae and Roman Imperial Portraiture (2004)',
  ],
};

const severus: RulerStory = { story, qa: QUESTIONS };

export default severus;
