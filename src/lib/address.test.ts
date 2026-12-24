// the address and the history entry are written by whoever made the link or by an older build.
// these feed each reader of them the values an audit tried in a real browser (wrong types,
// prototype names, NaN and Infinity, very long strings) and pin what a good value does

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { MOVED } from '../data/events/moved';
import { TOURS } from '../data/tours';
import { snapToEvent } from './dateParser';
import {
  NO_LAYERS,
  addressFor,
  entriesOver,
  entryAway,
  entryHeight,
  entryKept,
  entryOf,
  entryOver,
  entryTop,
  entryTour,
  layerCode,
  layersOf,
  leftEntry,
  mendEntry,
  openOn,
  planLayers,
  resolveEventId,
  resolveRulerId,
  rulersAddressed,
  trailingYear,
  tryEntry,
  withOpen,
  writeEntry,
  type Entry,
  type EntryState,
  type Layers,
} from './address';
import { ROSTER } from '../rulers/roster';
import { ALL_REGION_IDS } from '../types';
import world from '../data/world/generated/world.gen.json';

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
    // mulberry32, seeded, so a failure names the same string every run. it was a multiply in
    // doubles, which lost its low bits past 2^53 and made 47 strings, none ending in a year
    let seed = 20261201;
    const next = (n: number) => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * n);
    };
    // three bugs planted one at a time (a digit missed at the start, no digits read as 0, a minus
    // read as a sign) were each caught within the first 460 strings: 4,000 is plenty, and quick
    for (let k = 0; k < 4_000; k++) {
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
  type Refusal = 'throw' | 'ignore' | null;
  const REFUSED = 'Attempt to use history.replaceState() more than 100 times per 10 seconds';

  // a window with a history of its own, a refusal that can be switched on (safari throws, chrome
  // ignores), and optionally chrome's own limit: 200 writes, then none until ten seconds after the
  // count began (it starts over on the first write after that)
  function browser(opts: { chromeLimit?: boolean } = {}) {
    const entries: { state: unknown; href: string }[] = [{ state: null, href: 'https://learnrome.org/?e=a' }];
    let at = 0;
    let count = 0;
    let since = Date.now();
    const pop = new Set<() => void>();
    const b = {
      refuse: null as Refusal,
      calls: [] as string[],
      entries,
      get href() {
        return entries[at].href;
      },
      get state() {
        return entries[at].state;
      },
      back() {
        at--;
        pop.forEach((f) => f());
      },
    };
    const write = (how: 'push' | 'replace') => (state: unknown, _title: string, url?: URL | string) => {
      b.calls.push(how);
      if (b.refuse === 'throw') throw new DOMException(REFUSED, 'SecurityError');
      if (b.refuse === 'ignore') return;
      if (opts.chromeLimit && ++count > 200) {
        if (Date.now() - since <= 10_000) return;
        count = 1;
        since = Date.now();
      }
      const href = url == null ? entries[at].href : new URL(String(url), entries[at].href).href;
      if (how === 'push') {
        entries.splice(at + 1);
        entries.push({ state, href });
        at++;
      } else entries[at] = { state, href };
    };
    vi.stubGlobal('window', {
      history: { pushState: write('push'), replaceState: write('replace') },
      location: {
        get href() {
          return entries[at].href;
        },
      },
      addEventListener: (type: string, f: () => void) => type === 'popstate' && pop.add(f),
      removeEventListener: (type: string, f: () => void) => type === 'popstate' && pop.delete(f),
    });
    return b;
  }
  const to = (id: string) => new URL(`https://learnrome.org/?e=${id}`);

  let open: ReturnType<typeof browser> | null = null;
  const start = (opts?: { chromeLimit?: boolean }) => (open = browser(opts));
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    // whatever is still kept lands, so no test leaves a timer to the next
    if (open) open.refuse = null;
    vi.advanceTimersByTime(20_000);
    open = null;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('writes the entry the way it was asked to', () => {
    const b = start();
    expect(writeEntry('push', { tour: 'x' }, to('b'))).toBe(true);
    expect(writeEntry('replace', null)).toBe(true);
    expect(b.entries).toEqual([
      { state: null, href: to('a').href },
      { state: null, href: to('b').href },
    ]);
    vi.advanceTimersByTime(20_000);
    expect(b.calls).toEqual(['push', 'replace']);
  });

  it('keeps a write the browser refuses and makes it once the browser lets it', () => {
    // safari after 100 writes in 10 seconds
    const b = start();
    b.refuse = 'throw';
    expect(writeEntry('replace', { tour: 'x' }, to('b'))).toBe(false);
    expect(writeEntry('push', null, to('c'))).toBe(false);
    expect(writeEntry('replace', null, to('d'))).toBe(false);
    expect(b.href).toBe(to('a').href);
    vi.advanceTimersByTime(5_000);
    b.refuse = null;
    vi.advanceTimersByTime(1_000);
    // the latest write, and a push because one of those it stands for was
    expect(b.entries.map((e) => e.href)).toEqual([to('a').href, to('d').href]);
    const n = b.calls.length;
    vi.advanceTimersByTime(20_000);
    expect(b.calls.length).toBe(n);
  });

  it('notices a write chrome ignored without a word', () => {
    const b = start();
    b.refuse = 'ignore';
    expect(writeEntry('replace', null, to('b'))).toBe(false);
    b.refuse = null;
    vi.advanceTimersByTime(1_000);
    expect(b.href).toBe(to('b').href);
    expect(b.entries.length).toBe(1);
  });

  it('catches up with a held key that ran into chrome’s limit', () => {
    const b = start({ chromeLimit: true });
    // the page's own write as it opens, then a key held from about a second in, 30 a second
    writeEntry('replace', null, to('e0'));
    vi.advanceTimersByTime(1_000);
    let last = '';
    for (let i = 1; i <= 260; i++) {
      last = `e${i}`;
      writeEntry('replace', null, to(last));
      vi.advanceTimersByTime(33);
    }
    // let go while chrome is refusing: the address is behind the screen
    expect(b.href).not.toBe(to(last).href);
    vi.advanceTimersByTime(15_000);
    expect(b.href).toBe(to(last).href);
    expect(b.entries.length).toBe(1);
  });

  it('stops trying once a later write lands', () => {
    const b = start();
    b.refuse = 'throw';
    writeEntry('replace', null, to('b'));
    b.refuse = null;
    expect(writeEntry('replace', null, to('c'))).toBe(true);
    const n = b.calls.length;
    vi.advanceTimersByTime(20_000);
    expect(b.calls.length).toBe(n);
    expect(b.href).toBe(to('c').href);
  });

  it('stops trying when the reader goes Back', () => {
    const b = start();
    writeEntry('push', null, to('b'));
    b.refuse = 'throw';
    writeEntry('replace', null, to('c'));
    b.refuse = null;
    b.back();
    const n = b.calls.length;
    vi.advanceTimersByTime(20_000);
    expect(b.calls.length).toBe(n);
    expect(b.href).toBe(to('a').href);
  });

  it('gives up after fifteen goes', () => {
    const b = start();
    b.refuse = 'throw';
    writeEntry('replace', null, to('b'));
    vi.advanceTimersByTime(60_000);
    expect(b.calls.length).toBe(1 + 15);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('notices chrome ignoring an entry at the address of the one before, by its state', () => {
    // the menu opened just after a long drag along the timeline
    const b = start();
    Object.defineProperty(window.history, 'state', { get: () => b.state });
    b.refuse = 'ignore';
    expect(writeEntry('push', { over: { page: 'p', trail: [''], open: ['menu'] } }, to('a'))).toBe(false);
    b.refuse = null;
    vi.advanceTimersByTime(1_000);
    expect(b.entries.length).toBe(2);
    expect(layersOf('', b.state)).toEqual({ ...NO_LAYERS, open: ['menu'] });
  });

  it('knows what the entry it left said, once Back has landed on another', () => {
    const b = start();
    Object.defineProperty(window.history, 'state', { get: () => b.state });
    writeEntry('push', { tour: 'x', base: 7 }, to('b'));
    b.back();
    expect(leftEntry()).toEqual({ state: { tour: 'x', base: 7 }, href: to('b').href });
    expect(leftEntry()).toEqual({ state: {}, href: to('a').href });
  });

  it('counts a write it is keeping as what the entry says, and lets it go as Back leaves that entry', () => {
    // a long drag in safari: the last entry it came to is on the screen, and not in the address yet
    const b = start();
    writeEntry('push', { base: 7 }, to('b'));
    b.refuse = 'throw';
    writeEntry('replace', { base: 7 }, to('c'));
    expect(entryKept()).toBe(true);
    b.back();
    expect(leftEntry()).toEqual({ state: { base: 7 }, href: to('c').href });
    expect(entryKept()).toBe(false);
    b.refuse = null;
    vi.advanceTimersByTime(20_000);
    expect(b.entries.map((e) => e.href)).toEqual([to('a').href, to('b').href]);
  });

  it('makes a write that can be asked again now or not at all', () => {
    const b = start();
    b.refuse = 'throw';
    expect(tryEntry('push', { tour: 'x' }, to('b'))).toBe(false);
    expect(entryKept()).toBe(false);
    // nor over one that is still kept: it was worked out from an address that is behind
    writeEntry('replace', null, to('c'));
    b.refuse = null;
    expect(tryEntry('push', { tour: 'x' }, to('b'))).toBe(false);
    vi.advanceTimersByTime(1_000);
    expect(tryEntry('push', { tour: 'x' }, to('d'))).toBe(true);
    expect(b.entries.map((e) => e.href)).toEqual([to('c').href, to('d').href]);
  });

  it('takes a later write of state alone into the one it keeps', () => {
    const b = start();
    b.refuse = 'ignore';
    writeEntry('replace', { away: { id: 'x', top: 0 } }, to('b'));
    // 'carry on from here' while the address is behind: the entry loses its mark
    writeEntry('replace', null);
    b.refuse = null;
    vi.advanceTimersByTime(1_000);
    expect(b.href).toBe(to('b').href);
    expect(b.state).toBeNull();
  });
});

describe('a ruler in the address', () => {
  // ids someone could put after ?r=: markup, paths, other scripts, prototype names, padding
  const HOSTILE = [
    '<script>',
    '"onload=x',
    '../trajan',
    'trajan/',
    'trajan.html',
    'tra jan',
    ' trajan',
    'trajan ',
    'trajan\n',
    'trajan%00',
    'trajan\u0000',
    'tra_jan',
    'trajan#',
    'trajan?x',
    'tr\u0430jan', // a Cyrillic a
    '\uff54\uff52\uff41\uff4a\uff41\uff4e', // fullwidth letters
    '-trajan',
    'trajan-',
    'tra--jan',
    '-',
    '--',
    'javascript:alert(1)',
  ];

  it('takes every ruler by their own id, and a typed one in capitals', () => {
    for (const r of ROSTER) expect(resolveRulerId(r.id), r.id).toBe(r.id);
    expect(resolveRulerId('Trajan')).toBe('trajan');
    expect(resolveRulerId('JULIUS-CAESAR')).toBe('julius-caesar');
  });

  it('is nothing for an id no ruler could have', () => {
    for (const id of [...HOSTILE, ...NOT_STRINGS, null, '', 'a'.repeat(97), 'a'.repeat(5_000_000)]) {
      expect(resolveRulerId(id), JSON.stringify(String(id)).slice(0, 40)).toBeNull();
    }
    // prototype names are shaped like ids: the roster decides (they are not in it), not the address
    expect(resolveRulerId('constructor')).toBe('constructor');
    expect(resolveRulerId('a'.repeat(96))).toBe('a'.repeat(96));
  });

  it('is quick on a very long id', () => {
    for (const id of ['a-'.repeat(2_000_000), 'a'.repeat(5_000_000), `${'a-'.repeat(47)}!`]) {
      const { out, ms } = timed(() => resolveRulerId(id));
      expect(out).toBeNull();
      expect(ms).toBeLessThan(50);
    }
  });

  it('counts as an address of its own only when it is the list or shaped like an id', () => {
    expect(rulersAddressed('?r=')).toBe(true);
    expect(rulersAddressed('?r')).toBe(true);
    expect(rulersAddressed('?r=trajan')).toBe(true);
    expect(rulersAddressed('?e=cannae-216bce&r=trajan&play')).toBe(true);
    expect(rulersAddressed('?r=no-such-ruler')).toBe(true);
    for (const id of HOSTILE) expect(rulersAddressed(`?r=${encodeURIComponent(id)}`), id).toBe(false);
    expect(rulersAddressed('')).toBe(false);
    expect(rulersAddressed('?e=cannae-216bce')).toBe(false);
    expect(rulersAddressed('?R=trajan')).toBe(false);
    expect(rulersAddressed('?play')).toBe(false);
  });

  it('opens the list, a page, or a story over a page', () => {
    expect(layersOf('', null)).toEqual(NO_LAYERS);
    expect(layersOf('?e=cannae-216bce', null)).toEqual(NO_LAYERS);
    expect(layersOf('?r=', null)).toEqual({ rulers: { ruler: null }, story: null });
    expect(layersOf('?r=trajan', null)).toEqual({ rulers: { ruler: 'trajan' }, story: null });
    expect(layersOf('?r=Trajan', null)).toEqual({ rulers: { ruler: 'trajan' }, story: null });
    expect(layersOf('?r=trajan&play', null)).toEqual({ rulers: { ruler: 'trajan' }, story: { id: 'trajan', chain: false, bare: false } });
    expect(layersOf('?r=trajan&play=', null)).toEqual(layersOf('?r=trajan&play', null));
    // the entry says how it was opened: from the reading (nothing of the rulers under it), in a chain
    expect(layersOf('?r=trajan&play', { over: { page: 'x', trail: [], bare: true, chain: true } })).toEqual({
      rulers: null,
      story: { id: 'trajan', chain: true, bare: true },
    });
  });

  it('opens the list for an r that cannot be an id, and plays nothing without a ruler', () => {
    for (const id of HOSTILE) {
      expect(layersOf(`?r=${encodeURIComponent(id)}&play`, null), id).toEqual({ rulers: { ruler: null }, story: null });
    }
    expect(layersOf('?play', null)).toEqual(NO_LAYERS);
    expect(layersOf('?r=&play', null)).toEqual({ rulers: { ruler: null }, story: null });
    expect(layersOf(`?r=${'a'.repeat(200)}`, null)).toEqual({ rulers: { ruler: null }, story: null });
  });

  it('reads an entry’s over only when every part of it is the right kind', () => {
    expect(entryOver({ over: { page: 'p', trail: ['', 'r'] } })).toEqual({ page: 'p', trail: ['', 'r'] });
    expect(entryOver({ over: { page: 'p', trail: ['', 'r'], chain: true, bare: true } })).toEqual({ page: 'p', trail: ['', 'r'], chain: true, bare: true });
    for (const over of [null, undefined, 0, 'p', true, [], ['p'], { trail: [] }, { page: '' }, { page: 1 }, { page: 'x'.repeat(33) }, { page: ['p'] }, () => 'p']) {
      expect(entryOver({ over }), JSON.stringify(over) ?? String(over)).toBeNull();
    }
    for (const s of [null, undefined, 0, 'over', [], Symbol('s')]) expect(entryOver(s)).toBeNull();
    // a trail of the wrong kind is no trail; flags are true or nothing
    for (const trail of ['r', [1], [null], ['x'.repeat(101)], ['', '', '', '', ''], { 0: '' }]) {
      expect(entryOver({ over: { page: 'p', trail } })?.trail, JSON.stringify(trail)).toEqual([]);
    }
    expect(entryOver({ over: { page: 'p', trail: [], chain: 'yes', bare: 1 } })).toEqual({ page: 'p', trail: [] });
    // nothing else is copied out
    const o = entryOver(JSON.parse('{"over":{"page":"p","trail":[],"html":"<img>","__proto__":{"chain":true}}}'));
    expect(o).toEqual({ page: 'p', trail: [] });
    expect(Object.getPrototypeOf(o)).toBe(Object.prototype);
  });

  it('writes r and play after the rest of the address, and takes them out again', () => {
    const at = 'https://learnrome.org/?e=cannae-216bce&dock=side';
    expect(addressFor(at, { rulers: { ruler: null }, story: null }).search).toBe('?e=cannae-216bce&dock=side&r=');
    expect(addressFor(at, { rulers: { ruler: 'trajan' }, story: null }).search).toBe('?e=cannae-216bce&dock=side&r=trajan');
    expect(addressFor(at, { rulers: { ruler: 'trajan' }, story: { id: 'trajan', chain: false, bare: false } }).search).toBe('?e=cannae-216bce&dock=side&r=trajan&play');
    expect(addressFor(`${at}&r=nero&play`, NO_LAYERS).search).toBe('?e=cannae-216bce&dock=side');
    expect(addressFor('https://learnrome.org/?r=x&play', NO_LAYERS).href).toBe('https://learnrome.org/');
    // what it writes reads back as what was asked
    const story: Layers = { rulers: null, story: { id: 'trajan', chain: true, bare: true } };
    expect(layersOf(addressFor(at, story).search, { over: { page: 'p', trail: [], chain: true, bare: true } })).toEqual(story);
  });
});

describe('the history a ruler’s layers write', () => {
  const PAGE = 'this-load';
  const HREF = 'https://learnrome.org/?e=cannae-216bce';
  const list: Layers = { rulers: { ruler: null }, story: null };
  const page = (ruler: string): Layers => ({ rulers: { ruler }, story: null });
  const story = (id: string, o: { chain?: boolean; bare?: boolean } = {}): Layers => ({ rulers: o.bare ? null : { ruler: id }, story: { id, chain: !!o.chain, bare: !!o.bare } });

  // a browser's history, driven only by what planLayers says: push, replace, or Back by some steps
  function walk(start: EntryState | null = null) {
    const entries: { state: EntryState | null; href: string }[] = [{ state: start, href: HREF }];
    let at = 0;
    let layers: Layers = NO_LAYERS;
    return {
      get layers() {
        return layers;
      },
      get at() {
        return at;
      },
      entries,
      to(next: Layers, page = PAGE) {
        const step = planLayers(layers, next, entries[at].state ?? {}, entries[at].href, page);
        layers = next;
        if (!step) return 'none';
        if (step.how === 'go') {
          at += step.delta;
          expect(at, 'Back past the first entry').toBeGreaterThanOrEqual(0);
          // where it lands has to show what was asked for
          expect(layersOf(new URL(entries[at].href).search, entries[at].state)).toEqual(next);
          return `back ${-step.delta}`;
        }
        if (step.how === 'push') {
          entries.splice(at + 1);
          entries.push({ state: step.state, href: step.url.href });
          at++;
        } else entries[at] = { state: step.state, href: step.url.href };
        expect(layersOf(new URL(entries[at].href).search, entries[at].state)).toEqual(next);
        return step.how;
      },
      back() {
        at--;
        layers = layersOf(new URL(entries[at].href).search, entries[at].state);
      },
    };
  }

  it('makes an entry for each layer going in, so Back closes the story, then the page, then the list', () => {
    const w = walk();
    expect(w.to(list)).toBe('push');
    expect(w.to(page('trajan'))).toBe('push');
    expect(w.to(story('trajan'))).toBe('push');
    expect(w.entries.map((e) => new URL(e.href).search)).toEqual(['?e=cannae-216bce', '?e=cannae-216bce&r=', '?e=cannae-216bce&r=trajan', '?e=cannae-216bce&r=trajan&play']);
    w.back();
    expect(w.layers).toEqual(page('trajan'));
    w.back();
    expect(w.layers).toEqual(list);
    w.back();
    expect(w.layers).toEqual(NO_LAYERS);
  });

  it('goes Back to the entry a close returns to, when this page load made it', () => {
    const w = walk();
    w.to(list);
    w.to(page('trajan'));
    w.to(story('trajan'));
    expect(w.to(page('trajan'))).toBe('back 1');
    expect(w.to(list)).toBe('back 1');
    expect(w.to(NO_LAYERS)).toBe('back 1');
    expect(w.at).toBe(0);
  });

  it('goes Back as far as it must to close everything', () => {
    const w = walk();
    w.to(list);
    w.to(page('trajan'));
    expect(w.to(NO_LAYERS)).toBe('back 2');
    expect(w.at).toBe(0);
  });

  it('writes over the entry for a move sideways: the next page, a story playing on', () => {
    const w = walk();
    w.to(list);
    w.to(page('trajan'));
    expect(w.to(page('hadrian'))).toBe('replace');
    expect(w.to(story('hadrian', { chain: true }))).toBe('push');
    expect(w.to(story('antoninus-pius', { chain: true }))).toBe('replace');
    // the story played on past the page under it: closing writes the page it ended on over the
    // story's entry, and Back still leads through the page it began from, the list, and out
    expect(w.to(page('antoninus-pius'))).toBe('replace');
    expect(w.entries).toHaveLength(4);
    w.back();
    expect(w.layers).toEqual(page('hadrian'));
    w.back();
    expect(w.layers).toEqual(list);
    w.back();
    expect(w.layers).toEqual(NO_LAYERS);
  });

  it('a story from the reading has nothing under it, and closes back to the app', () => {
    const w = walk();
    expect(w.to(story('trajan', { bare: true }))).toBe('push');
    expect(layersOf(new URL(w.entries[1].href).search, w.entries[1].state)).toEqual(story('trajan', { bare: true }));
    expect(w.to(NO_LAYERS)).toBe('back 1');
  });

  it('writes over the entry when the entry under it is not this page load’s', () => {
    // a reload, or a shared link: the entry is another load's, and Back into it loads the page again
    const w = walk({ over: { page: 'an-earlier-load', trail: ['', 'r'] } });
    expect(w.to(page('trajan'), 'an-earlier-load')).toBe('push');
    expect(w.to(NO_LAYERS, 'this-load')).toBe('replace');
    expect(w.entries[w.at].state).toBeNull();
    expect(new URL(w.entries[w.at].href).search).toBe('?e=cannae-216bce');
  });

  it('starts a trail on the entry it is on, which a reload makes this load’s', () => {
    const w = walk({ over: { page: 'an-earlier-load', trail: ['', 'r'] }, tour: 'x' });
    expect(w.to(list)).toBe('push');
    expect(w.entries[1].state?.over?.trail).toEqual(['']);
    // the path and the look carry over to the entry above; how far down the text was does not
    expect(w.entries[1].state?.tour).toBe('x');
    expect(w.to(NO_LAYERS)).toBe('back 1');
  });

  it('keeps what else the entry says when it closes the layers over it', () => {
    const away = { id: CANNAE, top: 40, mark: 1 };
    const step = planLayers(page('trajan'), NO_LAYERS, { over: { page: 'old', trail: [] }, away, tour: 't', top: 9 }, `${HREF}&r=trajan`, PAGE);
    expect(step).toEqual({ how: 'replace', state: { away, tour: 't', top: 9 }, url: new URL(HREF) });
  });

  it('puts an unknown ruler right over the entry, never by going Back', () => {
    const w = walk();
    w.to(list);
    w.to(page('no-such-ruler'));
    const step = planLayers(page('no-such-ruler'), list, w.entries[w.at].state ?? {}, w.entries[w.at].href, PAGE, true);
    expect(step?.how).toBe('replace');
  });

  it('writes nothing when nothing changes', () => {
    for (const l of [NO_LAYERS, list, page('trajan'), story('trajan'), story('trajan', { bare: true })]) {
      expect(planLayers(l, l, {}, HREF, PAGE), layerCode(l)).toBeNull();
    }
    // a chain starting where a story already plays is a change
    expect(planLayers(story('trajan'), story('trajan', { chain: true }), {}, HREF, PAGE)?.how).toBe('replace');
  });
});

const POWERS = (world as { polities: { id: string }[] }).polities.map((p) => p.id);

describe('what is open over the map, in an entry', () => {
  const open = (x: unknown) => entryOver({ over: { page: 'p', trail: [''], open: x } })?.open;

  it('is every sheet, the key, the lens, any land and anything shaped like a power', () => {
    for (const x of ['menu', 'list', 'stops', 'paths', 'mistakes', 'glance', 'about', 'search', 'help', 'key', 'lens']) expect(open([x]), x).toEqual([x]);
    for (const id of ALL_REGION_IDS) expect(open([`land:${id}`]), id).toEqual([`land:${id}`]);
    expect(open(['land:syria', 'lens', 'search'])).toEqual(['land:syria', 'lens', 'search']);
    for (const id of POWERS) expect(open([`power:${id}`]), id).toEqual([`power:${id}`]);
  });

  it('is nothing where any of it is not', () => {
    const wrong: unknown[] = [undefined, null, 'menu', {}, [], [''], ['no-such-sheet'], ['menu', 1], [['menu']], ['land:'], ['land:atlantis'], ['land:Syria'], ['power:'], ['power:Parthia'], ['power:<img>'], ['power:a b'], [`power:${'a'.repeat(97)}`], ['constructor'], ['menu', 'menu'], ['land:syria', 'land:asia'], ['land:syria', 'power:parthia'], Array(40).fill('menu')];
    for (const x of wrong) expect(open(x), JSON.stringify(x)?.slice(0, 60)).toBeUndefined();
  });

  it('opens nothing for a link, whatever its address says', () => {
    for (const q of ['?e=cannae-216bce&open=menu', '?open=search', '?e=cannae-216bce&land=syria']) expect(layersOf(q, null)).toEqual(NO_LAYERS);
  });

  it('keeps one land’s or power’s page, in the place of the one before it', () => {
    expect(withOpen([], 'menu', true)).toEqual(['menu']);
    expect(withOpen(['land:syria', 'lens'], 'land:asia', true)).toEqual(['land:asia', 'lens']);
    expect(withOpen(['land:syria', 'lens'], 'power:parthia', true)).toEqual(['power:parthia', 'lens']);
    // clearing either clears the page, whichever it is
    expect(withOpen(['lens', 'power:parthia'], 'land:', false)).toEqual(['lens']);
    // nothing to do is the same list, so nothing draws again for it
    const same = ['land:syria', 'menu'];
    for (const [what, on] of [['menu', true], ['land:syria', true], ['search', false]] as const) expect(withOpen(same, what, on)).toBe(same);
  });

  it('says how far up from the event’s own entry it is, however much of the trail is kept', () => {
    let state: EntryState = {};
    let from: Layers = NO_LAYERS;
    const all = ['land:syria', 'key', 'lens', 'menu', 'search', 'help'];
    all.forEach((_, i) => {
      const to: Layers = { ...NO_LAYERS, open: all.slice(0, i + 1) };
      const step = planLayers(from, to, { ...state, base: 1 }, 'https://learnrome.org/?e=cannae-216bce', 'p');
      expect(step?.how).toBe('push');
      state = step!.how === 'go' ? {} : step!.state!;
      from = to;
      expect(entryHeight(state)).toBe(i + 1);
    });
    expect(entryOver(state)?.trail).toHaveLength(4);
    expect(entryHeight(null)).toBe(0);
    // an entry of an older build says it by its trail, and a number of the wrong kind is none
    for (const up of [undefined, -1, 1.5, NaN, '3', 1e9]) expect(entryHeight({ over: { page: 'p', trail: ['', 'r'], up } })).toBe(2);
  });

  it('has room in a trail for the longest of it', () => {
    const longest = [...ALL_REGION_IDS.map((id) => `land:${id}`), ...POWERS.map((id) => `power:${id}`)].sort((a, b) => b.length - a.length)[0];
    const ruler = [...ROSTER].sort((a, b) => b.id.length - a.id.length)[0].id;
    const code = layerCode({ rulers: { ruler }, story: { id: ruler, chain: false, bare: false }, open: [longest, 'key', 'lens', 'mistakes', 'search', 'help'] });
    expect(code.length).toBeLessThanOrEqual(100);
    expect(entryOver({ over: { page: 'p', trail: [code] } })?.trail).toEqual([code]);
  });
});

describe('the history that what is open over the map writes', () => {
  const HREF = 'https://learnrome.org/?e=cannae-216bce';
  const ZAMA = 'zama-202bce';
  const ACTIUM = 'actium-31bce';
  const list: Layers = { rulers: { ruler: null }, story: null };
  const page = (ruler: string): Layers => ({ rulers: { ruler }, story: null });
  const story = (id: string): Layers => ({ rulers: null, story: { id, chain: false, bare: true } });

  // a browser's history and the app over it, as useAppState has them: what is open is followed
  // (planLayers), a move takes the place of what was open (entriesOver), and an entry landed on is
  // put right from the one it was left by (mendEntry). the entries of one event share a base, and
  // one over the event's own says how far down its reading the reader was while the two agree
  function app() {
    const entries: Entry[] = [{ state: {}, href: HREF }];
    let at = 0;
    let load = 'one';
    let bases = 0;
    let writes = 0;
    let event = CANNAE;
    let tour: string | undefined;
    let on: Layers = NO_LAYERS;
    const search = () => new URL(entries[at].href).search;
    const says = () => layersOf(search(), entries[at].state);
    const write = (how: 'push' | 'replace', state: EntryState | null, href: string) => {
      writes++;
      if (how === 'push') entries.splice(++at);
      // as the browser keeps it: a copy, with nothing undefined in it
      entries[at] = { state: JSON.parse(JSON.stringify(state ?? {})), href };
    };
    const address = (id: string) => {
      const url = addressFor(entries[at].href, NO_LAYERS);
      url.searchParams.set('e', id);
      return url.href;
    };
    const step = (delta: number) => {
      const left = entries[at];
      at += delta;
      expect(entries[at], 'past the end of the history').toBeDefined();
      if (left.state.base == null || left.state.base !== entries[at].state.base) return false;
      const mended = mendEntry(entries[at], left);
      if (mended) write('replace', mended.state, mended.url.href);
      return true;
    };
    const follow = () => {
      for (let k = 0; k < 12; k++) {
        const { state, href } = entries[at];
        const plan = planLayers(says(), on, state, href, load);
        if (!plan) return;
        if (plan.how === 'go') expect(step(plan.delta), 'a Back of its own that left the event').toBe(true);
        else if (plan.how === 'replace') write('replace', plan.state, plan.url.href);
        else {
          const base = state.base ?? ++bases;
          if (state.base == null) write('replace', { ...state, top: 0, base }, href);
          write('push', { ...plan.state, top: 0, base }, plan.url.href);
        }
      }
      throw new Error('the history never came to rest');
    };
    const w = {
      entries,
      get at() {
        return at;
      },
      get event() {
        return event;
      },
      get tour() {
        return tour;
      },
      get open() {
        return layerCode(on);
      },
      get writes() {
        return writes;
      },
      /** what each entry shows, the one the browser is on in brackets */
      get trail() {
        return entries.map((e, i) => {
          const code = layerCode(layersOf(new URL(e.href).search, e.state));
          const t = `${new URL(e.href).searchParams.get('e')!.split('-')[0]}${code && ` ${code}`}`;
          return i === at ? `[${t}]` : t;
        });
      },
      /** the screen changes, and the history after it */
      put(what: string, opened = true) {
        on = { ...on, open: withOpen(on.open ?? [], what, opened) };
        follow();
      },
      /** one sheet opened from another as that one goes: followed once it has gone */
      swap(was: string, what: string) {
        on = { ...on, open: withOpen(withOpen(on.open ?? [], what, true), was, false) };
        follow();
      },
      over(l: Layers) {
        on = { ...l, open: on.open };
        follow();
      },
      /** what is open and the rulers, changed at once */
      set(l: Layers) {
        on = l;
        follow();
      },
      move(id: string, { push = true, stays = [] as string[], path = tour } = {}) {
        event = id;
        tour = path;
        const made: EntryState = tour ? { tour } : {};
        const n = entriesOver(search(), entries[at].state);
        const { base, over, top } = entries[at].state;
        const url = address(id);
        if (!push) write('replace', n ? { ...made, base, over } : made, url);
        else if (n === 1 && top === 0) write('replace', { ...made, base: ++bases }, url);
        else {
          if (n) expect(step(-n), 'a Back of its own that left the event').toBe(true);
          write('push', made, url);
        }
        on = { ...NO_LAYERS, open: (on.open ?? []).filter((o) => stays.includes(o)) };
        follow();
      },
      leavePath() {
        tour = undefined;
        const state = { ...entries[at].state };
        delete state.tour;
        delete state.top;
        write('replace', state, entries[at].href);
      },
      /** the reader's own Back or Forward */
      go(delta: number): void {
        const height = entryHeight(entries[at].state);
        const same = step(delta);
        if (!same) {
          event = new URL(entries[at].href).searchParams.get('e')!;
          tour = entries[at].state.tour;
        }
        const was = layerCode(on);
        const back = same && entryHeight(entries[at].state) <= height;
        on = { ...says(), open: openOn(says(), on.open ?? [], !same ? 'elsewhere' : back ? 'back' : 'forward') };
        // one that finds nothing left to close goes on to what is under it
        if (back && layerCode(on) === was) return w.go(-1);
        follow();
      },
      reload() {
        load = `${load}+`;
        on = { ...says(), open: [] };
        follow();
      },
    };
    return w;
  }

  it('makes an entry for each thing opened, and Back closes them one at a time, the last first', () => {
    const w = app();
    w.move(ZAMA);
    w.put('land:syria');
    w.put('lens');
    w.put('search');
    expect(w.trail).toEqual(['cannae', 'zama', 'zama land:syria|', 'zama land:syria|lens|', '[zama land:syria|lens|search|]']);
    const seen: string[] = [];
    for (let k = 0; k < 4; k++) {
      w.go(-1);
      seen.push(`${w.event} ${w.open}`);
    }
    expect(seen).toEqual([`${ZAMA} land:syria|lens|`, `${ZAMA} land:syria|`, `${ZAMA} `, `${CANNAE} `]);
  });

  it('leaves nothing behind when a thing is closed by its own button, ten times over', () => {
    const w = app();
    w.move(ZAMA);
    for (const what of ['menu', 'search', 'land:syria', 'lens', 'paths']) {
      for (let k = 0; k < 10; k++) {
        w.put(what);
        expect(w.at).toBe(2);
        w.put(what, false);
        expect(w.at, what).toBe(1);
      }
    }
    w.go(-1);
    expect(w.event).toBe(CANNAE);
    // safari allows a hundred writes in ten seconds: one to open a thing, none to close it
    expect(w.writes).toBeLessThanOrEqual(2 + 50);
  });

  it('closes everything at once by going Back as far as it must', () => {
    const w = app();
    w.move(ZAMA);
    w.put('land:syria');
    w.put('lens');
    w.put('search');
    w.set({ ...NO_LAYERS, open: [] });
    expect(w.trail.slice(0, 2)).toEqual(['cannae', '[zama]']);
  });

  it('gives a sheet opened from another the entry of the one it came from', () => {
    const w = app();
    w.put('menu');
    w.swap('menu', 'glance');
    w.swap('glance', 'about');
    expect(w.trail).toEqual(['cannae', '[cannae about|]']);
    w.go(-1);
    expect([w.event, w.open]).toEqual([CANNAE, '']);
    // and the rulers, which have an address
    w.put('menu');
    w.set({ ...list, open: [] });
    expect(w.trail).toEqual(['cannae', '[cannae r]']);
    w.over(page('trajan'));
    w.go(-1);
    w.go(-1);
    expect(w.trail[0]).toBe('[cannae]');
  });

  it('writes a move over the entries of what was open, so Back from it is the entry before, plain', () => {
    const w = app();
    w.put('search');
    w.move(ZAMA);
    expect(w.trail).toEqual(['cannae', '[zama]']);
    w.put('land:syria');
    w.put('lens');
    w.put('search');
    w.move(ACTIUM);
    expect(w.trail).toEqual(['cannae', 'zama', '[actium]']);
    w.go(-1);
    expect([w.event, w.open]).toEqual([ZAMA, '']);
  });

  it('keeps what stays open over the entry a move opened, one entry each', () => {
    const w = app();
    w.put('land:syria');
    w.move(ZAMA, { stays: ['land:syria'] });
    w.move(ACTIUM, { stays: ['land:syria'] });
    expect(w.trail).toEqual(['cannae', 'zama', 'actium', '[actium land:syria|]']);
    w.put('lens');
    w.move(CANNAE, { stays: ['land:syria', 'lens'] });
    expect(w.trail).toEqual(['cannae', 'zama', 'actium', 'cannae', 'cannae land:syria|', '[cannae land:syria|lens|]']);
  });

  it('leaves the entry where a drag or a play-through came to rest under the lens, however it closes', () => {
    for (const close of ['back', 'button', 'move'] as const) {
      const w = app();
      w.put('lens');
      w.move(ZAMA, { stays: ['lens'] });
      // the rest of the drag writes over the last entry only
      w.move(ACTIUM, { push: false, stays: ['lens'] });
      expect(w.trail, close).toEqual(['cannae', 'zama', '[actium lens|]']);
      if (close === 'back') w.go(-1);
      else if (close === 'button') w.put('lens', false);
      else {
        w.move(CANNAE);
        expect(w.trail).toEqual(['cannae', 'actium', '[cannae]']);
        w.go(-1);
      }
      expect([w.event, w.open], close).toEqual([ACTIUM, '']);
      w.go(-1);
      expect(w.event, close).toBe(CANNAE);
    }
  });

  it('never opens again, on the way Back, a thing closed from under another', () => {
    const w = app();
    w.put('lens');
    w.put('land:syria');
    w.put('lens', false);
    expect(w.trail[w.at]).toBe('[cannae land:syria|]');
    w.go(-1);
    expect([w.event, w.open, w.at]).toEqual([CANNAE, '', 0]);
    // the lens goes as a story takes the globe
    w.put('lens');
    w.over(story('trajan'));
    w.put('lens', false);
    expect(w.trail[w.at]).toBe('[cannae b:trajan]');
    w.go(-1);
    expect([w.open, w.at]).toEqual(['', 0]);
    // and closed by its button, everything under it goes with it
    w.put('lens');
    w.over(story('trajan'));
    w.put('lens', false);
    w.over(NO_LAYERS);
    expect([w.open, w.at]).toEqual(['', 0]);
    // another land chosen in the search over a land's page
    w.put('land:syria');
    w.put('search');
    w.set({ ...NO_LAYERS, open: ['land:asia'] });
    expect(w.trail[w.at]).toBe('[cannae land:asia|]');
    w.go(-1);
    expect([w.open, w.at]).toEqual(['', 0]);
  });

  it('opens again what Back closed when the reader goes Forward', () => {
    const w = app();
    w.put('land:syria');
    w.put('search');
    w.go(-1);
    w.go(-1);
    w.go(1);
    expect(w.open).toBe('land:syria|');
    w.go(1);
    expect(w.open).toBe('land:syria|search|');
  });

  it('keeps a path running through whatever is opened and closed, and lets it go where it was left', () => {
    const w = app();
    w.put('paths');
    w.move(ZAMA, { path: 'x' });
    w.put('stops');
    w.go(-1);
    expect(w.tour).toBe('x');
    w.put('menu');
    w.put('menu', false);
    expect(w.entries[w.at].state.tour).toBe('x');
    // left from the list of its stops: the event's own entry no longer says it, so Back to it won't pick it up
    w.put('stops');
    w.leavePath();
    w.put('stops', false);
    expect(w.entries[w.at].state.tour).toBeUndefined();
    expect(w.trail[w.at]).toBe('[zama]');
  });

  it('has nothing open after a reload, and nothing left for Back to do twice', () => {
    const w = app();
    w.move(ZAMA);
    w.put('land:syria');
    w.put('search');
    w.reload();
    expect([w.trail[1], w.at]).toEqual(['[zama]', 1]);
    w.go(-1);
    expect(w.event).toBe(CANNAE);
    // the rulers are in the address, and a reload keeps them
    w.put('land:syria');
    w.over(list);
    w.reload();
    expect(w.trail[w.at]).toBe('[cannae r]');
    w.go(-1);
    expect([w.event, w.open, w.at]).toEqual([CANNAE, '', 0]);
  });

  it('puts the rulers over what is open, and Back returns to them from an entry they opened', () => {
    const w = app();
    w.put('land:syria');
    w.over(list);
    w.over(page('trajan'));
    expect(entriesOver(new URL(w.entries[w.at].href).search, w.entries[w.at].state)).toBe(0);
    w.move(ACTIUM);
    expect(w.trail).toEqual(['cannae', 'cannae land:syria|', 'cannae land:syria|r', 'cannae land:syria|r:trajan', '[actium]']);
    w.go(-1);
    expect([w.event, w.open]).toEqual([CANNAE, 'land:syria|r:trajan']);
    // search over a ruler's page: another ruler takes its place, and an entry leaves the page under it
    w.put('search');
    expect(entriesOver(new URL(w.entries[w.at].href).search, w.entries[w.at].state)).toBe(1);
    w.set({ ...page('hadrian'), open: ['land:syria'] });
    expect(w.trail[w.at]).toBe('[cannae land:syria|r:hadrian]');
    w.go(-1);
    expect(w.open).toBe('land:syria|r');
  });

  it('steps out of a story, the page and the list one at a time, whatever has gone from under them', () => {
    const steps = (w: ReturnType<typeof app>) => {
      const seen: string[] = [];
      for (let k = 0; k < 3; k++) {
        w.go(-1);
        seen.push(w.open);
      }
      return seen;
    };
    const rulers = (w: ReturnType<typeof app>) => {
      w.over(list);
      w.over(page('trajan'));
    };
    // the lens, as a ruler's story takes the globe
    const a = app();
    a.put('lens');
    rulers(a);
    a.over({ rulers: { ruler: 'trajan' }, story: { id: 'trajan', chain: false, bare: false } });
    a.put('lens', false);
    expect(steps(a)).toEqual(['r:trajan', 'r', '']);
    expect(a.at).toBe(0);
    // a land's page, over a reload
    const b = app();
    b.put('land:syria');
    rulers(b);
    b.reload();
    expect(b.open).toBe('r:trajan');
    b.go(-1);
    expect(b.open).toBe('r');
    b.go(-1);
    expect([b.open, b.at]).toEqual(['', 0]);
    // the lens, closed on an entry the page led to
    const c = app();
    c.put('lens');
    rulers(c);
    c.move(ACTIUM, { stays: ['lens'] });
    c.go(-1);
    expect([c.event, c.open]).toEqual([ACTIUM, '']);
    expect(steps(c)).toEqual(['r:trajan', 'r', '']);
    expect([c.event, c.at]).toEqual([CANNAE, 0]);
  });

  it('holds through anything a reader does: twelve presses at random, three thousand times', () => {
    const EVENT_IDS = [CANNAE, ZAMA, ACTIUM];
    const COVERS = ['menu', 'search', 'paths'];
    // what a Back closes, one at a time: the story, the page and the list are three
    const parts = (code: string) => {
      const rulers = code.slice(code.lastIndexOf('|') + 1);
      const depth = rulers === '' ? 0 : rulers === 'r' ? 1 : rulers.startsWith('r:') ? 2 : 3;
      return code.split('|').length - 1 + depth;
    };
    for (let run = 0; run < 3000; run++) {
      // the same presses every time the test is run (mulberry32)
      let seed = run * 7919 + 1;
      const pick = (n: number) => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) % n;
      };
      const w = app();
      const done: string[] = [];
      const say = () => `run ${run}: ${done.join(', ')}\n${w.trail.join(' ')}`;
      for (let k = 0; k < 12; k++) {
        const code = w.open;
        const open = code.split('|').slice(0, -1);
        const rulers = code.slice(code.lastIndexOf('|') + 1);
        const covered = open.some((o) => COVERS.includes(o));
        const press = pick(12);
        try {
          if (press === 0 && !rulers && !covered) done.push('lens'), w.put('lens', !open.includes('lens'));
          else if (press === 1 && !rulers && !covered) done.push('a land'), w.put(['land:syria', 'land:asia'][pick(2)]);
          else if (press === 2 && !rulers) done.push('the land closed'), w.put('land:', false);
          else if (press === 3 && !rulers && !covered) done.push('rulers'), w.over(list);
          else if (press === 4 && rulers === 'r') done.push('a ruler'), w.over(page('trajan'));
          else if (press === 5 && rulers.startsWith('r:')) done.push('their story'), w.over({ rulers: { ruler: 'trajan' }, story: { id: 'trajan', chain: false, bare: false } });
          else if (press === 6 && rulers.startsWith('s:')) done.push('the story takes the globe'), w.put('lens', false);
          else if (press === 7 && rulers) done.push('the rulers closed'), w.over(NO_LAYERS);
          else if (press === 8 && !rulers) {
            const on = open.find((o) => COVERS.includes(o));
            const what = on ?? COVERS[pick(3)];
            done.push(on ? `${what} closed` : what);
            w.put(what, !on);
          } else if (press === 9) done.push('reload'), w.reload();
          else if (press === 10) {
            const id = EVENT_IDS[pick(3)];
            const drag = pick(3) === 0 && !rulers && !covered;
            if (id === w.event) continue;
            done.push(`${drag ? 'drag' : 'move'} to ${id}`);
            w.move(id, { push: !drag, stays: ['lens', ...(pick(2) ? ['land:syria', 'land:asia'] : [])] });
          } else if (press === 11 && w.at > 0) {
            done.push('Back');
            const { event, at } = w;
            w.go(-1);
            expect(w.at, say()).toBeLessThan(at);
            // from another entry it shows what was open there; on this one it closes one thing
            if (parts(code)) expect([w.event, parts(code) - parts(w.open)], say()).toEqual([event, 1]);
          }
          expect(layerCode(layersOf(new URL(w.entries[w.at].href).search, w.entries[w.at].state)), say()).toBe(w.open);
          expect(new URL(w.entries[w.at].href).searchParams.get('e'), say()).toBe(w.event);
        } catch (e) {
          throw e instanceof Error && !e.message.includes('run ') ? new Error(`${e.message}\n${say()}`) : e;
        }
      }
    }
  });

  it('writes over an entry whose own is not known to be under it', () => {
    const state: EntryState = { over: { page: 'an-earlier-load', trail: ['', 'land:syria|'], open: ['land:syria', 'search'] } };
    expect(planLayers({ ...NO_LAYERS, open: ['land:syria', 'search'] }, { ...NO_LAYERS, open: ['land:syria'] }, state, HREF, 'this-load')?.how).toBe('replace');
    // a base says it is, whichever load of the page made them
    expect(planLayers({ ...NO_LAYERS, open: ['land:syria', 'search'] }, { ...NO_LAYERS, open: ['land:syria'] }, { ...state, base: 1 }, HREF, 'this-load')).toEqual({ how: 'go', delta: -1 });
  });
});
