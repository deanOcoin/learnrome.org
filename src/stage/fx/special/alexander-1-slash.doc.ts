import type { FxDoc } from '../kinds';

/** the stroke of a blade, seen as light: Alexander's sword through the knot at Gordion */
export const DOC: FxDoc = {
  about:
    'the stroke of a blade as a bright arc of light at `at`, facing the view, from upper right to lower left: it runs along its curve in a tenth of a second from the effect\'s `from`, then fades',
  p: {
    size: 'metres across the arc, 1.4',
    strength: '0 to 2, 1.2',
    decay: 'seconds it takes to fade, 0.45',
    colour: 'a pigment, flame',
    flip: 'true for a stroke from upper left to lower right',
  },
};
