import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from './events/full';
import { TERMS } from './terms';
import { plain } from '../components/Inline';
import { splitSentences } from '../lib/sentences';
import { buildReadingIndex, queryWords, readingLine, searchReading, words as wordsOf } from '../lib/readingSearch';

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
        const key = queryWords(f).join(' ');
        expect(seen.get(key), `${f} is under ${seen.get(key)} and ${t.term}`).toBeUndefined();
        seen.set(key, t.term);
      }
    }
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
