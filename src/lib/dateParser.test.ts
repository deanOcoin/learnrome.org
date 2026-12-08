import { describe, expect, it } from 'vitest';
import { isYearZero, parseDateInput, snapToEvent, wordsAndYear, yearDistance } from './dateParser';
import type { RomeEvent } from '../types';

describe('parseDateInput', () => {
  it('parses explicit BCE forms', () => {
    for (const s of ['44 BCE', '44 BC', '44 bce', '44bc', '44 b.c.', '44 B.C.E.']) {
      expect(parseDateInput(s)).toEqual({ kind: 'year', year: -44, approx: false });
    }
  });

  it('parses explicit CE forms', () => {
    for (const s of ['212 CE', '212 AD', '212 ce', '212ad', '212 a.d.', '212 C.E.']) {
      expect(parseDateInput(s)).toEqual({ kind: 'year', year: 212, approx: false });
    }
  });

  it('reads the era first, the way AD is usually written', () => {
    for (const s of ['ad 79', 'AD 79', 'a.d. 79', 'A.D.79', 'ad79', 'ce 79', '79ad', '79 ad']) {
      expect(parseDateInput(s), s).toEqual({ kind: 'year', year: 79, approx: false });
    }
    for (const s of ['bc 44', 'BC 44', 'b.c. 44', 'bce 44', '44bc']) {
      expect(parseDateInput(s), s).toEqual({ kind: 'year', year: -44, approx: false });
    }
    // a word that only starts like an era is still a word
    for (const s of ['ad', 'adrianople', 'bc', 'ad 79 pompeii', 'ad 0']) expect(parseDateInput(s).kind, s).toBe('text');
    // and a bare number still asks which side of the year 1
    expect(parseDateInput('79').kind).toBe('ambiguous');
  });

  it('parses negative numbers as BCE', () => {
    expect(parseDateInput('-44')).toEqual({ kind: 'year', year: -44, approx: false });
  });

  it('flags bare numbers ≤ 476 as ambiguous instead of guessing', () => {
    expect(parseDateInput('212')).toEqual({ kind: 'ambiguous', bce: -212, ce: 212 });
    expect(parseDateInput('476')).toEqual({ kind: 'ambiguous', bce: -476, ce: 476 });
    expect(parseDateInput('1')).toEqual({ kind: 'ambiguous', bce: -1, ce: 1 });
  });

  it('reads bare numbers from 477 to 1000 as BCE, and says no era was typed', () => {
    expect(parseDateInput('753')).toEqual({ kind: 'year', year: -753, approx: false, bare: true });
    expect(parseDateInput('509')).toEqual({ kind: 'year', year: -509, approx: false, bare: true });
    expect(parseDateInput('1000')).toEqual({ kind: 'year', year: -1000, approx: false, bare: true });
    // an era typed is not bare
    expect(parseDateInput('753 bc')).toEqual({ kind: 'year', year: -753, approx: false });
  });

  it('reads a bare number above 1000 as CE: nothing here is older than 1000 BCE', () => {
    for (const [s, y] of [['1001', 1001], ['1453', 1453], ['1454', 1454], ['2000', 2000]] as const) {
      expect(parseDateInput(s), s).toEqual({ kind: 'year', year: y, approx: false });
    }
    expect(parseDateInput('1453 bc')).toEqual({ kind: 'year', year: -1453, approx: false });
  });

  it('reads "year 79" as 79', () => {
    for (const s of ['year 79', 'the year 79', 'in the year 79', 'in 79']) expect(parseDateInput(s), s).toEqual({ kind: 'ambiguous', bce: -79, ce: 79 });
    expect(parseDateInput('in 79 ad')).toEqual({ kind: 'year', year: 79, approx: false });
    expect(parseDateInput('year 1453')).toEqual({ kind: 'year', year: 1453, approx: false });
    for (const s of ['year', 'in', 'the year', 'year of the four emperors', 'in rome']) expect(parseDateInput(s).kind, s).toBe('text');
  });

  it('knows there is no year 0', () => {
    for (const s of ['0', '00', 'ad 0', '0 bc', 'year 0', '0 CE']) expect(isYearZero(s), s).toBe(true);
    for (const s of ['', '1', '10', '0 rome', 'zero', 'ad']) expect(isYearZero(s), s).toBe(false);
    expect(parseDateInput('0').kind).toBe('text');
  });

  it('finds a year at one end of some words', () => {
    expect(wordsAndYear('fall of rome 410')).toEqual({ words: 'fall of rome', years: [410, -410] });
    expect(wordsAndYear('caesar 44 bc')).toEqual({ words: 'caesar', years: [-44] });
    expect(wordsAndYear('pompeii ad 79')).toEqual({ words: 'pompeii', years: [79] });
    expect(wordsAndYear('79 ad pompeii')).toEqual({ words: 'pompeii', years: [79] });
    expect(wordsAndYear('constantinople 1453')).toEqual({ words: 'constantinople', years: [1453] });
    for (const s of ['410', '44 bc', 'fall of rome', 'legio xiii', 'rome 0', '']) expect(wordsAndYear(s), s).toBeNull();
  });

  it('handles circa prefixes', () => {
    expect(parseDateInput('c. 390 BCE')).toEqual({ kind: 'year', year: -390, approx: true });
    expect(parseDateInput('circa 390 bc')).toEqual({ kind: 'year', year: -390, approx: true });
    expect(parseDateInput('ca. 390')).toEqual({ kind: 'ambiguous', bce: -390, ce: 390 });
  });

  it('tolerates whitespace noise and attached era markers', () => {
    expect(parseDateInput('  390BC ')).toEqual({ kind: 'year', year: -390, approx: false });
    expect(parseDateInput(' 212   ce ')).toEqual({ kind: 'year', year: 212, approx: false });
  });

  it('falls through to text queries for non-year input', () => {
    expect(parseDateInput('rubicon')).toEqual({ kind: 'text', query: 'rubicon' });
    expect(parseDateInput('battle of cannae')).toEqual({ kind: 'text', query: 'battle of cannae' });
  });

  it('rejects year zero (no such year)', () => {
    expect(parseDateInput('0')).toEqual({ kind: 'text', query: '0' });
  });

  it('returns empty for blank input', () => {
    expect(parseDateInput('   ')).toEqual({ kind: 'empty' });
  });
});

