import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { BOOKS } from './books';
import { GODS } from './gods';
import { PEACE } from './peace';
import { QUESTIONS } from './qa';
import { SABINE } from './sabine';

/**
 * Numa, in carved relief, a quiet story among loud ones. it is told as a procession on an altar:
 * every panel a slow file of figures walking to the right, the camera keeping pace beside them,
 * the altar's garlands hung over the panels where the gods are. the stone is warmer and softer
 * than Trajan's white marble, an older altar's, and nothing in it is ever in a hurry.
 */
export const story: Story = {
  id: 'numa',
  style: 'relief',
  scenes: [...SABINE, ...GODS, ...PEACE, ...BOOKS],
  // a warm, worn stone rather than the column's fresh white marble
  tune: { uMarble: 'limestone-light', uWarmM: 'marble-warm', uVein: 'stone-stain', uDeep: 'limestone-dark' },
  sources: [
    'Livy, History of Rome 1.17-21 and 40.29',
    'Plutarch, Life of Numa',
    'Dionysius of Halicarnassus, Roman Antiquities 2.57-76',
    'Ovid, Fasti 1 and 3',
    'Procopius, Wars 5.25',
    'Strabo, Geography 6.1.12',
    'Augustus, Res Gestae 13',
    'Censorinus, The Birthday 20, and Macrobius, Saturnalia 1.13',
    'Mary Beard, John North and Simon Price, Religions of Rome (1998)',
  ],
};

const numa: RulerStory = { story, qa: QUESTIONS };

export default numa;
