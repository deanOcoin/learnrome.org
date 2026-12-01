import { describe, expect, it } from 'vitest';
import { splitSentences } from './sentences';
import { zones } from '../data/world/horizon';

describe('splitSentences', () => {
  it('ends a sentence at a full stop, a question mark or an exclamation mark', () => {
    expect(splitSentences('Rome fell. Did it? It did! Then what.')).toEqual(['Rome fell.', 'Did it?', 'It did!', 'Then what.']);
  });

  it('keeps closing quotes and brackets with the sentence they close', () => {
    expect(splitSentences('He said “go.” She went.')).toEqual(['He said “go.”', 'She went.']);
    expect(splitSentences('It was late (about 300 BCE.) Then war.')).toEqual(['It was late (about 300 BCE.)', 'Then war.']);
    expect(splitSentences("The word was ‘Seres.’ Nobody knew more.")).toEqual(['The word was ‘Seres.’', 'Nobody knew more.']);
    expect(splitSentences('They asked "why?" Nobody said.')).toEqual(['They asked "why?"', 'Nobody said.']);
  });

  it('splits before a capital or a number, not before a lower-case word', () => {
    expect(splitSentences('They asked "why?" nobody said.')).toEqual(['They asked "why?" nobody said.']);
    expect(splitSentences('It ended. 476 was the year.')).toEqual(['It ended.', '476 was the year.']);
    expect(splitSentences('It ended. “Rome” was gone.')).toEqual(['It ended.', '“Rome” was gone.']);
    expect(splitSentences('A ratio of 3.5 held.')).toEqual(['A ratio of 3.5 held.']);
  });

  it('keeps a papyrus citation whole', () => {
    expect(splitSentences('The edict survives in P. Giss. 40, a papyrus. It is damaged.')).toEqual([
      'The edict survives in P. Giss. 40, a papyrus.',
      'It is damaged.',
    ]);
    expect(splitSentences('See (P. Giss. 40). Then more.')).toEqual(['See (P. Giss. 40).', 'Then more.']);
  });

  it('trims, drops empties, and handles an empty text', () => {
    expect(splitSentences('')).toEqual([]);
    expect(splitSentences('  One.   Two.  ')).toEqual(['One.', 'Two.']);
    expect(splitSentences('No stop at all')).toEqual(['No stop at all']);
  });

  it('every zone’s note splits and rejoins to itself', () => {
    for (const z of zones) {
      if (!z.how) continue;
      expect(splitSentences(z.how).join(' '), z.id).toBe(z.how);
    }
  });

  it('cuts known notes into the expected number of sentences', () => {
    const how = (id: string) => zones.find((z) => z.id === id)!.how!;
    expect(splitSentences(how('minni'))).toHaveLength(5);
    expect(splitSentences(how('elam'))).toHaveLength(3);
    expect(splitSentences(how('britannia'))).toHaveLength(1);
  });
});