function ev(id: string, year: number, extra: Partial<RomeEvent> = {}): RomeEvent {
  return {
    id,
    year,
    era: 'late-republic',
    title: id,
    headline: '',
    body: '',
    whyItMatters: '',
    control: {},
    sources: [],
    weight: 2,
    reliability: 'well-attested',
    tags: ['military'],
    ...extra,
  };
}

describe('snapToEvent', () => {
  const events = [
    ev('punic2', -218, { yearEnd: -201, weight: 3 }),
    ev('trasimene', -217),
    ev('cannae', -216, { weight: 3 }),
    ev('zama', -202),
    ev('cynoscephalae', -197),
  ];

  it('prefers a bracketing span over a nearer point event', () => {
    // 210 BCE: trasimene/cannae are 6-7 years away, zama is 8, but the war
    // span brackets it and must win
    const r = snapToEvent(events, -210);
    expect(events[r.index].id).toBe('punic2');
    expect(r.bracketed).toBe(true);
    expect(r.delta).toBe(0);
  });

  it('snaps to nearest by absolute distance outside spans', () => {
    const r = snapToEvent(events, -195);
    expect(events[r.index].id).toBe('cynoscephalae');
    expect(r.delta).toBe(-2); // event is 2 years earlier than asked
  });

  it('reports a positive delta when the event is later than asked', () => {
    const r = snapToEvent([ev('a', -300), ev('b', -100)], -320);
    expect(events && r.delta).toBe(20);
  });

  it('prefers the most specific span when several bracket', () => {
    const nested = [
      ev('long', -300, { yearEnd: -100 }),
      ev('short', -220, { yearEnd: -200 }),
    ];
    const r = snapToEvent(nested, -210);
    expect(nested[r.index].id).toBe('short');
  });

  it('offers next-nearest alternatives, excluding the chosen event', () => {
    const r = snapToEvent(events, -216);
    expect(events[r.index].id).toBe('cannae');
    expect(r.alternatives).toHaveLength(3);
    expect(r.alternatives).not.toContain(r.index);
  });

  it('breaks distance ties toward higher weight', () => {
    const tie = [ev('minor', -100, { weight: 1 }), ev('major', -104, { weight: 3 })];
    const r = snapToEvent(tie, -102);
    expect(tie[r.index].id).toBe('major');
  });
});

describe('yearDistance', () => {
  it('is zero inside a span and endpoint-distance outside', () => {
    const span = ev('s', -218, { yearEnd: -201 });
    expect(yearDistance(span, -210)).toBe(0);
    expect(yearDistance(span, -220)).toBe(2);
    expect(yearDistance(span, -195)).toBe(6);
  });
});
