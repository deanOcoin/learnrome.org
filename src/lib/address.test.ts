// the address and the history entry are written by whoever made the link or by an older build.
// these feed each reader of them the values an audit tried in a real browser (wrong types,
// prototype names, NaN and Infinity, very long strings) and pin what a good value does

import { afterEach, describe, expect, it, vi } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { MOVED } from '../data/events/moved';
import { TOURS } from '../data/tours';
import { snapToEvent } from './dateParser';
import { entryAway, entryOf, entryTop, entryTour, resolveEventId, trailingYear, writeEntry } from './address';

const CANNAE = 'cannae-216bce';
const PROTO_NAMES = ['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty', '__defineGetter__'];
// what a caller could hand over if the types were ever wrong
const NOT_STRINGS: unknown[] = [undefined, 0, 216, -216, NaN, Infinity, true, false, {}, [], [CANNAE], { id: CANNAE }, () => CANNAE, Symbol('x'), 10n];

// the quickest of three goes: a busy machine can stall any one of them for longer than the
// limit, and the slow way of reading an id is slow every time
function timed<T>(f: () => T): { out: T; ms: number } {
  let best = Infinity;
  let out = f();
  for (let k = 0; k < 3 && best >= 50; k++) {
    const t = performance.now();
    out = f();
    best = Math.min(best, performance.now() - t);
  }
  return { out, ms: best };
}

describe('resolveEventId', () => {
  it('opens every event by its own id', () => {
    EVENTS.forEach((e, i) => expect(resolveEventId(e.id), e.id).toBe(i));
  });

  it('opens the entry that tells an address that moved', () => {
    for (const [from, to] of Object.entries(MOVED)) {
      expect(eventIndexById(to), to).toBeGreaterThanOrEqual(0);
      expect(resolveEventId(from), from).toBe(eventIndexById(to));
    }
  });

  it('opens the event nearest the year an unknown id ends in', () => {
    expect(resolveEventId('made-up-216bce')).toBe(eventIndexById(CANNAE));
    expect(resolveEventId('216bce')).toBe(eventIndexById(CANNAE));
    expect(resolveEventId('anything-14ce')).toBe(snapToEvent(EVENTS, 14).index);
    expect(resolveEventId('x-0044bce')).toBe(snapToEvent(EVENTS, -44).index);
    // a typed link in capitals has always worked
    expect(resolveEventId('Made-Up-216BCE')).toBe(eventIndexById(CANNAE));
    // only the digits next to the era count, as before
    expect(resolveEventId('1e9ce')).toBe(snapToEvent(EVENTS, 9).index);
    expect(resolveEventId('-500ce')).toBe(snapToEvent(EVENTS, 500).index);
    expect(resolveEventId('0x10ce')).toBe(snapToEvent(EVENTS, 10).index);
    // a year no event is near still opens something real
    expect(resolveEventId('99999999999999999999999bce')).toBe(snapToEvent(EVENTS, -99999999999999999999999).index);
  });

  it('is nothing for an id that names no event and ends in no year', () => {
    for (const id of [null, '', 'no-such-event', 'bce', 'ce', '-', 'cannae', 'cannae-216', 'cannae-216bc', '216bcee', 'nance', 'infinityce', ...PROTO_NAMES]) {
      expect(resolveEventId(id), String(id)).toBe(-1);
    }
  });

  it('is nothing for an id with a character no real id has, whatever it ends in', () => {
    for (const id of [
      'caesar_44bce',
      'a b-44bce',
      ' 44bce',
      '44bce ',
      '44bce\n',
      '<script>44bce',
      '"onload=44bce',
      '../../x-44bce',
      'x/44bce',
      'x.44bce',
      'x%0044bce',
      'x\u000044bce',
      'é-44bce',
      // digits and letters from other scripts
      'x-４４bce',
      'x-٤٤bce',
      'x-44ВСЕ',
      '__proto__-44bce',
      `${CANNAE} `,
      `${CANNAE}#`,
    ]) {
      expect(resolveEventId(id), JSON.stringify(id)).toBe(-1);
    }
  });

  it('is nothing for an id longer than any the site has served', () => {
    const longest = Math.max(...EVENTS.map((e) => e.id.length), ...Object.keys(MOVED).map((k) => k.length));
    expect(longest).toBeLessThanOrEqual(96);
    const at96 = 'a'.repeat(89) + '-216bce';
    expect(at96.length).toBe(96);
    expect(resolveEventId(at96)).toBe(eventIndexById(CANNAE));
    expect(resolveEventId('a' + at96)).toBe(-1);
    expect(resolveEventId('9'.repeat(400) + 'ce')).toBe(-1);
  });

  it('returns at once on a run of digits of any length', () => {
    // the pattern this guards against took 5 s on 100,000 digits and 20 s on 200,000
    for (const tail of ['', 'x', 'z', 'ce', 'bce', '-216bce']) {
      for (const n of [16_000, 100_000, 200_000]) {
        const id = '1'.repeat(n) + tail;
        const { out, ms } = timed(() => resolveEventId(id));
        expect(out, `${n} digits + '${tail}'`).toBe(-1);
        expect(ms, `${n} digits + '${tail}'`).toBeLessThan(50);
      }
    }
  });

  it('returns at once on very long strings of other kinds', () => {
    for (const id of ['a'.repeat(5_000_000), '-'.repeat(1_000_000) + '216bce', 'bce'.repeat(300_000), `${CANNAE}${'\u0000'.repeat(500_000)}`, '😀'.repeat(200_000) + '1ce']) {
      const { out, ms } = timed(() => resolveEventId(id));
      expect(out).toBe(-1);
      expect(ms).toBeLessThan(50);
    }
  });

  it('never throws and never leaves the corpus, whatever it is handed', () => {
    for (const v of NOT_STRINGS) expect(resolveEventId(v as string), String(v)).toBe(-1);
    for (const id of ['0ce', '0bce', '00000ce', '1ce', '1453ce', '9999ce', '1000000bce', '9'.repeat(93) + 'bce', '9'.repeat(94) + 'ce']) {
      const i = resolveEventId(id);
      expect(Number.isInteger(i) && i >= 0 && i < EVENTS.length, id).toBe(true);
    }
  });
});

