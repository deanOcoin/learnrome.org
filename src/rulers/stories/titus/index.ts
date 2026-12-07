import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { GAMES } from './games';
import { JERUSALEM_SCENES } from './jerusalem';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { ROME_SCENES } from './rome';
import { VESUVIUS_SCENES } from './vesuvius';

/**
 * Titus, as a film. the device is the mountain across the bay at night: the story opens on it,
 * goes back nine years to Jerusalem, and comes round to it again by daylight, when the cloud rises
 * and Pliny the Elder sails in under the ash, seen from his foredeck in first person, as his
 * nephew's two letters to Tacitus tell it. the end is the arch on the Sacred Way, its panel of
 * the Temple's spoils carved in the relief look.
 */
// named too: the stage lab (?dev=stage&story=titus) reads `story` before the default
export const story: Story = {
  id: 'titus',
  style: 'cinema',
  scenes: [...OPENING, ...JERUSALEM_SCENES, ...ROME_SCENES, ...VESUVIUS_SCENES, ...GAMES, ...END],
  sources: [
    'Suetonius, The Deified Titus; Vespasian; Domitian',
    'Cassius Dio, Roman History 65-66 (in the Byzantine epitome)',
    'Josephus, The Jewish War 4-7',
    'Tacitus, Histories 2 and 5',
    'Pliny the Younger, Letters 6.16 and 6.20',
    'Pliny the Elder, Natural History, preface',
    'Sulpicius Severus, Chronicle 2.30',
    'Martial, On the Spectacles',
    'Procopius, Wars 4.9',
    'Martin Goodman, Rome and Jerusalem (2007)',
    'Mary Beard, Pompeii: The Life of a Roman Town (2008)',
    'Géza Alföldy, Eine Bauinschrift aus dem Colosseum, ZPE 109 (1995)',
  ],
};

const titus: RulerStory = { story, qa: QUESTIONS };

export default titus;
