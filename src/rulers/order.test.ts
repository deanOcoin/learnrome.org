// the list's sorts are where the figures turn into a ranking, so the rules are pinned here:
// unknowns last and never nought, ties in time order, nothing depending on the input's order

import { describe, expect, it } from 'vitest';
import {
  ENDINGS,
  ERA_TITLES,
  SORTS,
  byEnding,
  endingCounts,
  featured,
  groups,
  measure,
  neighbours,
  reignYears,
  rulerById,
  sortRulers,
  spanYears,
  storyOrder,
} from './order';
import { ROSTER } from './roster';
import type { Ending, Ruler } from './types';

const ids = (list: readonly Ruler[]) => list.map((r) => r.id);

// a ruler that exists only in this file, for ties and unknowns the roster may not hold
function fake(id: string, from: number, to: number, extra: Partial<Ruler> = {}): Ruler {
  return {
    id,
    name: id,
    role: 'emperor',
    realm: 'Rome',
    era: 'principate',
    from,
    to,
    came: 'Made up.',
    ended: { how: 'natural', line: 'Made up.' },
    tier: 'grey',
    line: 'Made up',
    events: [],
    coin: { beard: 'none', hair: 'short', crown: 'none' },
    ...extra,
  };
}

const land = (gained: number | null) => ({ gained, note: 'n', basis: 'b' });
const deaths = (figure: number | null) => ({ figure, counts: 'c', source: 's', modern: 'm', when: 'reign' as const });

