// the side reader follows a drag along the timeline a little behind the hand. it may be behind, never
// go back: an old entry put back under a press took the thing pressed away from under it

import { describe, expect, it } from 'vitest';
import { readingCopy } from './PanelContent';

/** the reading through a run of renders, as FollowsDrag draws it: what each one showed */
function read(steps: { app: string; late: string; held: boolean }[]) {
  let drawn = { app: steps[0].app, late: steps[0].late };
  return steps.map(({ app, late, held }) => {
    const shown = readingCopy(app, late, held && late !== app, drawn);
    drawn = { app: shown, late };
    return shown;
  });
}

describe('the reading behind a drag', () => {
  it('waits for the pass behind the hand, and shows what the pass brings', () => {
    expect(read([
      { app: 'Cannae', late: 'Cannae', held: false },
      { app: 'Zama', late: 'Cannae', held: true },
      { app: 'Pydna', late: 'Cannae', held: true },
      { app: 'Pydna', late: 'Pydna', held: true },
      { app: 'Actium', late: 'Pydna', held: true },
    ])).toEqual(['Cannae', 'Cannae', 'Cannae', 'Pydna', 'Pydna']);
  });

  it('keeps the entry drawn as the hand let go through a press that comes before the pass does', () => {
    expect(read([
      { app: 'Cannae', late: 'Cannae', held: false },
      { app: 'Zama', late: 'Cannae', held: true },
      { app: 'Zama', late: 'Cannae', held: false },
      { app: 'Zama', late: 'Cannae', held: true },
      { app: 'Zama', late: 'Zama', held: true },
    ])).toEqual(['Cannae', 'Cannae', 'Zama', 'Zama', 'Zama']);
  });

  it('never puts back the entry a drag began on, once the first move has drawn another', () => {
    expect(read([
      { app: 'Cannae', late: 'Cannae', held: false },
      { app: 'Zama', late: 'Cannae', held: false },
      { app: 'Pydna', late: 'Cannae', held: true },
      { app: 'Actium', late: 'Cannae', held: true },
      { app: 'Actium', late: 'Actium', held: true },
    ])).toEqual(['Cannae', 'Zama', 'Zama', 'Zama', 'Actium']);
  });
});
