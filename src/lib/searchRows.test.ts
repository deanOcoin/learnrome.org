import { describe, expect, it } from 'vitest';
import { around, compactSpan, hasHit, marked, markWords } from './searchRows';

const hits = (text: string, q: string) =>
  marked(text, markWords(q))
    .filter((p) => p.hit)
    .map((p) => p.text);

describe('what a row marks', () => {
  it('reads the query as the search does: small words dropped, a year left to the date column', () => {
    expect(markWords('why did rome fall')).toEqual(['rome', 'fall']);
    expect(markWords('the')).toEqual(['the']);
    expect(markWords('caesar 44 bc')).toEqual(['caesar', 'bc']);
    expect(markWords('Nero’s')).toEqual(['nero']);
  });

  it('marks the words that start with what was typed, or are a slip from it', () => {
    expect(hits('Hannibal Crosses the Alps', 'hannibal')).toEqual(['Hannibal']);
    expect(hits('In the middle of the Hannibalic war', 'hannibal')).toEqual(['Hannibalic']);
    expect(hits('The Ides of March', 'ceasar')).toEqual([]);
    expect(hits('Caesar crosses', 'ceasar')).toEqual(['Caesar']);
    // "fall" marks fell, the word the essay's headline uses; side by side, the two are one mark
    expect(hits('whether Rome fell or transformed', 'why did rome fall')).toEqual(['Rome fell']);
    expect(hits('Rome, which fell', 'why did rome fall')).toEqual(['Rome', 'fell']);
  });

  it('marks the whole accented word, however it was typed', () => {
    for (const q of ['cadiz', 'c\u00e1diz', 'cad']) expect(hits('Gades, today C\u00e1diz, Spain', q), q).toEqual(['C\u00e1diz']);
    expect(hits('Today Le\u00f3n, Spain', 'leon')).toEqual(['Le\u00f3n']);
    expect(hits('Today Diyarbak\u0131r, Turkey', 'diyarbakir turkey')).toEqual(['Diyarbak\u0131r', 'Turkey']);
    expect(hits('Today C\u00e1diz, Spain', 'diz')).toEqual([]);
    const text = 'Today N\u00eemes and Uz\u00e8s';
    expect(marked(text, markWords('uzes nimes')).map((p) => p.text).join('')).toBe(text);
    expect(hits(text, 'uzes nimes')).toEqual(['N\u00eemes', 'Uz\u00e8s']);
  });

  it('keeps two matched words side by side as one mark, and gives back every character', () => {
    const text = 'The Murder of Julius Caesar, in the Senate';
    const pieces = marked(text, markWords('julius caesar'));
    expect(pieces.filter((p) => p.hit).map((p) => p.text)).toEqual(['Julius Caesar']);
    expect(pieces.map((p) => p.text).join('')).toBe(text);
    expect(marked('', ['x'])).toEqual([]);
    expect(hasHit(marked('Zama', ['rome']))).toBe(false);
  });
});

describe('a long line cut round its match', () => {
  it('leaves a line whose match is near the start alone', () => {
    const p = marked('Hannibal hides an army in the fog', ['hannibal']);
    expect(around(p)).toEqual(p);
  });

  it('starts a word or so ahead of a late match, and says it was cut', () => {
    const text = 'Rome stakes everything on numbers, and on a single August afternoon Hannibal surrounds the army';
    const cut = around(marked(text, ['hannibal']));
    const said = cut.map((p) => p.text).join('');
    expect(said.startsWith('…')).toBe(true);
    expect(said).toContain('Hannibal surrounds the army');
    // between words, never inside one
    expect(said.slice(1, 2)).toMatch(/\S/);
    expect(text.endsWith(said.slice(1))).toBe(true);
    expect(cut.find((p) => p.hit)?.text).toBe('Hannibal');
  });
});

describe('the date column', () => {
  it('sets a span short, with the era once where both ends share it', () => {
    expect(compactSpan(-753, -716)).toBe('753–716 BCE');
    expect(compactSpan(-27, 14)).toBe('27 BCE–14 CE');
    expect(compactSpan(14, 37)).toBe('14–37 CE');
    expect(compactSpan(-312)).toBe('312 BCE');
    expect(compactSpan(117, 117)).toBe('117 CE');
  });
});
