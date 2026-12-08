import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { EAST_SCENES } from './east';
import { END } from './end';
import { QUESTIONS } from './qa';
import { RISE } from './rise';
import { ROME_SCENES } from './rome';
import { SIGN } from './sign';

/**
 * Constantine, in the cinema look: dusk and moonlight, silhouettes with the low sun on their edges,
 * a film's bars. the device is the sign, told the two ways the sources tell it and seen in first
 * person, the view lifting from the marching army to a cross of light over the midday sun; the
 * coda leaves the film for the gold of the mosaic over Hagia Sophia's door, where he holds out his
 * city.
 */
// named too: the stage lab (?dev=stage&story=constantine-i) reads `story` before the default
export const story: Story = {
  id: 'constantine-i',
  style: 'cinema',
  // the coda's mosaic in finer stones where something is drawn (140 across the field by default),
  // so the close view of his face has enough of them to be a face
  tune: { uCellsBusy: 220 },
  scenes: [...RISE, ...SIGN, ...ROME_SCENES, ...EAST_SCENES, ...END],
  sources: [
    'Lactantius, On the Deaths of the Persecutors',
    'Eusebius, Life of Constantine and Ecclesiastical History',
    'Zosimus, New History 2',
    'Origo Constantini (the first part of the Anonymus Valesianus)',
    'Latin Panegyrics 6(7), 7(6) and 12(9)',
    'Epitome de Caesaribus 41',
    'Socrates Scholasticus, Ecclesiastical History 1',
    'Timothy Barnes, Constantine and Eusebius (1981)',
    'Averil Cameron, The Later Roman Empire (1993)',
    'David Potter, Constantine the Emperor (2013)',
  ],
};

const constantine: RulerStory = { story, qa: QUESTIONS };

export default constantine;
