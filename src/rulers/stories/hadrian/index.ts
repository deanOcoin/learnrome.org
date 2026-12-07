import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { BUILDER } from './builder';
import { EMPEROR } from './emperor';
import { END } from './end';
import { JUDAEA } from './judaea';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { ROAD } from './road';

/**
 * Hadrian, on an architect's sheets: pale lines on cyanotype blue. the device is the drawing
 * itself. the Pantheon is inked as a compass swings round the sphere it is built on, the temple of
 * Venus and Rome is drawn and its goddess dashed in standing up through the roof, the Wall is drawn
 * along the crags while you hold its plan, and buildings rise course by course on their lines. the
 * globe carries the east given back, the journeys and the war in Judaea, which is told with
 * restraint and never drawn.
 */
// named too: the stage lab (?dev=stage&story=hadrian) reads `story` before the default
export const story: Story = {
  id: 'hadrian',
  style: 'blueprint',
  scenes: [...OPENING, ...EMPEROR, ...BUILDER, ...ROAD, ...JUDAEA, ...END],
  sources: [
    'Cassius Dio, Roman History 69 (in the Byzantine epitome)',
    'Historia Augusta, Life of Hadrian',
    'Eusebius, Church History 4.6',
    'Pausanias, Description of Greece 1.18 and 8.9',
    'Anthony Birley, Hadrian: The Restless Emperor (1997)',
    'William L. MacDonald, The Pantheon (1976)',
    "David Breeze and Brian Dobson, Hadrian's Wall (2000)",
    "William L. MacDonald and John A. Pinto, Hadrian's Villa and Its Legacy (1995)",
  ],
};

const hadrian: RulerStory = { story, qa: QUESTIONS };

export default hadrian;
