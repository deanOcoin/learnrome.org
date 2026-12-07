import type { FxDoc } from '../kinds';

/** what checkStory and the authoring guide know of the hadrian-draft effect (its maker is hadrian-draft.ts) */
export const DOC: FxDoc = {
  about:
    "a kit drawing drawn up before your eyes, as an architect inks a sheet over its pencil lines: it appears behind a moving front (across, up from the ground as a building rises course by course, or round a centre as a compass swings), the front bright where the pen is, the rest of the sheet a faint ghost until the pen reaches it. it stands flat at `at` (the art's anchor, its feet), facing +z. erase runs it backwards. a still or reduced motion shows it finished (or gone, erasing). made for Hadrian's sheets: the Pantheon, the Wall, the temple of Venus and Rome",
  p: {
    art: 'a kit art id (required)',
    pose: "the art's pose, its first",
    opts: "the art's options as 'name=value' pairs parted by commas ('kind=hadrian')",
    seed: "the art's seed, 0",
    h: "metres tall (the art's box), the art's own height",
    mode: "right: drawn left to right; up: built from the ground up; down; radial: swept round a centre like a compass, 'right'",
    cx: 'radial: the centre across the box, 0 left to 1 right, 0.5',
    cy: 'radial: the centre down the box, 0 top to 1 bottom, 0.5',
    start: 'radial: where the sweep starts, degrees clockwise from straight up, 0',
    dur: "seconds to draw it all from the effect's start, 4",
    ghost: 'how strongly the undrawn part shows, as pencil lines waiting for ink, 0 to 1, 0.28 (the blueprint look drops lines much fainter than a quarter)',
    glow: 'how bright the front is where the pen works, 0 to 2, 1',
    band: 'how wide the bright front is, a share of the drawing, 0.035',
    erase: 'true to take the drawing away instead, front first, false',
    px: 'the texture height in pixels on a wide screen, 1024 (a phone draws it at 640)',
  },
};
