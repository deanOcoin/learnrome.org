import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { GABII } from './gabii';
import { GATES } from './gates';
import { LUCRETIA_SCENES } from './lucretia';
import { PROUD } from './proud';
import { QUESTIONS } from './qa';
import { THRONE } from './throne';

/**
 * Tarquin the Proud, told as an Etruscan tomb painting at Tarquinii, where the legend says his
 * family came from: the men painted red-brown and the women pale, the halls hung with the tombs'
 * own walls of dancers and feasts, and a torch moving along a painted wall at the start and the
 * end. it is legend from first to last, and the captions say so; the questions sort out what lies
 * under it.
 */
// named too: the stage lab (?dev=stage&story=tarquin-the-proud) reads `story` before the default
export const story: Story = {
  id: 'tarquin-the-proud',
  style: 'fresco',
  scenes: [...THRONE, ...PROUD, ...GABII, ...LUCRETIA_SCENES, ...GATES],
  // the tombs' frame is a deep red earth, not Pompeii's bright red
  tune: { uRed: 'red-ochre', uPlaster: 'lime-white' },
  sources: [
    'Livy, From the Founding of the City 1.34-60 and 2.1-21',
    'Dionysius of Halicarnassus, Roman Antiquities 4 to 6',
    'Aulus Gellius, Attic Nights 1.19',
    'Ovid, Fasti 2.685-852 and 6.585-610',
    'Herodotus, Histories 5.92',
    'Polybius, Histories 3.22',
    'T. J. Cornell, The Beginnings of Rome (1995)',
    'Stephan Steingräber, Abundance of Life: Etruscan Wall Painting (2006)',
  ],
};

const tarquin: RulerStory = { story, qa: QUESTIONS };

export default tarquin;
