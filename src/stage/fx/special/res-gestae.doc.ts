import type { FxDoc } from '../kinds';

/** what checkStory and the authoring guide know of the res-gestae effect (its maker is res-gestae.ts) */
export const DOC: FxDoc = {
  about:
    "Latin capitals cut into the picture letter by letter, as a mason cuts them: each stroke goes in shallow behind the chisel and deepens, and the look's own pass carves them (red paint in the cuts in stone). words are parted by the triangular stops of Roman inscriptions. fixed to the view by default, so the camera moves under it like a carving on a tablet; on a narrow screen long lines wrap. made for Augustus's Res Gestae",
  p: {
    text: "the lines, parted by '|' (write V for U, as the stone does)",
    x: 'the middle of the block across the view, 0 left to 1 right, 0.5',
    y: 'the middle of the block down the view, 0 top to 1 bottom, 0.2',
    width: 'the most of the view (or, with world, metres) the block may span, 0.78',
    size: "a letter's height as a share of the view's height, 0.05",
    first: "how much larger the first line's letters are (a heading), 1",
    time: 'seconds to cut it all from the effect\'s start; 0 shows it already cut, 6',
    deepen: 'seconds a fresh cut takes to reach its full depth, 0.7',
    world: 'true: stands in the world at `at` (the middle of the block), facing +z, `width` metres wide, false',
  },
};
