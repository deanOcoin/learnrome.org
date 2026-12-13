// the phone's 'Who ruled' line in the reading: which entries get one, what it says, and that a
// desktop (whose caption over the globe already says it) gets none

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/events';
import { storyIndexOf } from '../rulers/offers';
import { OFFERS } from '../rulers/offers.gen';
import { WhoRuled, hasRulerLine, whoRuledIn } from './EventPanel';

const ix = storyIndexOf(OFFERS);
const yearOf = (id: string) => {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) throw new Error(`no entry ${id}`);
  return e.year;
};

// twelve entries across the story, and the line each gets in the sheet (null: no line, no room)
const LINES: [string, string | null][] = [
  ['rome-founding-753bce', 'Romulus, king by tradition'],
  ['alliance-system-300bce', 'The Republic'],
  ['cannae-216bce', 'The Republic'],
  ['assassination-44bce', 'Julius Caesar, dictator'],
  ['actium-31bce', null],
  ['vesuvius-79ce', 'Vespasian, then Titus'],
  ['five-emperors-193ce', 'Pertinax, Didius Julianus and Septimius Severus'],
  ['aurelian-270ce', 'Claudius Gothicus, Quintillus and Aurelian'],
  ['tetrarchy-293ce', 'Diocletian and Maximian'],
  ['theodosius-division-395ce', 'Theodosius I, Honorius and Arcadius'],
  ['odoacer-476ce', 'Julius Nepos, Romulus Augustulus, Zeno and Basiliscus'],
  ['justinian-527ce', 'Justinian, emperor in the East'],
];

describe('who ruled, in the phone’s reading', () => {
  it.each(LINES)('%s says %s', (id, text) => {
    const line = whoRuledIn(true, yearOf(id), ix);
    expect(line?.ruled?.text ?? null).toBe(text);
    // no line means nothing at all, not an empty row
    if (text === null) expect(line).toBeNull();
  });

  it('is not in a desktop’s reading, where the caption over the globe says it', () => {
    for (const [id] of LINES) expect(whoRuledIn(false, yearOf(id), ix)).toBeNull();
  });

  it('keeps its room while the index is on its way, and none in a year with no one', () => {
    expect(whoRuledIn(true, yearOf('vesuvius-79ce'), null)).toEqual({ ruled: null });
    expect(whoRuledIn(true, yearOf('actium-31bce'), null)).toBeNull();
    expect(whoRuledIn(true, yearOf('iron-age-villages-1000bce'), null)).toBeNull();
  });

  it('expects a line for exactly the entries the index has one for', () => {
    const wrong = EVENTS.filter((e) => hasRulerLine(e.year) !== (ix.ruledIn(e.year) !== null)).map((e) => `${e.id} (${e.year})`);
    expect(wrong, 'hasRulerLine (EventPanel.tsx) and the roster disagree about these years').toEqual([]);
  });

  it('is a sentence to a screen reader, with a button for each ruler and none for the Republic', () => {
    const html = (id: string) => renderToStaticMarkup(createElement(WhoRuled, { ruled: ix.ruledIn(yearOf(id)), onRuler: () => undefined }));
    const said = (h: string) => h.replace(/<[^>]+>/g, '');
    expect(said(html('vesuvius-79ce'))).toBe('Who ruled the Romans in this year: Vespasian, then Titus');
    expect(html('vesuvius-79ce').match(/<button/g)).toHaveLength(2);
    expect(said(html('cannae-216bce'))).toBe('Who ruled the Romans in this year: The Republic');
    expect(html('cannae-216bce')).not.toContain('<button');
  });

  it('is an empty line of room, with nothing to hear, until the words come', () => {
    const h = renderToStaticMarkup(createElement(WhoRuled, { ruled: null, onRuler: () => undefined }));
    expect(h.replace(/<[^>]+>/g, '')).toBe('');
  });
});
