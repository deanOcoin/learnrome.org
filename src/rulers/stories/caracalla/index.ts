import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { ALEXANDER } from './alexander';
import { BROTHERS } from './brothers';
import { END } from './end';
import { QUESTIONS } from './qa';
import { OPENING } from './opening';
import { ROME_SCENES } from './rome';

/**
 * Caracalla, cut in stone, as the inscriptions that lost his brother's name. it opens on a mason
 * hacking that name out of a dedication, and the chisel's hollow comes back on his father's arch,
 * filled with new words (the caracalla-erasure effect). between them: the Gallic cloak, the
 * brothers and their mother, the edict of 212 spreading over the provinces on the globe, the cold
 * hall of the baths, the road east after Alexander with his own cloak laid on Alexander's tomb in
 * first person, Alexandria, and the roadside near Carrhae, told plainly and never shown.
 */
// named too: the stage lab (?dev=stage&story=caracalla) reads `story` before the default
export const story: Story = {
  id: 'caracalla',
  style: 'stone',
  scenes: [...OPENING, ...BROTHERS, ...ROME_SCENES, ...ALEXANDER, ...END],
  sources: [
    'Cassius Dio, Roman History 77-79 (books 78-79 cover his reign and death)',
    'Herodian, History of the Empire after Marcus 4',
    'Historia Augusta, Life of Caracalla (late and unreliable)',
    'Aurelius Victor, On the Caesars 21',
    'Epitome de Caesaribus 21',
    'Papyrus Giessen 40 and Ulpian, Digest 1.5.17 (the edict of 212)',
    'Olympiodorus of Thebes, fragment 41.1 (Blockley)',
    'The Arch of Septimius Severus, Rome, CIL VI 1033',
    'Janet DeLaine, The Baths of Caracalla (1997)',
    'Anthony Birley, Septimius Severus: The African Emperor (1988)',
  ],
};

const caracalla: RulerStory = { story, qa: QUESTIONS };

export default caracalla;
