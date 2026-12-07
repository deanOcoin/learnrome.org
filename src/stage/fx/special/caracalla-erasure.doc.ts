import type { FxDoc } from '../kinds';

/** what checkStory and the authoring guide know of the caracalla-erasure effect (its maker is caracalla-erasure.ts) */
export const DOC: FxDoc = {
  about:
    "an inscription in Latin capitals, cut as the res-gestae effect cuts them, from which one line is then hacked out with a chisel: a ragged, pocked hollow sweeps along it with fresh pale stone at the chisel's edge and a ghost of the old letters left in the floor, and new words may be cut into the hollow after. the look's own pass carves it. made for Geta's name, cut from the stone after his murder in 211 (damnatio memoriae); fixed to the view by default",
  p: {
    text: "the lines, parted by '|' (write V for U, as the stone does)",
    line: 'which line is hacked out, counting from 0, 1',
    start: "seconds from the effect's start before the chisel reaches the line, 1",
    time: 'seconds to hack the line out from end to end, 4',
    recut: "new words to cut into the hollow afterwards, '' for none",
    restart: "seconds from the effect's start when the new words begin, start + time + 0.6",
    retime: 'seconds to cut the new words, 3',
    cut: 'seconds to cut the whole inscription first, row by row; 0 shows it already cut, 0',
    x: 'the middle of the block across the view, 0 left to 1 right, 0.5',
    y: 'the middle of the block down the view, 0 top to 1 bottom, 0.22',
    width: 'the most of the view (or, with world, metres) the block may span, 0.8',
    size: "a letter's height as a share of the view's height, 0.05",
    first: "how much larger the first line's letters are (a heading), 1",
    deepen: 'seconds a fresh cut takes to reach its full depth, 0.7',
    world: 'true: stands in the world at `at` (the middle of the block), facing +z, `width` metres wide, false',
  },
};
