import type { FxDoc } from '../kinds';

/** the comet seen at Caesar's games in July 44 BCE (the sidus Iulium), or any comet in a night sky */
export const DOC: FxDoc = {
  about:
    'a comet in the night sky: a bright head at `at` with a broad, curving tail of dust and a fine straight tail of gas, both pointing away along `tail`; it comes in slowly and its streamers drift',
  p: {
    size: 'metres from the head to the end of the tail, 120',
    tail: 'degrees from straight up, clockwise on the screen, the way the tail points, 30',
    curve: '-1 to 1, how far the dust tail bends to one side, 0.35',
    width: 'the dust tail at its end, as a share of size, 0.32',
    strength: '0 to 2, 1',
    colour: 'a pigment for the dust tail, flame',
    gas: 'a pigment for the straight tail of gas, silver',
    rise: 'seconds it takes to come in, 3',
  },
};