// a fixed shuffle, so a failure can be reproduced
function shuffled<T>(list: readonly T[]): T[] {
  const out = [...list];
  let seed = 7;
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

describe('years on the throne', () => {
  it('counts across the missing year 0', () => {
    expect(reignYears(rulerById('augustus')!)).toBe(40);
    expect(reignYears(fake('a', -27, 14))).toBe(40);
    expect(reignYears(fake('b', -2, 1))).toBe(2);
  });

  it('reads short reigns from the span', () => {
    expect(spanYears(rulerById('pertinax')!)).toBeCloseTo(86 / 365, 1);
    expect(reignYears(rulerById('galba')!)).toBeCloseTo(7 / 12, 2);
    expect(reignYears(rulerById('otho')!)).toBeCloseTo(0.25, 2);
    expect(reignYears(rulerById('gordian-i')!)).toBeCloseTo(3 / 52.18, 2);
    expect(reignYears(rulerById('tacitus')!)).toBeCloseTo(0.5, 2);
    expect(reignYears(rulerById('pertinax')!)).toBeGreaterThan(reignYears(rulerById('didius-julianus')!));
  });

  it('adds up a reign in two pieces, in either era', () => {
    expect(reignYears(rulerById('pyrrhus')!)).toBe(29);
    expect(reignYears(rulerById('zeno')!)).toBe(16);
    expect(spanYears(fake('c', -27, 14, { span: '16 January 27 BCE to 19 August 14 CE' }))).toBeCloseTo(40.6, 1);
  });

  it('falls back on the years when the span gives no dates', () => {
    const r = fake('d', 100, 110, { span: 'for most of his adult life' });
    expect(spanYears(r)).toBeNull();
    expect(reignYears(r)).toBe(10);
    expect(reignYears(fake('e', 100, 100))).toBe(0);
  });

  it('can read every span in the roster, and none says more than its years', () => {
    for (const r of ROSTER.filter((x) => x.span)) {
      const s = spanYears(r);
      expect(s, `${r.id}: ${r.span}`).not.toBeNull();
      expect(s!, r.id).toBeGreaterThan(0);
      expect(s!, r.id).toBeLessThanOrEqual(r.to - r.from + 1);
    }
  });
});

describe('sorting', () => {
  it('offers the four sorts, and none of them is called a kill count', () => {
    expect(SORTS.map((s) => s.key)).toEqual(['time', 'land', 'deaths', 'years']);
    expect(SORTS.map((s) => s.label)).toEqual(['In order', 'Land won', 'War deaths', 'Years ruled']);
  });

  it('puts the roster in its own order by time, and turns it round on request', () => {
    expect(ids(sortRulers(ROSTER, 'time'))).toEqual(ids(ROSTER));
    expect(ids(sortRulers(ROSTER, 'time', 'desc'))).toEqual(ids(ROSTER).reverse());
  });

  for (const key of ['land', 'deaths', 'years'] as const) {
    it(`ranks ${key} biggest first, unknowns last and ties in time order`, () => {
      const sorted = sortRulers(ROSTER, key);
      expect(sorted).toHaveLength(ROSTER.length);
      const firstUnknown = sorted.findIndex((r) => measure(r, key) === null);
      const known = firstUnknown < 0 ? sorted : sorted.slice(0, firstUnknown);
      for (const r of sorted.slice(known.length)) expect(measure(r, key), r.id).toBeNull();
      for (let i = 1; i < known.length; i++) {
        const a = measure(known[i - 1], key)!;
        const b = measure(known[i], key)!;
        expect(a, `${known[i - 1].id} before ${known[i].id}`).toBeGreaterThanOrEqual(b);
        if (a === b) expect(ROSTER.indexOf(known[i - 1])).toBeLessThan(ROSTER.indexOf(known[i]));
      }
    });

    it(`gives the same ${key} order whatever order the list came in`, () => {
      expect(ids(sortRulers(shuffled(ROSTER), key))).toEqual(ids(sortRulers(ROSTER, key)));
      expect(ids(sortRulers(shuffled(ROSTER), key, 'asc'))).toEqual(ids(sortRulers(ROSTER, key, 'asc')));
    });
  }

  it('keeps unknowns last when the list runs smallest first', () => {
    const sorted = sortRulers(ROSTER, 'deaths', 'asc');
    const firstUnknown = sorted.findIndex((r) => measure(r, 'deaths') === null);
    expect(firstUnknown).toBeGreaterThan(0);
    expect(measure(sorted[0], 'deaths')).toBe(0);
    for (const r of sorted.slice(firstUnknown)) expect(measure(r, 'deaths')).toBeNull();
  });

  it('never counts an unknown as nought', () => {
    const list = [fake('unknown', 10, 20, { deaths: deaths(null) }), fake('none', 30, 40, { deaths: deaths(0) }), fake('blank', 5, 6)];
    expect(ids(sortRulers(list, 'deaths'))).toEqual(['none', 'blank', 'unknown']);
    expect(ids(sortRulers(list, 'deaths', 'asc'))).toEqual(['none', 'blank', 'unknown']);
    const lands = [fake('legend', 1, 2, { land: land(null) }), fake('still', 3, 4, { land: land(0) }), fake('won', 5, 6, { land: land(9) })];
    expect(ids(sortRulers(lands, 'land'))).toEqual(['won', 'still', 'legend']);
  });

  it('breaks ties by time, earliest first, in both directions', () => {
    const list = [fake('later', 50, 60, { land: land(5) }), fake('earlier', 10, 20, { land: land(5) }), fake('big', 70, 80, { land: land(9) })];
    expect(ids(sortRulers(list, 'land'))).toEqual(['big', 'earlier', 'later']);
    expect(ids(sortRulers(list, 'land', 'asc'))).toEqual(['earlier', 'later', 'big']);
  });

  it("ranks the kings' traditional reigns with the unknowns, and the longest real reign first", () => {
    const sorted = sortRulers(ROSTER, 'years');
    expect(sorted[0].id).toBe('theodosius-ii');
    const kings = sorted.filter((r) => r.legend);
    expect(kings).toHaveLength(7);
    for (const k of kings) expect(sorted.indexOf(k)).toBeGreaterThanOrEqual(ROSTER.length - 7);
    expect(reignYears(rulerById('numa')!)).toBe(42);
  });

  it('ranks Vespasian before Titus on the one siege they share', () => {
    const order = ids(sortRulers(ROSTER, 'deaths'));
    expect(order.indexOf('vespasian')).toBeLessThan(order.indexOf('titus'));
  });

  it('leaves the list it was given alone', () => {
    const list = [...ROSTER];
    sortRulers(list, 'land');
    expect(ids(list)).toEqual(ids(ROSTER));
  });
});

describe('how it ended', () => {
  it('lists every ending once, in sentence case', () => {
    const all: Ending[] = ['murdered', 'battle', 'natural', 'suicide', 'executed', 'deposed', 'abdicated', 'legend', 'unknown'];
    expect(ENDINGS.map((e) => e.how).sort()).toEqual([...all].sort());
    for (const e of ENDINGS) expect(e.label).toMatch(/^[A-Z][a-z ]+$/);
  });

  it('filters by ending and counts each one', () => {
    expect(ids(byEnding(ROSTER, null))).toEqual(ids(ROSTER));
    const murdered = byEnding(ROSTER, 'murdered');
    expect(murdered.length).toBeGreaterThan(10);
    for (const r of murdered) expect(r.ended.how).toBe('murdered');
    const counts = endingCounts(ROSTER);
    expect(counts.murdered).toBe(murdered.length);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(ROSTER.length);
    expect(counts.abdicated).toBe(2);
  });

  it('keeps the order it was given', () => {
    const byLand = sortRulers(ROSTER, 'land');
    expect(ids(byEnding(byLand, 'natural'))).toEqual(ids(byLand.filter((r) => r.ended.how === 'natural')));
  });
});

describe('groups', () => {
  it('splits the roster into eight eras in time order, with plain titles', () => {
    const g = groups();
    expect(g.map((x) => x.title)).toEqual([
      "Rome's kings",
      'Greeks',
      'The Republic',
      'The early empire',
      'The crisis',
      'The late empire',
      'The last emperors in the West',
      'At Constantinople',
    ]);
    expect(Object.keys(ERA_TITLES)).toHaveLength(8);
    expect(g.flatMap((x) => ids(x.rulers)).sort()).toEqual(ids(ROSTER).sort());
    for (const x of g) for (const r of x.rulers) expect(r.era).toBe(x.era);
  });

  it("gives each group its era's first and last year", () => {
    const g = new Map(groups().map((x) => [x.era, x]));
    expect([g.get('kings')?.first, g.get('kings')?.last]).toEqual([-753, -509]);
    expect([g.get('greeks')?.first, g.get('greeks')?.last]).toEqual([-359, -30]);
    expect([g.get('west')?.first, g.get('west')?.last]).toEqual([395, 476]);
    expect([g.get('east')?.first, g.get('east')?.last]).toEqual([395, 1453]);
    for (const x of g.values()) {
      expect(x.first).toBe(Math.min(...x.rulers.map((r) => r.from)));
      expect(x.last).toBe(Math.max(...x.rulers.map((r) => r.to)));
    }
  });

  it("keeps a filtered list's order and its eras' years, and drops empty eras", () => {
    const list = sortRulers(byEnding(ROSTER, 'abdicated'), 'land');
    const g = groups(list);
    expect(g.map((x) => x.era)).toEqual(['republic', 'late']);
    expect(g[0].first).toBe(-82);
    expect(g[1].first).toBe(284);
    expect(g[1].last).toBe(395);
  });
});

describe('finding a ruler', () => {
  it('finds by id', () => {
    expect(rulerById('trajan')?.name).toBe('Trajan');
    expect(rulerById('nobody')).toBeUndefined();
  });

  it('lists the 34 featured rulers in time order', () => {
    const f = featured();
    expect(f).toHaveLength(34);
    expect(ids(f)).toEqual(ids(ROSTER.filter((r) => r.tier === 'featured')));
  });

  it('tells the stories in the order the reigns ended, a tie in the roster\'s order', () => {
    const line = storyOrder();
    expect(ids(line)).toEqual([
      'romulus', 'numa', 'tarquin-the-proud', 'philip-ii', 'alexander', 'pyrrhus', 'sulla', 'julius-caesar', 'cleopatra', 'augustus',
      'tiberius', 'caligula', 'claudius', 'nero', 'vespasian', 'titus', 'domitian', 'trajan', 'hadrian', 'marcus-aurelius', 'commodus',
      'septimius-severus', 'caracalla', 'elagabalus', 'valerian', 'aurelian', 'diocletian', 'constantine-i', 'julian', 'theodosius-i',
      'honorius', 'romulus-augustulus', 'justinian-i', 'constantine-xi',
    ]);
    // every featured ruler once, and never a later ending before an earlier one
    expect([...ids(line)].sort()).toEqual([...ids(featured())].sort());
    for (let i = 1; i < line.length; i++) expect(line[i].to, line[i].id).toBeGreaterThanOrEqual(line[i - 1].to);
    // a tie keeps the roster's order, whatever order the list came in
    const tie = (id: string, to: number) => ({ ...rulerById('trajan')!, id, to });
    expect(ids(storyOrder([tie('b', 5), tie('a', 5), tie('c', 1)]))).toEqual(['c', 'b', 'a']);
    // and it is not the roster's order: Cleopatra's reign began before Caesar's and ended after it
    expect(ids(line)).not.toEqual(ids(featured()));
  });

  it('knows the neighbours in time and the nearest featured ones', () => {
    expect(neighbours('nobody')).toBeUndefined();
    const first = neighbours('romulus');
    expect(first?.prev).toBeUndefined();
    expect(first?.next?.id).toBe('numa');
    expect(first?.prevFeatured).toBeUndefined();
    expect(first?.nextFeatured?.id).toBe('numa');
    const grey = neighbours('tullus-hostilius');
    expect([grey?.prev?.id, grey?.next?.id]).toEqual(['numa', 'ancus-marcius']);
    expect([grey?.prevFeatured?.id, grey?.nextFeatured?.id]).toEqual(['numa', 'tarquin-the-proud']);
    const last = neighbours('constantine-xi');
    expect(last?.next).toBeUndefined();
    expect(last?.nextFeatured).toBeUndefined();
    expect(last?.prev?.id).toBe('justinian-i');
    expect(last?.prevFeatured?.id).toBe('justinian-i');
    const mid = neighbours('pertinax');
    expect([mid?.prevFeatured?.id, mid?.nextFeatured?.id]).toEqual(['commodus', 'septimius-severus']);
  });
});
