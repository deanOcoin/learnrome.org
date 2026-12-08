// the glossary read against the whole corpus. a note under the wrong sense of a word is worse than
// no note, so besides the checks here, GLOSSARY_MARKS=<file> writes every mark with its sentence
// for a person to read (.claude/handoff/polish/gloss/marks.txt is the last such reading), and
// GLOSSARY_REST=<file> every other use of each term: a place link can take the first use's words,
// and then the next one is the marked one

import { describe, expect, it } from 'vitest';
import { FULL_EVENTS } from './events/full';
import { GLOSSARY } from './glossary';
import { TERMS } from './terms';
import { plainRuns } from '../lib/placeText';
import { splitSentences } from '../lib/sentences';
import { MAX_TERM_MARKS, cutTerms, meansIt, pointersFor, termMatcher, termMentions } from '../lib/termNotes';
import { formatYear } from '../types';

const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const write = async (path: string, text: string) => {
  const fs = 'node:fs';
  const { writeFileSync } = (await import(/* @vite-ignore */ fs)) as { writeFileSync: (path: string, text: string) => void };
  writeFileSync(path, text);
};

// an entry's body as the reader lays it out (EventPanel.tsx): paragraphs, each cut at its emphasis
const paragraphs = (body: string) => body.split(/\n\s*\n/).filter(Boolean);
// the sentence round a place in a paragraph, with the marked words in [brackets]
function sentenceAt(paragraph: string, index: number, length: number): string {
  let at = 0;
  for (const s of splitSentences(paragraph)) {
    const from = paragraph.indexOf(s, at);
    if (from < 0) continue;
    at = from + s.length;
    if (index >= from && index < at) return `${s.slice(0, index - from)}[${s.slice(index - from, index - from + length)}]${s.slice(index - from + length)}`.replace(/\s+/g, ' ').trim();
  }
  return `${paragraph.slice(Math.max(0, index - 120), index)}[${paragraph.slice(index, index + length)}]${paragraph.slice(index + length, index + length + 120)}`.replace(/\s+/g, ' ').trim();
}

interface Use {
  event: string;
  when: string;
  sentence: string;
  /** under 'Why it matters' rather than in the body */
  why: boolean;
}

// every entry read as the page reads it (EventPanel.tsx: the body's paragraphs, then 'Why it
// matters', one `seen` through both), without the place links, which need a globe: what is marked,
// every other use, and the uses left alone because the entry means something else by the word
function readCorpus() {
  const m = termMatcher(GLOSSARY);
  const marks = new Map<string, Use[]>();
  const rest = new Map<string, Use[]>();
  const other = new Map<string, Use[]>();
  const perEntry: number[] = [];
  for (const e of FULL_EVENTS) {
    const seen = new Set<string>();
    const entry = { id: e.id, year: e.year };
    const read = (text: string, why: boolean) => {
      const add = (to: Map<string, Use[]>, id: string, p: string, index: number, length: number) => {
        if (!to.has(id)) to.set(id, []);
        to.get(id)!.push({ event: e.id, when: formatYear(e.year), sentence: sentenceAt(p, index, length), why });
      };
      for (const p of paragraphs(text)) {
        for (const run of plainRuns(p)) {
          const marked = new Set<number>();
          let at = run.at;
          for (const piece of cutTerms(run.text, `${run.at}\u0000${p}`, m, seen, entry)) {
            if (typeof piece !== 'string') {
              marked.add(at);
              add(marks, piece.term.id, p, at, piece.text.length);
            }
            at += typeof piece === 'string' ? piece.length : piece.text.length;
          }
          for (const hit of termMentions(run.text, m)) {
            if (!meansIt(hit.term, entry)) add(other, hit.term.id, p, run.at + hit.index, hit.text.length);
            else if (!marked.has(run.at + hit.index)) add(rest, hit.term.id, p, run.at + hit.index, hit.text.length);
          }
        }
      }
    };
    read(e.body, false);
    read(e.whyItMatters ?? '', true);
    perEntry.push(seen.size);
  }
  return { marks, rest, other, perEntry };
}

