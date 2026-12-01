// what the globe's card says, on the generated world with its notes written in

import { describe, expect, it } from 'vitest';
import { World, type CompiledWorld, type WorldNotes } from './world';
import { cardFor, cardPosition, cardSaid, stood, type Card } from './card';
import { splitSentences } from '../lib/sentences';
import raw from '../data/world/generated/world.gen.json';
import notes from '../data/world/generated/world-notes.gen.json';

const world = new World(raw as unknown as CompiledWorld);
world.addNotes(notes as unknown as WorldNotes);

const zone = (id: string, fit?: 'full' | 'short' | 'bare') => cardFor({ kind: 'zone', id }, world, 0, fit)!;
const place = (id: string, year: number, fit?: 'full' | 'short' | 'bare') => cardFor({ kind: 'place', id }, world, year, fit)!;
const texts = (c: Card) => c.lines.map((l) => l.text);
const sentences = (s: string) => splitSentences(s).length;

describe('a zone card', () => {
  it('britannia: name, gloss, date, how and source', () => {
    const c = zone('britannia');
    expect(c.title).toBe('Britannia');
    expect(texts(c)).toEqual([
      'Great Britain',
      'Heard of by about 325 BCE',
      world.zoneById('britannia')!.how,
      'Pytheas, via Strabo, Diodorus and Pliny',
    ]);
    expect(c.lines.map((l) => l.tone)).toEqual(['dim', 'ink', 'note', 'dim']);
  });

  it('the oikoumene is known from the start, its name capitalised', () => {
    const c = zone('oikoumene-core');
    expect(c.title).toBe('The Oikoumene');
    expect(c.lines.find((l) => l.tone === 'ink')?.text).toBe('Known from the start of this story');
  });

  it('the americas: no firm report, and no source line', () => {
    const c = zone('americas');
    expect(texts(c)).toContain('No firm report of it survives from the ancient Mediterranean');
    expect(c.lines.filter((l) => l.tone === 'dim')).toHaveLength(1);
    expect(world.zoneById('americas')!.source).toBeUndefined();
  });

  it('minni: two sentences of how in full, one when short, none when bare', () => {
    const how = (c: Card) => c.lines.find((l) => l.tone === 'note')?.text;
    expect(sentences(how(zone('minni'))!)).toBe(2);
    expect(sentences(how(zone('minni', 'short'))!)).toBe(1);
    expect(how(zone('minni', 'bare'))).toBeUndefined();
  });

  it('africa: the short card cuts its sources', () => {
    const last = (c: Card) => c.lines[c.lines.length - 1].text;
    expect(last(zone('africa', 'short'))).toMatch(/; and others$/);
    expect(last(zone('africa', 'bare'))).toMatch(/; and others$/);
    expect(last(zone('africa'))).toBe(world.zoneById('africa')!.source);
  });

  it('before the notes arrive: only the name and the date', () => {
    const bare = new World(JSON.parse(JSON.stringify({ ...(raw as object), zones: (raw as unknown as CompiledWorld).zones.map((z) => ({ id: z.id, name: z.name, knownFrom: z.knownFrom, rings: z.rings })) })));
    const c = cardFor({ kind: 'zone', id: 'britannia' }, bare, 0)!;
    expect(c.title).toBe('Britannia');
    expect(texts(c)).toEqual(['Heard of by about 325 BCE']);
  });
});

describe('where a card goes', () => {
  const room = { top: 56, right: 0, bottom: 300, left: 0 };
  // host 390 by 844: the room runs from 64 to 536 down, 8 to 382 across
  it('below and right of its point when it fits', () => {
    expect(cardPosition({ x: 100, y: 100 }, 200, 120, 390, 844, room)).toEqual({ left: 116, top: 116, clear: true });
  });
  it('clamped into the width', () => {
    expect(cardPosition({ x: 300, y: 100 }, 200, 120, 390, 844, room)!.left).toBe(182);
    expect(cardPosition({ x: -40, y: 100 }, 200, 120, 390, 844, room)!.left).toBe(8);
  });
  it('above its point near the bottom of the room', () => {
    expect(cardPosition({ x: 100, y: 500 }, 200, 120, 390, 844, room)!.top).toBe(500 - 12 - 120);
  });
  it('on the side with more room when neither fits, inside the room', () => {
    const p = cardPosition({ x: 100, y: 300 }, 200, 300, 390, 844, room)!;
    expect(p.clear).toBe(false);
    expect(p.top).toBeGreaterThanOrEqual(64);
    expect(p.top + 300).toBeLessThanOrEqual(536);
  });
  it('null when taller than the room, clamped to its top when forced', () => {
    expect(cardPosition({ x: 100, y: 300 }, 200, 500, 390, 844, room)).toBeNull();
    expect(cardPosition({ x: 100, y: 300 }, 200, 500, 390, 844, room, true)!.top).toBe(64);
  });
});

