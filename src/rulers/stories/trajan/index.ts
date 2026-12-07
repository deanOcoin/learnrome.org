import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { DACIA } from './dacia';
import { EAST } from './east';
import { QUESTIONS } from './qa';
import { RISE } from './rise';

/**
 * Trajan, in the look of carved relief. the Column is the device: the camera climbs its band
 * (the trajan-column effect, src/stage/fx/special/trajan-column.ts) where each episode of the
 * Dacian wars is carved, and twice the carving comes to life. then the globe takes him east to
 * the Gulf, the conquest catches fire behind him, and he dies on the way home; the end goes back
 * down the Column to the urn in its foot.
 */
export const story: Story = {
  id: 'trajan',
  style: 'relief',
  sources: [
    'Cassius Dio, Roman History 68-69 (in the Byzantine epitome)',
    'Pliny the Younger, Panegyricus',
    'Eutropius, Breviarium 8.2-8.6',
    "Trajan's Column (dedicated 113), with F. Lepper and S. Frere, Trajan's Column (1988)",
    'The tombstone of Tiberius Claudius Maximus (AE 1969/70, 583)',
    'Julian Bennett, Trajan: Optimus Princeps (1997)',
  ],
  scenes: [...RISE, ...DACIA, ...EAST],
};

const trajan: RulerStory = { story, qa: QUESTIONS };
export default trajan;
