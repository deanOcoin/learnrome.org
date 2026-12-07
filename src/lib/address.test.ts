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
  entryAway,
  entryOf,
  entryOver,
  entryTop,
  entryTour,
  layerCode,
  layersOf,
  planLayers,
  resolveEventId,
  resolveRulerId,
  rulersAddressed,
  trailingYear,
  writeEntry,
  type EntryState,
  type Layers,
} from './address';
import { ROSTER } from '../rulers/roster';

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