describe('the glossary', () => {
  it('has lower-case forms, the longest first where one holds another, and none shared by two terms', () => {
    const owner = new Map<string, string>();
    const ids = new Set<string>();
    const entries = new Set(FULL_EVENTS.map((e) => e.id));
    for (const t of GLOSSARY) {
      expect(ids.has(t.id), `${t.id} twice`).toBe(false);
      ids.add(t.id);
      expect(t.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      t.words.forEach((w, i) => {
        expect(w, `${t.id}: "${w}"`).toBe(w.toLowerCase());
        expect(w.trim(), `${t.id}: "${w}"`).toBe(w);
        expect(owner.get(w), `"${w}" is a form of ${owner.get(w)} and of ${t.id}`).toBeUndefined();
        owner.set(w, t.id);
        for (const later of t.words.slice(i + 1)) expect(later.includes(w), `${t.id}: "${later}" holds "${w}" and comes after it`).toBe(false);
      });
      for (const w of t.notBefore ?? []) expect(w, `${t.id}: notBefore "${w}"`).toBe(w.toLowerCase());
      for (const id of t.notIn ?? []) expect(entries.has(id), `${t.id}: notIn names no entry, ${id}`).toBe(true);
      expect(t.means.length, t.id).toBeGreaterThan(20);
      // the page's own rules for words: the curly apostrophe, no em dash
      expect(/['—]/.test(t.means + t.name), `${t.id}: a straight apostrophe or an em dash`).toBe(false);
    }
  });

  it('marks every term in at least one entry, and no entry more than eight', async () => {
    const { marks, rest, other, perEntry } = readCorpus();

    const list = (uses: Map<string, Use[]>, title: string) => {
      const all = [...uses.values()].flat();
      const lines = [title, `${all.length} in all, ${all.filter((u) => u.why).length} of them under "Why it matters". ${perEntry.filter((n) => n > 0).length} of ${FULL_EVENTS.length} entries have a mark; the most in one entry is ${Math.max(...perEntry)}.`, ''];
      for (const t of GLOSSARY) {
        const u = uses.get(t.id) ?? [];
        lines.push(`## ${t.name} (${t.id}): ${u.length}`, `   ${t.means}`, '');
        for (const x of u) lines.push(`${x.event} (${x.when})${x.why ? ' WHY IT MATTERS' : ''}`, `   ${x.sentence}`);
        lines.push('');
      }
      return `${lines.join('\n')}\n`;
    };
    if (env.GLOSSARY_MARKS) await write(env.GLOSSARY_MARKS, list(marks, 'Every mark: the first use of each term in each entry (body, then "Why it matters"), the marked words in [brackets].'));
    if (env.GLOSSARY_REST) await write(env.GLOSSARY_REST, list(rest, 'Every use of a term that is not the marked one (a later use, or past the eighth mark).'));
    if (env.GLOSSARY_OTHER) await write(env.GLOSSARY_OTHER, list(other, 'Every use left unmarked because its entry means something else by the word (notIn) or is dated before the note is true (from).'));

    // every entry a term names as using its word in another sense does use it
    for (const t of GLOSSARY) {
      for (const id of t.notIn ?? []) expect(other.get(t.id)?.some((u) => u.event === id), `${t.id}: notIn ${id}, which does not use it`).toBe(true);
    }
    expect(Math.max(...perEntry)).toBeLessThanOrEqual(MAX_TERM_MARKS);
    // a term nothing uses is dead weight
    expect(GLOSSARY.filter((t) => !marks.has(t.id)).map((t) => t.id), 'terms no entry uses').toEqual([]);
  });

  it('gives a pointer to every term the story itself explains, at an entry that uses the term', () => {
    const pointers = pointersFor(GLOSSARY, TERMS);
    const byId = new Map(FULL_EVENTS.map((e) => [e.id, e]));
    // the terms search can answer in the corpus's own words and the glossary also holds
    expect([...pointers.keys()].sort()).toEqual(
      ['annona', 'auxiliaries', 'consul', 'cursus-honorum', 'denarius', 'dictator', 'equestrian', 'fasces', 'federates', 'imperium', 'new-man', 'optimates', 'plebeian', 'populares', 'praetor', 'praetorian', 'princeps', 'solidus', 'tribune'].sort()
    );
    for (const [, event] of pointers) expect(byId.has(event), event).toBe(true);
  });
});
