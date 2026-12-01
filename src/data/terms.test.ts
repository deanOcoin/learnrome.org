import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from './events/full';
import { TERMS } from './terms';
import { plain } from '../components/Inline';
import { splitSentences } from '../lib/sentences';
import { EXPLAINED_WINDOW, buildReadingIndex, queryWords, readingLine, searchReading, words as wordsOf } from '../lib/readingSearch';

const byId = new Map(FULL_EVENTS.map((e) => [e.id, e]));
// what search reads of an entry, as it reads it
const reading = (id: string) => {
  const e = byId.get(id)!;
  return [e.body, e.whyItMatters, e.misconception?.claim ?? '', e.misconception?.correction ?? ''].map(plain);
};
const count = (hay: string, needle: string) => hay.split(needle).length - 1;

describe('terms', () => {
  it('point at entries that exist', () => {
    for (const t of TERMS) expect(byId.has(t.event), `${t.term}: ${t.event}`).toBe(true);
  });

  it('pin a phrase that occurs exactly once in the entry', () => {
    for (const t of TERMS) {
      const n = reading(t.event).reduce((sum, part) => sum + count(part, t.phrase), 0);
      expect(n, `${t.term}: "${t.phrase}"`).toBe(1);
    }
  });

  it('point at a sentence that holds the term itself', () => {
    for (const t of TERMS) {
      const sentence = reading(t.event)
        .flatMap((part) => part.split(/\n\s*\n/))
        .flatMap(splitSentences)
        .find((s) => s.includes(t.phrase));
      expect(sentence, `${t.term}: the phrase crosses a sentence end`).toBeTruthy();
      const words = ` ${wordsOf(sentence!).map((w) => w.w).join(' ')} `;
      const held = [t.term, ...(t.also ?? [])].some((f) => words.includes(` ${wordsOf(f).map((w) => w.w).join(' ')} `));
      expect(held, `${t.term}: "${sentence}"`).toBe(true);
    }
  });

  it('give no form to two terms', () => {
    const seen = new Map<string, string>();
    for (const t of TERMS) {
      for (const f of [t.term, ...(t.also ?? [])]) {
        // a term answers its forms' plurals too (termFor), so "client" and "clients" are one form
        const key = queryWords(f)
          .map((w) => w.replace(/s$/, ''))
          .join(' ');
        expect(seen.get(key) ?? t.term, `${f} is under ${seen.get(key)} and ${t.term}`).toBe(t.term);
        seen.set(key, t.term);
      }
    }
  });

  it('leave a bare "caesar" to the man: only the forms that name the rank answer as the rank', () => {
    const prose = Object.fromEntries(FULL_EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }]));
    const index = buildReadingIndex(FULL_EVENTS, prose);
    for (const q of ['caesar', 'Caesar', 'caesars', 'what is caesar', 'julius caesar']) {
      const hits = searchReading(index, q, TERMS);
      expect(hits.length, q).toBeGreaterThan(0);
      expect(hits.some((h) => h.explained), q).toBe(false);
    }
    for (const q of ['caesar as a rank', 'what is a junior emperor', 'caesar rank']) {
      const [first] = searchReading(index, q, TERMS);
      expect(first?.explained, q).toBe(true);
      expect(FULL_EVENTS[first.index].id, q).toBe('julian-361ce');
    }
  });

  // the explained row has a line more than the others: a sentence that fits it is shown whole, so a
  // window opened at the term never cuts away the part that explains it (nexum's debt)
  it('show the whole explaining sentence when it fits the explained row', () => {
    const prose = Object.fromEntries(FULL_EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }]));
    const index = buildReadingIndex(FULL_EVENTS, prose);
    for (const t of TERMS) {
      const sentence = reading(t.event)
        .flatMap((part) => part.split(/\n\s*\n/))
        .flatMap(splitSentences)
        .find((s) => s.includes(t.phrase))!
        .trim();
      const [row] = searchReading(index, t.term, TERMS);
      const shown = row.pieces.map((p) => p.text).join('');
      if (sentence.length <= EXPLAINED_WINDOW) expect(shown, t.term).toBe(sentence);
      else expect(shown.replace(/^…|…$/g, ''), t.term).toContain(t.phrase);
    }
    const [nexum] = searchReading(index, 'nexum', TERMS);
    expect(nexum.pieces.map((p) => p.text).join(''), 'nexum keeps its debt').toContain('bound over to their creditors');
  });

  it('point federates at the sentence that says what a federate was', () => {
    const t = TERMS.find((x) => x.term === 'federates')!;
    expect(t.event).toBe('visigoth-settlement-418ce');
    expect(t.phrase).toBe('held as federates, which meant they were pledged to fight for the empire');
  });

  it('each answer first, explained, when asked for', async () => {
    const prose = Object.fromEntries(FULL_EVENTS.map((e) => [e.id, { body: e.body, whyItMatters: e.whyItMatters, sources: e.sources, misconception: e.misconception }]));
    const index = buildReadingIndex(FULL_EVENTS, prose);
    const lines: string[] = ['# Terms as search shows them', '', 'Each row: what was typed, then the row as it appears under "In the reading", then the line under it.', ''];
    for (const t of TERMS) {
      for (const q of [t.term, `what is ${t.term}`]) {
        const [first] = searchReading(index, q, TERMS);
        expect(first?.explained, q).toBe(true);
        expect(FULL_EVENTS[first.index].id, q).toBe(t.event);
      }
      const [row] = searchReading(index, t.term, TERMS);
      const sentence = row.pieces.map((p) => (p.hit ? `**${p.text}**` : p.text)).join('');
      lines.push(`## ${t.term}${t.also?.length ? ` (also ${t.also.join(', ')})` : ''}`, '', `> ${sentence}`, '>', `> ${readingLine(row, FULL_EVENTS[row.index])}`, '');
    }
    // TERMS_REPORT=<file> writes each row as search shows it, for a person to read
    const out = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TERMS_REPORT;
    if (out) {
      const fs = 'node:fs';
      const { writeFileSync } = (await import(/* @vite-ignore */ fs)) as { writeFileSync: (path: string, text: string) => void };
      writeFileSync(out, `${lines.join('\n')}\n`);
    }
  });
});