describe('trailingYear', () => {
  it('reads the year an id ends in', () => {
    expect(trailingYear('cannae-216bce')).toBe(-216);
    expect(trailingYear('tiberius-14ce')).toBe(14);
    expect(trailingYear('samnite-wars-343bce-checkpoint-290bce')).toBe(-290);
    expect(trailingYear('216bce')).toBe(-216);
    expect(trailingYear('bce')).toBeNull();
    expect(trailingYear('ce')).toBeNull();
    expect(trailingYear('')).toBeNull();
    expect(trailingYear('216')).toBeNull();
    expect(trailingYear('216bc')).toBeNull();
  });

  it('agrees with the pattern it replaced on every short id', () => {
    // the old pattern, safe here because nothing below is longer than 14 characters
    const old = (s: string): number | null => {
      const m = /(\d+)(bce|ce)$/.exec(s);
      if (!m) return null;
      const n = Number(m[1]);
      return m[2] === 'bce' ? -n : n;
    };
    const alphabet = ['0', '1', '9', 'b', 'c', 'e', '-', 'a'];
    // a small fixed generator, so a failure names the same string every run
    let seed = 20261201;
    const next = (n: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % n;
    };
    for (let k = 0; k < 40_000; k++) {
      let s = '';
      for (let len = next(15); len > 0; len--) s += alphabet[next(alphabet.length)];
      const want = old(s);
      const got = trailingYear(s);
      if (!Object.is(got, want)) throw new Error(`'${s}': the pattern read ${want}, trailingYear read ${got}`);
    }
  });
});

