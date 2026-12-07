import { quote, say, stage, title } from '../../../stage/dsl';
import type { Scene } from '../../../stage/script';
import { atTable, camp, campNight } from './look';

/**
 * the hook, in first person: his table in the tent on the Danube, the wax tablets and the lamp,
 * the camp in the snow through the door. the line he is writing is the one the caption quotes.
 */

const CAMP = camp();

export const OPENING: readonly Scene[] = [
  stage('lamp', 16, {
    chapter: 'To himself',
    set: campNight(),
    camera: atTable(16, 'write'),
    cast: CAMP.cast,
    fx: CAMP.fx,
    captions: [
      title(0.6, 3.6, 'Carnuntum, on the Danube, about 172'),
      say(1.2, 6.6, 'In camp on the Danube, the emperor of Rome keeps a notebook. He writes in Greek, to himself.'),
      quote(8.2, 7, 'At dawn, when you can’t face getting up, tell yourself: I am getting up to do a human being’s work.', 'Marcus, Meditations 5.1'),
    ],
    sources: ['Marcus Aurelius, Meditations 2-3 (the note "at Carnuntum") and 5.1', 'Pierre Hadot, The Inner Citadel (1998)'],
  }),
];