describe('a place card', () => {
  const kindLine = (id: string, year = 0) => place(id, year).lines[0]?.text;
  it('says what it was and when it stood', () => {
    expect(kindLine('carthage')).toBe('A port. Stood from about 814 to 146 BCE, and again from 44 BCE.');
    expect(kindLine('veii', -400)).toBe('A city. Stood until about 396 BCE.');
    expect(kindLine('alexandria')).toBe('A city. Stood from about 331 BCE.');
    expect(kindLine('londinium', 100)).toBe('A port. Stood from about 47 to 450 CE.');
    expect(kindLine('pompeii')).toBe('A city. Stood from about 600 BCE to 79 CE.');
    expect(kindLine('corinth')).toBe('A city. Stood until about 146 BCE, and again from 44 BCE.');
    expect(kindLine('delos')).toBe('A sanctuary.');
    expect(texts(place('thermopylae', 0)).some((t) => /^A |^Stood/.test(t))).toBe(false);
  });

  it('stood: nothing for a place that stood throughout', () => {
    expect(stood(undefined)).toBe('');
    expect(stood([[-1000, null]])).toBe('');
    expect(stood([[-1200, 500]])).toBe('Stood until about 500 CE.');
    expect(stood([[-300, null]])).toBe('Stood from about 300 BCE.');
    expect(stood([[-300, -200], [460, 500]])).toBe('Stood from about 300 to 200 BCE, and again from 460 to 500 CE.');
  });

  it('beneventum: its names either side of 268 BCE, and why', () => {
    const before = place('beneventum', -280);
    expect(before.title).toBe('Maleventum');
    expect(texts(before)).toContain('Later Beneventum (268 BCE)');
    expect(texts(before)).toContain('Renamed by its Latin colonists, for luck.');
    const after = place('beneventum', 100);
    expect(after.title).toBe('Beneventum');
    expect(texts(after)).toContain('Earlier Maleventum');
    expect(texts(after)).toContain('Renamed by its Latin colonists, for luck.');
  });

  it('jerusalem in 200 CE', () => {
    const c = place('jerusalem', 200);
    expect(c.title).toBe('Aelia Capitolina');
    expect(texts(c)).toContain('Earlier Jerusalem');
    expect(texts(c)).toContain('Later Jerusalem (335 CE)');
    expect(texts(c)).toContain('Hadrian refounded it as a Roman colony, named for his own family and for Jupiter of the Capitol.');
  });

  it('the reason for a name only in full; the note whole, one sentence, or none', () => {
    expect(texts(place('beneventum', 100, 'short'))).not.toContain('Renamed by its Latin colonists, for luck.');
    const note = (c: Card) => c.lines.find((l) => l.tone === 'note')?.text;
    expect(note(place('capua', -312))).toBe(world.placeById('capua')!.note);
    expect(note(place('capua', -312, 'short'))).toBe('The great city of Campania, second only to Rome in Italy.');
    expect(note(place('capua', -312, 'bare'))).toBeUndefined();
  });

  it('never names who held a place, in any checkpoint year', () => {
    const years = [-216, -200, -145, -50, 12, 116, 118, 268, 280, 380, 476, 540];
    const holder = /^(Held|Ruled|Under )|^In -?\d|^In \d+ (BCE|CE)/;
    for (const y of years)
      for (const pl of world.data.places)
        for (const fit of ['full', 'short', 'bare'] as const) {
          const c = place(pl.id, y, fit);
          // the authored notes are the place's own story and may well start "In 2003 ..." (pnubs)
          // or "Under Roman protection ..." (the reason Dyrrhachium's name changed); the lines
          // the card makes for itself are the ones that must never name a holder
          const authored = new Set(pl.names.map((n) => (n.note ? n.note.charAt(0).toUpperCase() + n.note.slice(1) : '')).map((s) => s.replace(/([^.!?])$/, '$1.')));
          for (const t of c.lines.filter((l) => l.tone !== 'note' && !authored.has(l.text)).map((l) => l.text)) expect(holder.test(t), `${pl.id} ${y}: ${t}`).toBe(false);
        }
  });

  it('is said as one run of sentences', () => {
    expect(cardSaid(place('capua', -312))).toMatch(/^On the globe: Capua\. A city\. Stood from about 900 BCE\. Today Santa Maria Capua Vetere, Italy\. /);
    expect(cardSaid(zone('britannia'))).toMatch(/^On the globe: Britannia\. Great Britain\. Heard of by about 325 BCE\. /);
  });

  it('an unknown id gives null', () => {
    expect(cardFor({ kind: 'place', id: 'atlantis' }, world, 0)).toBeNull();
    expect(cardFor({ kind: 'zone', id: 'atlantis' }, world, 0)).toBeNull();
  });
});
