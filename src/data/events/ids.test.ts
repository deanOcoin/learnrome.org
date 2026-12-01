// event ids are addresses: /events/<id>/, ?e=<id>, tour steps, links from other sites. once one
// has been published it has to keep opening something. published.json is every id the site has
// ever served (release 2.0.1: 224 events and 25 moved addresses), and it only ever grows.
// this test can't enforce that last part: one change that drops an event and its line here
// while adding another keeps the count. a line taken out of this file is for review to catch

import { describe, expect, it } from 'vitest';
import published from './published.json';
import { EVENTS } from './index';
import { MOVED } from './moved';

const list = published as string[];
const events = new Set(EVENTS.map((e) => e.id));
const listed = new Set(list);

describe('published ids', () => {
  it('is a sorted list of distinct ids', () => {
    expect([...listed].sort()).toEqual(list);
    for (const id of list) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(list.length).toBeGreaterThanOrEqual(249);
  });

  it('every id ever published still opens something', () => {
    const lost = list.filter((id) => !events.has(id) && !(id in MOVED));
    expect(
      lost,
      'an id that was published is neither an event nor a moved address. ids are permanent: put the old id back, ' +
        'or add it to src/data/events/moved.ts pointing at the entry that tells it now'
    ).toEqual([]);
  });

  it('every event and moved address is on the list', () => {
    const unlisted = [...events, ...Object.keys(MOVED)].filter((id) => !listed.has(id)).sort();
    expect(
      unlisted,
      'a new id: add it to src/data/events/published.json (keep the list sorted) in the same change. ' +
        'once it is published it is permanent, so check the spelling first. a moved address must be an id that was published'
    ).toEqual([]);
  });
});
