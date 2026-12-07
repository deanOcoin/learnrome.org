import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { AFTER } from './after';
import { FALL } from './fall';
import { NOOSE } from './noose';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { SIEGE } from './siege';

/**
 * Constantine XI, in the cinema look: dusk and night silhouettes, a film's bars. the device is
 * first person on the land walls of Constantinople in 1453, seen from the inner wall's walk through
 * the battlements: at night in April with the Ottoman fires on the plain, under the guns, and on
 * the last morning at the gate of St Romanus. the coda leaves the film for the gold of Hagia
 * Sophia's dome. the app's epilogue (east-continues-1453) is the frame: he is the last emperor of
 * the Romans, and the story never calls his empire anything else.
 */
// named too: the stage lab (?dev=stage&story=constantine-xi) reads `story` before the default
export const story: Story = {
  id: 'constantine-xi',
  style: 'cinema',
  scenes: [...OPENING, ...NOOSE, ...SIEGE, ...FALL, ...AFTER],
  sources: [
    'George Sphrantzes, Chronicle (the Minus)',
    'Nicolò Barbaro, Diary of the Siege of Constantinople',
    'Leonard of Chios, Letter to Pope Nicholas V (1453)',
    'Kritoboulos of Imbros, History of Mehmed the Conqueror',
    'Doukas, History',
    'Laonikos Chalkokondyles, Histories',
    'Tursun Beg, History of the Conqueror',
    'Steven Runciman, The Fall of Constantinople 1453 (1965)',
    'Donald M. Nicol, The Immortal Emperor (1992)',
    'Roger Crowley, Constantinople: The Last Great Siege, 1453 (2005)',
    'Marios Philippides and Walter K. Hanak, The Siege and the Fall of Constantinople in 1453 (2011)',
  ],
};

const constantineXI: RulerStory = { story, qa: QUESTIONS };

export default constantineXI;
