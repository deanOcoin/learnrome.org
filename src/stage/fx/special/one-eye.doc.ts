import type { FxDoc } from '../kinds';

/** the view through one eye, for Philip II after the arrow at Methone took his right eye */
export const DOC: FxDoc = {
  about:
    'the view through one eye: the blind side of the picture goes dark behind a soft edge that leans in toward the bottom, where the nose would be, and drifts a little; it closes over `close` seconds from the effect’s `from` and covers the whole screen whatever its shape (`at` is not used)',
  p: {
    side: "'right' or 'left', the side that is blind, right",
    cover: 'the share of the width that goes dark at the middle of the picture, 0.38',
    soft: 'how wide the edge is, as a share of the width, 0.1',
    close: 'seconds it takes to close, 1.2',
    strength: '0 to 1, how dark the blind side is, 0.96',
    colour: 'a pigment, letterbox',
  },
};
