import type { FxDoc } from '../kinds';

// a theatre's front curtain, hung across the stage; made for Caligula's farce (its acts open and
// close on it) and the curtain Claudius hid behind
export const DOC: FxDoc = {
  about:
    'a velvet stage curtain hung across the view, its foot centred at `at`, with folds that catch the footlights and a gold fringe; it can rise, fall, part or close over the effect\'s life',
  p: {
    width: 'metres across, 24',
    height: 'metres from the floor to its top, 12',
    move: "hang (still), rise (starts down, flies up out of view), fall (comes down), part (the halves draw to the sides) or close; hang",
    time: 'seconds the move takes, 2.4',
    delay: 'seconds after the effect begins before it moves, 0',
    hem: 'metres between the floor and the cloth when it is down (feet show under a high hem), 0',
    folds: 'folds across each half, 9',
    sway: '0 to 1, how much the cloth breathes, 0.35',
    colour: 'a pigment, curtain-red (its shadow and light follow it)',
    rod: 'true to hang it from a gilt rod, as a hanging in a room hangs; false',
    fit: 'true to cut it to the camera\'s view each frame (a front curtain: its whole rise is seen on any screen, width and height then only floors); false',
  },
};
