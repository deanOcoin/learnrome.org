import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { FALL } from './fall';
import { QUESTIONS } from './qa';
import { RISE } from './rise';
import { ROME_SCENES } from './rome';
import { TALES } from './tales';

/**
 * Elagabalus, as a farce staged from a source no one trusts. the house curtain is purple and gold;
 * a man sits writing at a desk in the wings from the first scene, and in the third act we learn he
 * is the author of the Historia Augusta, and the narrator says out loud what scholars think of his
 * book. what rests on Herodian and Dio is played in the stage's warm light; what rests on the
 * storyteller alone is played rose, and called fiction.
 */
// named too: the stage lab (?dev=stage&story=elagabalus) reads `story` before the default
export const story: Story = {
  id: 'elagabalus',
  style: 'theatre',
  scenes: [...RISE, ...ROME_SCENES, ...TALES, ...FALL],
  // a priest's show: the house curtain in imperial purple with a gold fringe, not Caligula's red
  tune: { uCurtain: 'imperial-purple', uCurtainDark: 'velvet-light', uCurtainLight: 'tyrian', uFringe: 'gold' },
  sources: [
    'Cassius Dio, Roman History 79-80',
    'Herodian, History of the Empire 5 and 6.1',
    'Historia Augusta, Heliogabalus',
    'Zosimus, New History 1.52-61',
    'Hermann Dessau, Über Zeit und Persönlichkeit der Scriptores Historiae Augustae, Hermes 24 (1889)',
    'Ronald Syme, Emperors and Biography (1971)',
    'Martijn Icks, The Crimes of Elagabalus (2011)',
  ],
};

const elagabalus: RulerStory = { story, qa: QUESTIONS };

export default elagabalus;
