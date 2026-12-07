import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { APER_SCENES } from './aper';
import { END } from './end';
import { FOUR } from './four';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { STATE } from './state';

/**
 * Diocletian, on a planner's sheets in blueprint. the device is the empire drawn up and redrawn:
 * surveyed province by province, cut in four by a dashed line for each colleague with a portrait
 * struck in each quarter, its provinces halved and gathered into dioceses, the price edict cut in
 * stone; then a palace laid out like a camp in four quarters, and cabbages drawn as solemnly as a
 * temple. the persecution is told with restraint: the church is rubbed off the sheet and nothing
 * after it is drawn. the boar is the Historia Augusta's pun, told as that unreliable book tells it.
 */
// named too: the stage lab (?dev=stage&story=diocletian) reads `story` before the default
export const story: Story = {
  id: 'diocletian',
  style: 'blueprint',
  scenes: [...OPENING, ...APER_SCENES, ...FOUR, ...STATE, ...END],
  // a deeper print than Hadrian's cyanotype: ultramarine paper and warm chalk lines
  tune: { uPaper: 'smalt-blue', uDark: 'night', uLine: 'lime-white', uGrid: 'smalt-blue-light', uFaint: 'sky' },
  sources: [
    'Lactantius, On the Deaths of the Persecutors',
    'Aurelius Victor, On the Caesars 38-39',
    'Eutropius, Breviarium 9.19-10.4',
    'Epitome de Caesaribus 38-39',
    'Historia Augusta, Carus, Carinus and Numerian',
    'Eusebius, Church History 8',
    'the Edict on Maximum Prices (inscriptions)',
    'Timothy Barnes, The New Empire of Diocletian and Constantine (1982)',
    'Stephen Williams, Diocletian and the Roman Recovery (1985)',
    'Roger Rees, Diocletian and the Tetrarchy (2004)',
    'J. J. Wilkes, Diocletian’s Palace, Split (1986)',
  ],
};

const diocletian: RulerStory = { story, qa: QUESTIONS };

export default diocletian;
