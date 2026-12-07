import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { FIRE } from './fire';
import { GREECE } from './greece';
import { HOUSE } from './house';
import { MOTHER } from './mother';
import { OPENING } from './opening';
import { PERFORMER } from './performer';
import { QUESTIONS } from './qa';

/**
 * Nero, as a Pompeian wall painting. the device is his own Golden House: its painted walls stand
 * behind the rooms where his story happens, and it opens and closes underground, where painters
 * found those walls by torchlight fourteen centuries later. the other device is the fire, told as
 * the app tells it: he was at Antium, he came back and opened shelters, and the song of Troy is a
 * rumour Tacitus reports as one.
 */
// named too: the stage lab (?dev=stage&story=nero) reads `story` before the default
export const story: Story = {
  id: 'nero',
  style: 'fresco',
  scenes: [...OPENING, ...MOTHER, ...PERFORMER, ...FIRE, ...HOUSE, ...GREECE, ...END],
  sources: [
    'Tacitus, Annals 12-16 and Histories 1-2',
    'Suetonius, The Twelve Caesars: Nero; Galba',
    'Cassius Dio, Roman History 61-63 (in the Byzantine epitome)',
    'Pliny the Elder, Natural History 33.90 and 34.45',
    'Aurelius Victor, On the Caesars 5',
    'Martial, On the Spectacles 2',
    'Giorgio Vasari, Lives of the Artists',
    'Miriam Griffin, Nero: The End of a Dynasty (1984)',
    'Edward Champlin, Nero (2003)',
    'Nicole Dacos, La Découverte de la Domus Aurea et la formation des grotesques à la Renaissance (1969)',
  ],
};

const nero: RulerStory = { story, qa: QUESTIONS };

export default nero;
