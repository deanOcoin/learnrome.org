// what older builds kept in this browser that nothing here reads any more: the September
// build's saved list, its last address (event, theme, path, region, comparison) and type size,
// and the layout a link could pin. left alone they would sit there for good, with no control in
// the app that shows or clears them, so they go with every forget and with Start fresh. at start
// all but the saved list go: that one is the reader's own choice of events, and a later build
// may read it again, so only the reader's forget removes it

import { removeStored } from './storage';

/** written by an older build, never read by this one */
export const LEGACY_KEYS = [
  'learnrome:bookmarks',
  'learnrome:resume',
  'learnrome:reading-size',
  'learnrome:layout',
  'learnrome:dock',
] as const;

/** the reader's own saved list, kept at start (see above) */
const SAVED = 'learnrome:bookmarks';

/** atStart: the clean-up a page load makes, which leaves the saved list alone */
export function dropLegacyKeys(opts: { atStart?: boolean } = {}): void {
  for (const key of LEGACY_KEYS) if (!(opts.atStart && key === SAVED)) removeStored(key);
}
