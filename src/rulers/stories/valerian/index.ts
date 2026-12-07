import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { AFTER } from './after';
import { EAST } from './east';
import { EDESSA_SCENES } from './edessa';
import { TUNE } from './look';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';

/**
 * Valerian, in carved relief, told from the winner's side. the device is Shapur's rock relief at
 * Naqsh-e Rustam: the Persian king on his horse, the Roman emperor small before him, held by the
 * wrist. the story opens on the cliff and comes back to it; in between, the grip on the wrist is
 * felt once from inside it, at the parley. the one story the stone doesn't tell, the footstool
 * and the flaying, is drawn in a book's ink, because it is a Christian writer's and not the king's.
 */
// named too: the stage lab (?dev=stage&story=valerian) reads `story` before the default
export const story: Story = {
  id: 'valerian',
  style: 'relief',
  scenes: [...OPENING, ...EAST, ...EDESSA_SCENES, ...AFTER],
  tune: TUNE,
  sources: [
    'Shapur I, inscription on the Kaaba of Zoroaster (Res Gestae Divi Saporis)',
    'The reliefs of Shapur I at Naqsh-e Rustam and Bishapur',
    'Zosimus, New History 1.27-40',
    'Lactantius, On the Deaths of the Persecutors 5',
    'Eusebius, Church History 7.10-13',
    'Acts of the martyrdom of Cyprian (Acta proconsularia); Cyprian, Letter 80',
    'Aurelius Victor, On the Caesars 32-33; Eutropius, Breviarium 9.7-8',
    'Beate Dignas and Engelbert Winter, Rome and Persia in Late Antiquity (2007)',
    'Matthew Canepa, The Two Eyes of the Earth (2009)',
  ],
};

const valerian: RulerStory = { story, qa: QUESTIONS };
export default valerian;
