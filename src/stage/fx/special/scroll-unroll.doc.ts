import type { FxDoc } from '../kinds';

/** a scroll opening on the picture or rolling shut on it, for the papyrus look (Cleopatra) */
export const DOC: FxDoc = {
  about:
    'a scroll opening on the picture from its middle, or rolling shut on it: two rolls of the sheet part and travel out to the edges of the screen over `dur` seconds from the effect’s `from`, the picture between them and the table the scroll lies on beyond; it covers the whole screen whatever its shape (`at` is not used), and a still or reduced motion shows the picture whole',
  p: {
    close: 'true to roll the scroll shut instead of opening it, false',
    dur: 'seconds the opening or closing takes, 2.4',
    paper: 'a pigment for the sheet of the rolls, papyrus',
    dark: 'a pigment for the rolls’ shading and inked edges, sepia-wash',
    table: 'a pigment for what the scroll lies on, lamp-black',
  },
};
