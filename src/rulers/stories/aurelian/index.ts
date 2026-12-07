import type { Story } from '../../../stage/script';
import type { RulerStory } from '../types';
import { EAST } from './east';
import { END } from './end';
import { SILVERED } from './look';
import { OPENING } from './opening';
import { QUESTIONS } from './qa';
import { RISE } from './rise';
import { SUN } from './sun';
import { WEST } from './west';

/**
 * Aurelian, struck on his radiate: bronze washed thin with silver, the coin the third century ran
 * on. every scene is the field of a coin, and the device is the crown of rays, his on the face
 * of the coin and the sun's on its back, with the legend that called him restorer of the world.
 * the empire's three pieces and his marches are on the globe. three scenes leave the round field
 * for film at dusk and by lamplight: the ride after Zenobia's camel and the forged list, both in
 * first person, and the road where the officers on the list kill him.
 */
// named too: the stage lab (?dev=stage&story=aurelian) reads `story` before the default
export const story: Story = {
  id: 'aurelian',
  style: 'coin',
  scenes: [...OPENING, ...RISE, ...EAST, ...WEST, ...SUN, ...END],
  tune: SILVERED,
  sources: [
    'Zosimus, New History 1.47-62',
    'Historia Augusta, Life of Aurelian and The Thirty Tyrants (with care)',
    'Aurelius Victor, On the Caesars 35',
    'Eutropius, Breviarium 9.13-15',
    'Epitome de Caesaribus 35',
    'Festus, Breviarium 24',
    'John Malalas, Chronicle 12.30',
    'Roman Imperial Coinage V.1 and V.2',
    'Alaric Watson, Aurelian and the Third Century (1999)',
    'Pat Southern, Empress Zenobia (2008)',
    'Hendrik Dey, The Aurelian Wall and the Refashioning of Imperial Rome (2011)',
  ],
};

const aurelian: RulerStory = { story, qa: QUESTIONS };

export default aurelian;
