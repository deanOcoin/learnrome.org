// what the browser has stored can be anything: an older build's value, a hand-edited one, junk.
// the parsers here turn it into something the app can read without trusting any of it

import { describe, expect, it } from 'vitest';
import { parseTourMemory } from './tourMemory';
import { stringList } from './localStore';

describe('parseTourMemory', () => {
  it('keeps how far each path got', () => {
    expect({ ...parseTourMemory({ caesar: { at: 2, of: 9, walked: true }, punic: { at: 0, of: 5 } }) }).toEqual({
      caesar: { at: 2, of: 9, walked: true },
      punic: { at: 0, of: 5, walked: false },
    });
  });

  it('tidies numbers a build would not have written', () => {
    const m = parseTourMemory(JSON.parse('{"a":{"at":2.7,"of":9.9},"b":{"at":-4,"of":0},"c":{"at":1e999,"of":3,"walked":"yes"}}'));
    expect(m.a).toEqual({ at: 2, of: 9, walked: false });
    expect(m.b).toEqual({ at: 0, of: 1, walked: false });
    // every reader of it clamps to the path's last stop
    expect(m.c).toEqual({ at: Infinity, of: 3, walked: false });
  });

  it('is empty for anything that is not a record of marks', () => {
    for (const raw of [null, undefined, 0, 1, NaN, true, '', 'caesar', '__proto__', [], [{ at: 1, of: 2 }], () => 1]) {
      expect(Object.keys(parseTourMemory(raw)), String(raw)).toEqual([]);
    }
    const m = parseTourMemory({ a: null, b: 5, c: 'x', d: [], e: {}, f: { at: '1', of: 2 }, g: { at: 1 }, h: { at: 1, of: null }, i: true });
    expect(Object.keys(m)).toEqual([]);
  });

  it('cannot be given a prototype by a stored key', () => {
    // JSON.parse makes __proto__ an ordinary key, and copying it onto a plain object set that
    // object's prototype: the record then answered for 'at', 'of' and 'walked' as if they were paths
    const m = parseTourMemory(JSON.parse('{"__proto__":{"at":3,"of":9,"walked":true},"constructor":{"at":1,"of":2},"toString":{"at":0,"of":4},"caesar":{"at":2,"of":9}}'));
    expect(Object.getPrototypeOf(m)).toBeNull();
    expect('at' in m).toBe(false);
    expect((m as Record<string, unknown>).at).toBeUndefined();
    expect((m as Record<string, unknown>).walked).toBeUndefined();
    // a path nobody stored is not there, whatever it is called
    expect(m.hasOwnProperty).toBeUndefined();
    expect(m.valueOf).toBeUndefined();
    // the odd keys are kept as plain entries and nothing more
    expect(Object.keys(m).sort()).toEqual(['__proto__', 'caesar', 'constructor', 'toString']);
    expect(m.caesar).toEqual({ at: 2, of: 9, walked: false });
    // and nothing outside the record was touched
    expect(({} as Record<string, unknown>).at).toBeUndefined();
    expect(Object.hasOwn(Object.prototype, 'at')).toBe(false);
    // the way the store writes it back: a copy with one mark changed is still only data
    const copy = { ...m, caesar: { at: 3, of: 9, walked: false } };
    expect(Object.getPrototypeOf(copy)).toBe(Object.prototype);
    expect(Object.hasOwn(copy, '__proto__')).toBe(true);
  });

  it('takes a very large record whole', () => {
    const raw: Record<string, unknown> = {};
    for (let i = 0; i < 50_000; i++) raw[`path-${i}`] = { at: i, of: i + 1 };
    const m = parseTourMemory(raw);
    expect(Object.keys(m).length).toBe(50_000);
    expect(m['path-49999']).toEqual({ at: 49_999, of: 50_000, walked: false });
  });
});

describe('stringList', () => {
  it('keeps the strings of a stored list and nothing else', () => {
    expect(stringList(['a', 'b'])).toEqual(['a', 'b']);
    expect(stringList(['a', 1, null, ['b'], { c: 1 }, true, 'd', undefined, NaN])).toEqual(['a', 'd']);
    expect(stringList(['__proto__', 'constructor'])).toEqual(['__proto__', 'constructor']);
  });

  it('is empty for anything that is not a list', () => {
    for (const raw of [null, undefined, 0, 1, true, '', 'a', {}, { 0: 'a', length: 1 }, { __proto__: [] }, new Set(['a'])]) {
      expect(stringList(raw), String(raw)).toEqual([]);
    }
  });
});
