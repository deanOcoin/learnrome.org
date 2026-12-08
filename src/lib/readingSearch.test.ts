import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from '../data/events/full';
import { TERMS } from '../data/terms';
import { buildReadingIndex, queryWords, readingAsks, readingLabel, readingLine, searchReading, type ReadingHit } from './readingSearch';

const prose = Object.fromEntries(FULL_EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }]));
const index = buildReadingIndex(FULL_EVENTS, prose);
const find = (q: string, limit?: number) => searchReading(index, q, TERMS, limit);
const id = (h: ReadingHit) => FULL_EVENTS[h.index].id;
const text = (h: ReadingHit) => h.pieces.map((p) => p.text).join('');
const hitWords = (h: ReadingHit) => h.pieces.filter((p) => p.hit).map((p) => p.text);

describe('reading search', () => {
  it('holds every sentence of the reading', () => {
    expect(index.sentences.length).toBeGreaterThanOrEqual(4800);
    // about 5,000 sentences before the Greek events came in, which add some twenty-five each
    expect(index.sentences.length).toBeLessThanOrEqual(6000);
  });

  it('is asked only from the third letter, never for a year or question words alone', () => {
    for (const q of ['rom', 'romulus', ' nexum ', 'what is a tribune', 'Sui']) expect(readingAsks(q), q).toBe(true);
    for (const q of ['', 'ro', ' r o ', '44 BCE', '212', 'who was the', 'Di']) expect(readingAsks(q), q).toBe(false);
  });

  it('finds romulus in the founding, from the body', () => {
    const [first] = find('romulus');
    expect(id(first)).toBe('rome-founding-753bce');
    expect(first.part).toBe('body');
    expect(first.explained).toBe(false);
    expect(hitWords(first)).toContain('Romulus');
  });

  it('answers a question about a term with the sentence that explains it', () => {
    const rows = find('what is a tribune');
    expect(rows).toEqual(find('tribune'));
    expect(id(rows[0])).toBe('plebs-secession-494bce');
    expect(rows[0].explained).toBe(true);
    expect(text(rows[0])).toContain('licensed opposition');
    // the explained entry is not listed again
    expect(rows.slice(1).map(id)).not.toContain('plebs-secession-494bce');
  });

  it('leads princeps with the settlement, explained', () => {
    const [first] = find('princeps');
    expect(id(first)).toBe('first-settlement-27bce');
    expect(first.explained).toBe(true);
  });

  it('finds a mistake in its claim and a reason in why it matters', () => {
    expect(find('nero fiddled').some((h) => id(h) === 'fire-64ce' && h.part === 'claim')).toBe(true);
    expect(find('pax romana').some((h) => id(h) === 'four-emperors-69ce' && h.part === 'why')).toBe(true);
  });

  it('needs every word in one sentence', () => {
    expect(find('hannibal elephants')).toEqual([]);
  });

  it('matches a three-letter word whole or in the plural only', () => {
    const rows = find('war', 50);
    expect(rows.length).toBeGreaterThan(0);
    for (const h of rows) {
      for (const w of hitWords(h)) expect(['war', 'wars']).toContain(w.toLowerCase());
    }
  });

  it('drops accents', () => {
    const rows = find('orleans');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((h) => hitWords(h).includes('Orléans'))).toBe(true);
  });

  it('gives nothing for a year, a bare number or only question words', () => {
    expect(find('44 BCE')).toEqual([]);
    expect(find('212')).toEqual([]);
    expect(find('who was the')).toEqual([]);
    expect(queryWords('who was the')).toEqual([]);
  });

  it('reads at most twelve words from the first 200 characters', () => {
    expect(queryWords('one two three four five six seven eight nine ten eleven twelve thirteen')).toHaveLength(12);
    expect(queryWords(`${'x'.repeat(199)} later`)).toEqual(['x'.repeat(199)]);
    expect(queryWords("Rome's Café")).toEqual(['rome', 'cafe']);
  });

  it('gives one row an entry and never more than the limit', () => {
    for (const q of ['rome', 'senate', 'caesar', 'the army', 'plebs']) {
      for (const limit of [1, 5, 12]) {
        const rows = find(q, limit);
        expect(rows.length).toBeLessThanOrEqual(limit);
        expect(new Set(rows.map((h) => h.index)).size).toBe(rows.length);
      }
    }
  });

  it('keeps a short sentence whole and cuts a long one round its match', () => {
    let short = 0;
    let long = 0;
    for (const q of ['romulus', 'senate', 'carthage', 'consul', 'augustus', 'grain', 'christian', 'gaul']) {
      for (const h of find(q, 12)) {
        const s = index.sentences.find((x) => x.entry === h.index && x.part === h.part && x.paragraph === h.paragraph && x.text.includes(text(h).replace(/^…|…$/g, '')))!;
        expect(s).toBeTruthy();
        expect(h.pieces.some((p) => p.hit)).toBe(true);
        if (s.text.length <= 160) {
          short++;
          expect(text(h)).toBe(s.text);
        } else {
          long++;
          const t = text(h);
          expect(t.length).toBeLessThanOrEqual(162);
          expect(t.startsWith('…') || t.endsWith('…')).toBe(true);
        }
      }
    }
    expect(short).toBeGreaterThan(0);
    expect(long).toBeGreaterThan(0);
  });

  it('answers quickly', () => {
    const qs = ['romulus', 'carthage', 'senate', 'what is a tribune', 'nero fiddled', 'pax romana', 'war', 'orleans', 'hannibal', 'the army of the east', 'grain', 'christian bishops', 'aug', 'gaul', 'emperor', 'roads', 'slaves', 'consul', 'cicero', 'trajan dacia', 'plague', 'coin', 'silver', 'barbarians', 'law', 'citizenship', 'rome', 'temple', 'goths', 'constantinople'];
    const t0 = performance.now();
    for (const q of qs) find(q);
    expect((performance.now() - t0) / qs.length).toBeLessThan(20);
  });
});

describe('a common mistake in the results', () => {
  const entry = { title: 'Dictator Perpetuo', year: -44 };
  const claim = { part: 'claim', explained: false, pieces: [{ text: 'Julius Caesar was the first Roman emperor.', hit: false }] } as unknown as ReadingHit;
  const fix = { part: 'correction', explained: false, pieces: [{ text: 'He was never emperor', hit: false }] } as unknown as ReadingHit;
  it('says the mistake itself is not true before saying where it is from', () => {
    expect(readingLine(claim, entry)).toBe('Not true: a common mistake, in Dictator Perpetuo, 44 BCE');
    expect(readingLine(fix, entry)).toBe('Correcting a common mistake, in Dictator Perpetuo, 44 BCE');
  });
  it('is heard as a mistake before the false sentence is heard', () => {
    expect(readingLabel(claim, entry)).toBe('Not true: a common mistake, in Dictator Perpetuo, 44 BCE: Julius Caesar was the first Roman emperor.');
    expect(readingLabel(fix, entry)).toBe('He was never emperor. Correcting a common mistake, in Dictator Perpetuo, 44 BCE');
  });
});
