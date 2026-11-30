// a moved address has to land on a real entry, in one hop, and never shadow a live one

import { describe, expect, it } from 'vitest';
import { EVENTS } from './index';
import { MOVED } from './moved';

describe('moved addresses', () => {
  const ids = new Set(EVENTS.map((e) => e.id));

  it('none is still an event', () => {
    for (const from of Object.keys(MOVED)) expect(ids.has(from), from).toBe(false);
  });

  it('each opens an event that exists', () => {
    for (const [from, to] of Object.entries(MOVED)) expect(ids.has(to), `${from} -> ${to}`).toBe(true);
  });

  it('each lands within a lifetime of its own year', () => {
    // the year is the end of the id: a checkpoint filed under the wrong entry would be decades off
    for (const [from, to] of Object.entries(MOVED)) {
      const m = /(\d+)(bce|ce)$/.exec(from)!;
      const year = m[2] === 'bce' ? -Number(m[1]) : Number(m[1]);
      const e = EVENTS.find((x) => x.id === to)!;
      const near = year >= e.year - 1 && year <= (e.yearEnd ?? e.year) + 60;
      expect(near, `${from} -> ${to} (${e.year})`).toBe(true);
    }
  });
});
