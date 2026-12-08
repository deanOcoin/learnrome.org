// how a term is found in a text: whole words, the longest form, once an entry, and never the
// words that cancel it

import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Inline from '../components/Inline';
import { GLOSSARY } from '../data/glossary';
import { MAX_TERM_MARKS, cutTerms, linksFor, termMatcher, termMentions } from './termNotes';
import type { TermLinks } from './terms';

const m = termMatcher(GLOSSARY);
const found = (text: string) => termMentions(text, m).map((h) => `${h.term.id}:${h.text}`);
// an entry's terms as the page gets them (the id is no entry's, so nothing is left out for it)
const links = (): TermLinks => linksFor('no-such-entry', () => undefined);

describe('finding terms', () => {
  it('takes the longest form where one holds another', () => {
    expect(found('The two consuls and six military tribunes fell.')).toEqual(['consul:consuls', 'military-tribune:military tribunes']);
    expect(found('the praetorian prefect and his Praetorians')).toEqual(['praetorian-prefect:praetorian prefect', 'praetorian:Praetorians']);
    expect(found('a client kingdom of Rome')).toEqual(['client-king:client kingdom']);
    expect(found('the tribunes of the plebs')).toEqual(['tribune:tribunes of the plebs']);
  });

  it('matches whole words only, in any capitals', () => {
    expect(found('The Senate met. SENATORS spoke; the senatorial order did not.')).toEqual(['senate:Senate', 'senate:SENATORS']);
    expect(found('proconsuls, not consuls')).toEqual(['proconsul:proconsuls', 'consul:consuls']);
    expect(found('a centurion’s vine staff')).toEqual(['centurion:centurion']);
    expect(found('Marian, Arrian and the Arians')).toEqual(['arian:Arians']);
  });

  it('leaves a term alone before the words that cancel it, and those words with it', () => {
    expect(found('an equestrian statue of Marcus, paid for by an equestrian')).toEqual(['equestrian:equestrian']);
    expect(found('Equestrian  Statues stood there')).toEqual([]);
  });

  it('marks each term once an entry, the first time, and at most eight', () => {
    const seen = new Set<string>();
    const first = cutTerms('The consul spoke and the consul sat.', 'a', m, seen);
    expect(first.map((p) => (typeof p === 'string' ? p : `[${p.text}]`)).join('')).toBe('The [consul] spoke and the consul sat.');
    expect(cutTerms('Another consul came.', 'b', m, seen)).toEqual(['Another consul came.']);
    // the same stretch laid out again marks the same word
    expect(cutTerms('The consul spoke and the consul sat.', 'a', m, seen)).toEqual(first);

    const many = 'consul senate praetor quaestor aedile censor dictator legate lictor fasces imperium';
    const cut = cutTerms(many, 'c', m, new Set());
    expect(cut.filter((p) => typeof p !== 'string')).toHaveLength(MAX_TERM_MARKS);
  });
});

describe('an entry that means something else by a word', () => {
  const cut = (text: string, id: string, year: number) =>
    cutTerms(text, 'x', m, new Set(), { id, year })
      .filter((p) => typeof p !== 'string')
      .map((p) => (typeof p === 'string' ? p : p.term.id));

  it('is left without that term, and keeps the others', () => {
    expect(cut('The tribunes and the legions died.', 'adrianople-378ce', 378)).toEqual(['legion']);
    expect(cut('The tribunes and the legions died.', 'cannae-216bce', -216)).toEqual(['tribune', 'legion']);
  });

  it('does not mark a term in an entry dated before its note is true', () => {
    expect(cut('The senate chose a king.', 'some-entry', -715)).toEqual([]);
    expect(cut('The Senate met.', 'some-entry', -509)).toEqual(['senate']);
  });
});

describe('a term in the reading', () => {
  const html = (text: string, terms?: TermLinks) => renderToStaticMarkup(createElement(Inline, { text, terms }));

  it('is a button that says it opens, and the words read the same with it as without', () => {
    const text = 'Two consuls led eight legions; *consul* in italics is left alone, and so is the second of the consuls.';
    const out = html(text, links());
    expect(out).toContain('<span role="button" tabindex="0" class="term" aria-expanded="false">consuls</span>');
    expect(out).toContain('<em>consul</em>');
    expect(out.match(/class="term"/g)).toHaveLength(2);
    const strip = (s: string) => s.replace(/<(?!\/?em>)[^>]+>/g, '');
    expect(strip(out)).toBe(html(text));
  });

  it('is plain text until the notes are here', () => {
    expect(html('Two consuls.', undefined)).toBe('Two consuls.');
  });
});
