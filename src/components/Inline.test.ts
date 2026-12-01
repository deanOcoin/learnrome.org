// the emphasis pattern, read against the one it replaced. that one looked behind the opening
// asterisk, which Safari before 16.4 cannot compile: the pattern is made as the page starts, so
// there the page never left its loading screen. node runs both, so every text in the corpus and
// a few thousand awkward ones are read both ways and must come out the same

import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Inline, { plain } from './Inline';
import inlineSource from './Inline.tsx?raw';
import placesSource from '../lib/places.ts?raw';
import placeTextSource from '../lib/placeText.ts?raw';
import placeCandidatesSource from '../lib/placeCandidates.ts?raw';
import cityLinksSource from '../lib/cityLinks.ts?raw';
import { FULL_EVENTS } from '../data/events/full';
import { inline as pageInline, plain as pagePlain } from '../../scripts/lib/pages.mjs';

const OLD = /(?<![*\w])\*([^*\n]+)\*(?![*\w])/g;
// under a second alone, many times that on a machine running other work
const HEAVY = 60_000;

// what React writes for text
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

function oldMarkup(text: string): string {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(OLD)) {
    out += `${esc(text.slice(last, m.index))}<em>${esc(m[1])}</em>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

const markup = (text: string) => renderToStaticMarkup(createElement(Inline, { text }));

// every string the corpus holds, wherever it sits in an event
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
  return out;
}

describe('emphasis', () => {
  it('has no lookbehind left, here or in the place matcher', () => {
    const lookbehind = /\(\?<[!=]/;
    expect(inlineSource).not.toMatch(lookbehind);
    expect(placesSource).not.toMatch(lookbehind);
    // the matcher's own modules, and the corpus build's, which runs the same code
    expect(placeTextSource).not.toMatch(lookbehind);
    expect(placeCandidatesSource).not.toMatch(lookbehind);
    expect(cityLinksSource).not.toMatch(lookbehind);
  });

  it('reads every text in the corpus as the old pattern did', () => {
    const texts = strings(FULL_EVENTS);
    let spans = 0;
    for (const t of texts) {
      const want = [...t.matchAll(OLD)];
      spans += want.length;
      if (!want.length && !t.includes('*')) continue;
      expect(plain(t)).toBe(t.replace(OLD, '$1'));
      expect(markup(t)).toBe(oldMarkup(t));
    }
    // the corpus has about forty; none found would mean nothing was compared
    expect(spans).toBeGreaterThan(30);
  });

  // the reading pages are written by node with a pattern of their own (it can keep its
  // lookbehind there). nothing else ties the two together, so the same text is read both ways
  it('reads every text in the corpus as the reading pages do', () => {
    let spans = 0;
    for (const t of strings(FULL_EVENTS)) {
      if (!t.includes('*')) continue;
      spans += [...t.matchAll(OLD)].length;
      expect(pagePlain(t)).toBe(plain(t));
      // the pages leave an apostrophe as it is, React writes it as an entity
      expect(pageInline(t)).toBe(markup(t).replace(/&#x27;/g, "'"));
    }
    expect(spans).toBeGreaterThan(30);
  });

  it('reads the awkward cases as the old pattern did', () => {
    const cases = [
      '*a*', 'x *a* y', '*a* *b*', '*a*,*b*', '*a**b*', '**a**', 'a*b*', '*a*b', '2*3*4', '_*a*', '*a*_', '(*a*)', '“*a*”',
      '*a\nb*', '* a *', '*a', 'a*', '**', '***', '* *', '*a* b*', '*a *b* c*', 'é*a*', '*a*é', '\n*a*\n', ' *a*', '*a* ',
    ];
    for (const t of cases) {
      expect(plain(t), JSON.stringify(t)).toBe(t.replace(OLD, '$1'));
      expect(markup(t), JSON.stringify(t)).toBe(oldMarkup(t));
    }
  });

  it('agrees with the old pattern on 2,000 strings made of its own special characters', () => {
    // mulberry32, seeded: the same strings every run
    let seed = 20261201;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    const atoms = ['*', '*', '*', 'a', 'b', ' ', ' ', '\n', '_', ',', '1', 'é', '’', '(', ')'];
    // four bugs planted one at a time (an asterisk allowed before, a span across a line, an
    // asterisk allowed after, the cut made before the character in front) were each caught within
    // the first 50 strings. 20,000 outran the time limit on a busy machine
    for (let i = 0; i < 2000; i++) {
      let t = '';
      for (let n = 1 + Math.floor(rnd() * 14); n > 0; n--) t += atoms[Math.floor(rnd() * atoms.length)];
      if (plain(t) !== t.replace(OLD, '$1') || markup(t) !== oldMarkup(t)) {
        expect(plain(t), JSON.stringify(t)).toBe(t.replace(OLD, '$1'));
        expect(markup(t), JSON.stringify(t)).toBe(oldMarkup(t));
      }
    }
  }, HEAVY);

  it('stays linear on a wall of asterisks or an emphasis never closed', () => {
    const t0 = performance.now();
    plain('*'.repeat(100000));
    plain(`*${'a'.repeat(100000)}`);
    plain('a *'.repeat(30000));
    expect(performance.now() - t0).toBeLessThan(500);
  });
});