describe('the history entry', () => {
  const tour = TOURS[0].id;
  const other = EVENTS[0].id === CANNAE ? EVENTS[1].id : EVENTS[0].id;
  const NOT_ENTRIES: unknown[] = [null, undefined, 0, 1, NaN, Infinity, '', 'away', CANNAE, true, false, Symbol('s'), 10n, () => ({ tour })];

  it('carries nothing unless it is an object', () => {
    for (const s of NOT_ENTRIES) {
      expect(entryOf(s)).toEqual({});
      expect(entryTour(s)).toBeNull();
      expect(entryAway(s, other)).toBeNull();
      expect(entryTop(s)).toBe(0);
    }
    // objects of the wrong kind are read like an empty entry
    for (const s of [[], [1, 2, 3], new Date(0), new Map([['tour', tour]]), new Set([tour]), /x/, Object.create(null)]) {
      expect(entryTour(s)).toBeNull();
      expect(entryAway(s, other)).toBeNull();
      expect(entryTop(s)).toBe(0);
    }
  });

  it('names a path only if it is one of the paths', () => {
    for (const t of TOURS) expect(entryTour({ tour: t.id })).toBe(t.id);
    expect(entryTour({ tour, away: { id: CANNAE, top: 3 }, top: 9 })).toBe(tour);
    for (const t of [undefined, null, '', 'no-such-path', tour.toUpperCase(), ` ${tour}`, 0, 1, NaN, true, [tour], { id: tour }, { toString: () => tour }, 'x'.repeat(1_500_000), ...PROTO_NAMES]) {
      expect(entryTour({ tour: t }), String(t)).toBeNull();
    }
  });

  it('gives the place a look was made from', () => {
    expect(entryAway({ away: { id: CANNAE, top: 120, mark: 7 } }, other)).toEqual({ id: CANNAE, top: 120, mark: 7 });
    expect(entryAway({ away: { id: CANNAE, top: 120 } }, other)).toEqual({ id: CANNAE, top: 120, mark: undefined });
    expect(entryAway({ away: { id: CANNAE } }, other)).toEqual({ id: CANNAE, top: 0, mark: undefined });
    // never a look away from the event that is open
    expect(entryAway({ away: { id: CANNAE, top: 120 } }, CANNAE)).toBeNull();
  });

  it('takes only an event in the corpus as the place', () => {
    const moved = Object.keys(MOVED)[0];
    for (const id of [undefined, null, '', 'no-such-event', moved, CANNAE.toUpperCase(), `${CANNAE} `, 0, 216, NaN, true, [CANNAE], { id: CANNAE }, { toString: () => CANNAE }, 'x'.repeat(5_000_000), ...PROTO_NAMES]) {
      expect(entryAway({ away: { id, top: 5 } }, other), String(id).slice(0, 40)).toBeNull();
    }
    for (const away of [null, undefined, 0, 1, NaN, true, CANNAE, [], [CANNAE], () => CANNAE, { top: 5 }, { ID: CANNAE }]) {
      expect(entryAway({ away }, other), String(away)).toBeNull();
    }
  });

  it('takes only numbers for how far down the text was, and for the mark', () => {
    const top = (v: unknown) => entryAway({ away: { id: CANNAE, top: v } }, other)?.top;
    for (const v of [undefined, null, '120', '', true, [], {}, [120], NaN, 0, -0, -1, -Infinity]) expect(top(v), String(v)).toBe(0);
    expect(top(0.5)).toBe(0.5);
    expect(top(1e308)).toBe(1e308);
    // too far down is the bottom, to whatever scrolls there
    expect(top(Infinity)).toBe(Infinity);

    const mark = (v: unknown) => entryAway({ away: { id: CANNAE, top: 1, mark: v } }, other)?.mark;
    for (const v of [undefined, null, '7', '', true, [], {}, [7]]) expect(mark(v), String(v)).toBeUndefined();
    expect(mark(0)).toBe(0);
    expect(mark(-3)).toBe(-3);
    expect(mark(1764547200000)).toBe(1764547200000);
  });

  it('copies nothing else out of the entry', () => {
    const a = entryAway({ away: { id: CANNAE, top: 4, mark: 2, html: '<img src=x>', __proto__: { extra: 1 } } }, other);
    expect(Object.keys(a!).sort()).toEqual(['id', 'mark', 'top']);
    const parsed = entryAway(JSON.parse(`{"away":{"id":"${CANNAE}","top":4,"__proto__":{"id":"x"},"constructor":1}}`), other);
    expect(parsed).toEqual({ id: CANNAE, top: 4, mark: undefined });
    expect(Object.getPrototypeOf(parsed)).toBe(Object.prototype);
  });

  it('reads how far down an entry was left', () => {
    expect(entryTop({ top: 120 })).toBe(120);
    expect(entryTop({ top: 0.25 })).toBe(0.25);
    expect(entryTop({ top: Infinity })).toBe(Infinity);
    for (const v of [undefined, null, '120', true, [], {}, [120], NaN, 0, -1, -Infinity]) expect(entryTop({ top: v }), String(v)).toBe(0);
  });

  it('is quick on a deep or a very large entry', () => {
    let deep: unknown = { id: CANNAE };
    for (let i = 0; i < 400; i++) deep = { away: deep, tour: deep, top: deep };
    const big = { away: { id: 'x'.repeat(1_500_000), top: 1 }, tour: 'y'.repeat(1_500_000), top: 'z'.repeat(1_500_000) };
    for (const s of [deep, big]) {
      const { ms } = timed(() => {
        entryTour(s);
        entryAway(s, other);
        entryTop(s);
      });
      expect(ms).toBeLessThan(50);
    }
  });
});

describe('writeEntry', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes the entry the way it was asked to', () => {
    const calls: unknown[][] = [];
    vi.stubGlobal('window', {
      history: {
        pushState: (...a: unknown[]) => void calls.push(['push', ...a]),
        replaceState: (...a: unknown[]) => void calls.push(['replace', ...a]),
      },
    });
    const url = new URL('https://learnrome.org/?e=cannae-216bce');
    expect(writeEntry('push', { tour: 'x' }, url)).toBe(true);
    expect(writeEntry('replace', null)).toBe(true);
    expect(calls).toEqual([
      ['push', { tour: 'x' }, '', url],
      ['replace', null, '', undefined],
    ]);
  });

  it('drops a write the browser refuses and says so', () => {
    // safari after 100 writes in 10 seconds
    const refuse = () => {
      throw new DOMException('Attempt to use history.replaceState() more than 100 times per 10 seconds', 'SecurityError');
    };
    vi.stubGlobal('window', { history: { pushState: refuse, replaceState: refuse } });
    expect(writeEntry('replace', null, '/?e=cannae-216bce')).toBe(false);
    expect(writeEntry('push', null, '/?e=cannae-216bce')).toBe(false);
  });
});
