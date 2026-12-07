import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { END } from './end';
import { FAVOURITES } from './favourites';
import { GAMES } from './games';
import { HERCULES_SCENES } from './hercules';
import { QUESTIONS } from './qa';
import { SON } from './son';

/**
 * Commodus, as a gladiator mosaic: figures and beasts on pale sand, outlined in dark stones, the
 * ostrich running through it from the first picture to the one Dio watched from his seat. that
 * scene is told in Dio's own words, in first person, his hand bringing up the laurel from his
 * garland. the end is told with restraint: the camera leaves the bath before Narcissus does what
 * he was sent for.
 */
// named too: the stage lab (?dev=stage&story=commodus) reads `story` before the default
export const story: Story = {
  id: 'commodus',
  style: 'mosaic',
  scenes: [...SON, ...FAVOURITES, ...HERCULES_SCENES, ...GAMES, ...END],
  // his coin on the last card is struck in bronze
  tune: { uMetal: 'bronze', uMetalLight: 'gold-light', uMetalDark: 'bronze-dark' },
  sources: [
    'Cassius Dio, Roman History 72-76 (in the Byzantine epitome)',
    'Herodian, History of the Empire from the Death of Marcus 1-2',
    'Historia Augusta, Commodus',
    'Aurelius Victor, On the Caesars 16-17',
    'Olivier Hekster, Commodus: An Emperor at the Crossroads (2002)',
    'Anthony Birley, Marcus Aurelius: A Biography (1987)',
  ],
};

const commodus: RulerStory = { story, qa: QUESTIONS };
export default commodus;
