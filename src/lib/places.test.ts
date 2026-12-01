// places named in the reading: what links, what never does, and the cap. the corpus run reads
// every event the way the reader shows it in Full (the headline with the event's own places, then
// each paragraph with those and the cities the corpus build found, sharing one `seen`). PLACES_REPORT=<file> writes every link made there, for a person to read for false
// matches; add PLACES_CONTEXT=1 for the words around each one

import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Inline from '../components/Inline';
import { FULL_EVENTS } from '../data/events/full';
import { EVENTS, eventIndexById } from '../data/events';
import { buildControlTimeline } from './resolveControl';
import { MAX_PLACE_LINKS, placesFor, placesInBody, wholeWords, type Place, type PlaceLinks } from './places';
import { PROSE_ERAS, importProse } from '../data/events/generated/prose-index.gen';
import type { CityLink } from '../data/events/full';
import type { RomeEvent } from '../types';

// the text as a browser with a globe reads it (node has no webgl); one test takes the globe away
const gl = vi.hoisted(() => ({ webgl2: true }));
vi.mock('../globe/support', () => ({ webgl2Available: () => gl.webgl2 }));

const timeline = buildControlTimeline(EVENTS);
// the corpus runs take under a second alone, and many times that on a machine running other work
const HEAVY = 60_000;
const noop = () => {};
// the app's types have no node in them; the report is the only thing here that needs it
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

const links = (list: Place[]): PlaceLinks => ({ list, seen: new Set(), onPick: noop });
const at: [number, number] = [0, 0];
const html = (text: string, l: PlaceLinks) => renderToStaticMarkup(createElement(Inline, { text, places: l }));
const decode = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const linked = (markup: string) => [...markup.matchAll(/<button type="button" class="place-link[^"]*"[^>]*>([^<]*)<\/button>/g)].map((m) => decode(m[1]));

// each link with the 40 characters either side of it, for the report. the links are marked in the
// plain text first, so one close behind another still gets its own line, and no markup shows
function contexts(markup: string): string[] {
  const flat = decode(markup.replace(/<button[^>]*>([^<]*)<\/button>/g, '\u0001$1\u0002').replace(/<[^>]+>/g, ''));
  const words = (from: number, to: number) => flat.slice(Math.max(0, from), to).replace(/[\u0001\u0002]/g, '');
  return [...flat.matchAll(/\u0001([^\u0002]*)\u0002/g)].map((m) => {
    const end = m.index + m[0].length;
    return `    ${m[1]}  …${words(m.index - 40, m.index)}[${m[1]}]${words(end, end + 40)}…`;
  });
}

// the cities each body links, as the build wrote them into the prose chunks
const cities: Record<string, CityLink[] | undefined> = {};
beforeAll(async () => {
  for (const era of PROSE_ERAS) for (const [id, prose] of Object.entries((await importProse(era)).default)) cities[id] = prose.cities;
  // ten chunks to transform: slow on a busy machine
}, 120_000);

// the reader in Full: headline first with the event's own places, then the body with those and
// its cities, one shared set of links. `l.list` is the body's, which holds the headline's
function readEvent(e: RomeEvent) {
  const i = eventIndexById(e.id);
  const diff = timeline.diffAt(i);
  const head = links(placesFor(e, diff));
  const l = { ...head, list: placesInBody(e, diff, cities[e.id]) };
  const texts = [e.headline, ...e.body.split(/\n\s*\n/).filter(Boolean)];
  return { l, texts, markup: texts.map((t, k) => html(t, k === 0 ? head : l)) };
}

describe('places in the text', () => {
  it('links the first mention of a place, whole words only', () => {
    const l = links([{ name: 'Apulia', at }, { name: 'Rome', at }]);
    const out = html('Romans marched from Rome to Apulia, and Apulia burned while Rome watched.', l);
    expect(linked(out)).toEqual(['Rome', 'Apulia']);
    expect(out.startsWith('Romans marched from <span class="whitespace-nowrap"><button')).toBe(true);
  });

  it('holds a link on its line with the rest of its word', () => {
    // a button is an inline block, and a line could break between it and its comma
    const l = links(['Lake Trasimene', 'Rome', 'Bithynia', 'Pontus'].map((name) => ({ name, at })));
    const out = html('An army dies above Lake Trasimene, and Rome’s allies (Bithynia-Pontus) wait.', l);
    expect(out).toMatch(/above <span class="whitespace-nowrap"><button[^>]*>Lake Trasimene<\/button>,<\/span> and /);
    expect(out).toMatch(/and <span class="whitespace-nowrap"><button[^>]*>Rome<\/button>’s<\/span> allies/);
    // two links in one word, held whole
    expect(out).toMatch(/allies <span class="whitespace-nowrap">\(<button[^>]*>Bithynia<\/button>-<button[^>]*>Pontus<\/button>\)<\/span> wait\.$/);
    // with nothing touching it a link is held all the same, so the button the keyboard is on
    // stays itself when the next event puts a comma after the same place
    expect(html('From Rome to Ostia.', links([{ name: 'Rome', at }]))).toMatch(/^From <span class="whitespace-nowrap"><button[^>]*>Rome<\/button><\/span> to Ostia\.$/);
    // a link that opens the text stays the paragraph's own child, for its raised first letter
    expect(html('Numidia, the Berber kingdom.', links([{ name: 'Numidia', at }]))).toMatch(/^<button[^>]*>Numidia<\/button>, the Berber/);
  });

  it('never links inside *emphasis*', () => {
    const l = links([{ name: 'Germania', at }]);
    const out = html('Tacitus wrote the *Germania* about Germania.', l);
    expect(out).toContain('<em>Germania</em>');
    expect(linked(out)).toEqual(['Germania']);
    expect(out).not.toMatch(/<em>[^<]*<button/);
  });

  it('prefers the longest name, and leaves a longer name that means somewhere else alone', () => {
    const l = links([{ name: 'Asia', at, region: 'asia' }]);
    expect(linked(html('Rome organized western Asia Minor as the province of Asia.', l))).toEqual(['Asia']);
    const g = links([
      { name: 'Gaul', at, region: 'gallia-narbonensis' },
      { name: 'Cisalpine Gaul', at, region: 'cisalpina' },
    ]);
    expect(linked(html('From Cisalpine Gaul he crossed into Gaul.', g))).toEqual(['Cisalpine Gaul', 'Gaul']);
    const c = links([{ name: 'Carthage', at }]);
    expect(linked(html('Hasdrubal built New Carthage; Carthage paid.', c))).toEqual(['Carthage']);
  });

  it('counts two names for one region as one place', () => {
    const l = links([
      { name: 'Sicilia', at, region: 'sicilia' },
      { name: 'Sicily', at, region: 'sicilia' },
    ]);
    expect(linked(html('Sicily became the province of Sicilia.', l))).toEqual(['Sicily']);
  });

  it('matches either apostrophe', () => {
    const l = links([{ name: "Hadrian's Wall", at }]);
    expect(linked(html('north of Hadrian’s Wall', l))).toEqual(['Hadrian’s Wall']);
  });

  it(`stops at ${MAX_PLACE_LINKS} links across the headline and the body`, () => {
    const names = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
    const l = links(names.map((name) => ({ name, at })));
    const a = linked(html('Alpha, Beta and Gamma.', l));
    const b = linked(html('Alpha again, then Delta, Epsilon, Zeta, Eta and Theta.', l));
    expect(a).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(b).toEqual(['Delta', 'Epsilon', 'Zeta']);
    expect(l.seen.size).toBe(MAX_PLACE_LINKS);
  });

  it('links the same words when React renders the same text twice', () => {
    const l = links([{ name: 'Capua', at }, { name: 'Nola', at }]);
    const first = html('Capua opened its gates; Nola did not, and Capua paid for it.', l);
    expect(html('Capua opened its gates; Nola did not, and Capua paid for it.', l)).toBe(first);
    expect(linked(first)).toEqual(['Capua', 'Nola']);
    expect(linked(html('Later, Capua.', l))).toEqual([]);
  });

  it('names a marker for its place, not the whole label', () => {
    const e = {
      ...EVENTS[0],
      id: 'test-markers',
      markers: [
        { type: 'siege', label: 'Siege of Veii', at },
        { type: 'battle', label: 'Battle of the Allia', at },
        { type: 'political', label: 'Carthage falls', at },
        { type: 'battle', label: 'Arausio, 105 BCE', at },
        { type: 'battle', label: 'Samarra — Julian mortally wounded', at },
        { type: 'founding', label: "Hadrian's Wall", at },
      ],
      spatialFocus: [],
    } as RomeEvent;
    expect(placesFor(e, []).map((p) => p.name)).toEqual(['Veii', 'Allia', 'Carthage', 'Arausio', 'Samarra', "Hadrian's Wall"]);
  });

  it('marks a link that opens the text, so a raised first letter can reach it', () => {
    const l = links([{ name: 'Numidia', at }, { name: 'Cirta', at }]);
    const out = html('Numidia, the Berber kingdom, had Cirta for its capital.', l);
    expect(out).toMatch(/^<button type="button" class="place-link place-link-lead"[^>]*>Numidia</);
    expect(out).toMatch(/class="place-link"[^>]*>Cirta</);
    // after emphasis the text no longer opens on the place
    expect(html('*Roma* Numidia', links([{ name: 'Numidia', at }]))).not.toContain('place-link-lead');
  });

  it('sends a shared name where the event means it', () => {
    const target = (id: string, name: string) => {
      const { l, markup } = readEvent(FULL_EVENTS[eventIndexById(id)]);
      expect(markup.flatMap(linked), id).toContain(name);
      return l.list.find((p) => p.name === name)?.region;
    };
    // across the strait from Spain, not the Algerian coast
    expect(target('vandals-africa-429ce', 'Mauretania')).toBe('mauretania-tingitana');
    // the whole diocese, not Baetica in the far south
    expect(target('vandals-spain-409ce', 'Spain')).toBe('hispania-interior');
  });

  it('calls a region what the globe calls it that year, and what the prose calls it', () => {
    const cannae = FULL_EVENTS[eventIndexById('cannae-216bce')];
    const names = placesFor(cannae, timeline.diffAt(eventIndexById('cannae-216bce'))).map((p) => p.name);
    expect(names).toContain('Cannae');
    expect(names).toContain('Apulia');
    // Cisalpine Gaul is Northern Italy from 42 BCE
    const i = EVENTS.findIndex((e) => e.year >= -40 && (e.spatialFocus?.includes('cisalpina') || timeline.diffAt(EVENTS.indexOf(e)).some((c) => c.region === 'cisalpina')));
    if (i >= 0) expect(placesFor(EVENTS[i], timeline.diffAt(i)).map((p) => p.name)).toContain('Northern Italy');
  });

  it('adds the cities to the body after the event’s own places, the same array for the same inputs', () => {
    const i = eventIndexById('via-appia-312bce');
    const e = EVENTS[i];
    const diff = timeline.diffAt(i);
    const own = placesFor(e, diff);
    expect(placesInBody(e, diff, undefined)).toBe(own);
    expect(placesInBody(e, diff, [])).toBe(own);
    const rows = cities[e.id]!;
    const body = placesInBody(e, diff, rows);
    expect(placesInBody(e, diff, rows)).toBe(body);
    expect(body.slice(0, own.length)).toEqual(own);
    expect(body.slice(own.length).map((p) => p.name)).toEqual(rows.filter((r) => !r.with).map((r) => r.name));
    expect(body.slice(own.length, own.length + 2)).toEqual([
      { name: 'Capua', at: [14.25, 41.08] },
      { name: 'Brundisium', at: rows[1].at },
    ]);
    // a marker's row adds no link: its name is the marker's already
    const carthage = eventIndexById('carthage-corinth-146bce');
    const marked = cities['carthage-corinth-146bce']!;
    expect(marked.filter((r) => r.with).map((r) => r.name)).toEqual(expect.arrayContaining(['Carthage', 'Corinth']));
    expect(placesInBody(EVENTS[carthage], timeline.diffAt(carthage), marked).filter((p) => p.name === 'Carthage')).toHaveLength(1);
  });

  it('links nothing where there is no globe to turn', async () => {
    // without WebGL2 the flat map stands in. the answer is kept for the page, so a fresh copy of
    // the module asks again
    gl.webgl2 = false;
    try {
      vi.resetModules();
      const fresh = await import('./places');
      const i = eventIndexById('cannae-216bce');
      const list = fresh.placesFor(EVENTS[i], timeline.diffAt(i));
      expect(list).toEqual([]);
      // nor the cities in the body
      const appia = eventIndexById('via-appia-312bce');
      expect(cities['via-appia-312bce']?.length).toBeGreaterThan(0);
      expect(fresh.placesInBody(EVENTS[appia], timeline.diffAt(appia), cities['via-appia-312bce'])).toEqual([]);
      const markup = html(`${FULL_EVENTS[i].headline}\n\n${FULL_EVENTS[i].body}`, links(list));
      expect(linked(markup)).toEqual([]);
      expect(markup).toContain('Apulia');
    } finally {
      gl.webgl2 = true;
    }
  });

  it('keeps to the rules over the whole corpus', async () => {
    const report: string[] = [];
    let total = 0;
    let linkedEvents = 0;
    for (const e of FULL_EVENTS) {
      const { l, texts, markup } = readEvent(e);
      const found = markup.flatMap(linked);
      total += found.length;
      expect(found.length, e.id).toBeLessThanOrEqual(MAX_PLACE_LINKS);
      expect(l.seen.size, e.id).toBe(found.length);
      // every link is a place the event knows, and no place is linked twice
      const byName = new Map(l.list.map((p) => [p.name.replace(/’/g, "'"), p]));
      const keys = found.map((n) => {
        const p = byName.get(n.replace(/’/g, "'"));
        expect(p, `${e.id}: ${n}`).toBeDefined();
        return p!.region ?? p!.name;
      });
      expect(new Set(keys).size, e.id).toBe(keys.length);
      markup.forEach((m, k) => {
        // nothing inside emphasis, and every link a whole word of its own text
        expect(m, e.id).not.toMatch(/<em>[^<]*<button/);
        for (const hit of m.matchAll(/(.)?<button type="button" class="place-link[^"]*"[^>]*>[^<]*<\/button>(.)?/g)) {
          expect(hit[1] ?? ' ', `${e.id} #${k}`).not.toMatch(/[\p{L}\p{N}]/u);
          expect(hit[2] ?? ' ', `${e.id} #${k}`).not.toMatch(/[\p{L}\p{N}]/u);
        }
        // each held on its line with the rest of its word and nothing more, but one that opens
        // the text
        let held = 0;
        for (const word of m.matchAll(/(.)?<span class="whitespace-nowrap">((?:[^<\s]*<button[^>]*>[^<]*<\/button>)+[^<\s]*)<\/span>(.)?/g)) {
          expect(word[1] ?? ' ', `${e.id} #${k}`).toMatch(/[\s>]/);
          expect(word[3] ?? ' ', `${e.id} #${k}`).toMatch(/[\s<]/);
          held += word[2].split('<button').length - 1;
        }
        expect(held + (m.startsWith('<button') ? 1 : 0), `${e.id} #${k}`).toBe(linked(m).length);
        // and the text reads the same with or without its links
        expect(decode(m.replace(/<[^>]+>/g, '')), e.id).toBe(texts[k].replace(/(?<![*\w])\*([^*\n]+)\*(?![*\w])/g, '$1'));
      });
      // every city the build promised the body is a link there, once
      for (const c of cities[e.id] ?? []) {
        if (!c.with) expect(found.filter((n) => n === c.name).length, `${e.id}: ${c.name}`).toBe(1);
      }
      if (found.length) {
        linkedEvents++;
        report.push(`${e.id}: ${found.join(', ')}`);
      }
      if (env.PLACES_CONTEXT) {
        // a line for every link, or the report would quietly skip some
        const lines = markup.flatMap(contexts);
        expect(lines.length, e.id).toBe(found.length);
        report.push(...lines);
      }
    }
    expect(total).toBeGreaterThan(150);
    if (env.PLACES_REPORT) {
      const fs = 'node:fs';
      const { writeFileSync } = (await import(/* @vite-ignore */ fs)) as { writeFileSync: (path: string, text: string) => void };
      writeFileSync(env.PLACES_REPORT, `${total} links in ${linkedEvents} events\n${report.join('\n')}\n`);
    }
  }, HEAVY);
});

// the matcher used to look behind a name for a letter or a digit. Safari before 16.4 cannot
// compile that, so the check moved into code (wholeWords). node runs both: the same names in the
// same places, over the corpus and over names and texts made to be awkward
describe('whole words without a lookbehind', () => {
  const escape = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const after = '(?![\\p{L}\\p{N}])';
  const spots = (hits: Iterable<RegExpExecArray>) => [...hits].map((h) => `${h.index}:${h[0]}`);
  // the two patterns for a list of names, made once a list: these classes are slow to compile
  const both = (names: string[]) => {
    const alt = names.map(escape).join('|');
    const now = new RegExp(`(?:${alt})${after}`, 'gu');
    const old = new RegExp(`(?<![\\p{L}\\p{N}])(?:${alt})${after}`, 'gu');
    return (text: string) => ({ now: spots(wholeWords(now, text)), old: spots(text.matchAll(old)) });
  };

  it('finds the same names in every text of the corpus', () => {
    let found = 0;
    for (const e of FULL_EVENTS) {
      const { l, texts } = readEvent(e);
      if (!l.list.length) continue;
      const names = [...l.list.map((p) => p.name), 'Asia Minor', 'New Carthage'].sort((a, b) => b.length - a.length);
      const read = both(names);
      for (const t of texts) {
        const { now, old } = read(t);
        expect(now, e.id).toEqual(old);
        found += now.length;
      }
    }
    // every mention, linked or not: about twice the links
    expect(found).toBeGreaterThan(300);
  }, HEAVY);

  it('finds the same names in 2,000 awkward texts', () => {
    // mulberry32, seeded: the same cases every run
    let seed = 20261201;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
    const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
    // letters, a digit, an accent on its own, letters and a face outside the basic plane, half
    // of one, and the punctuation a name can start or end with
    const plane = ['a', 'b', 'A', '7', 'é', '\u0301', ' ', ' ', '(', ')', '-', '.', "'", ','];
    const beyond = [...plane, '\u{1d400}', '\u{1f600}'];
    const halves = [...beyond, '\ud835', '\udc00'];
    const word = (atoms: string[], min: number, max: number) => Array.from({ length: min + Math.floor(rnd() * (max - min + 1)) }, () => pick(atoms)).join('');
    // three bugs planted one at a time (one code unit looked at before a name, a step of one
    // code unit past a character outside the plane, digits not counted as inside a word) were
    // caught by the second list or sooner (the step one never finishes). 20,000 texts outran the
    // time limit on a busy machine
    for (let i = 0; i < 50; i++) {
      // one list in four keeps to the basic plane and may have a name of nothing at all. V8's
      // lookbehind tries a match in the middle of a character outside the plane, where the
      // standard says no match starts, so a name of nothing or of half a character is found
      // there by the old pattern in node and by nothing else. a place has a name, and a whole one
      const flat = i % 4 === 0;
      const names = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => word(flat ? plane : beyond, flat ? 0 : 1, 3)).sort((a, b) => b.length - a.length);
      const read = both(names);
      for (let k = 0; k < 40; k++) {
        let text = '';
        for (let n = Math.floor(rnd() * 8); n > 0; n--) text += rnd() < 0.6 ? pick(names) : word(flat ? plane : halves, 0, 2);
        const { now, old } = read(text);
        if (now.join('|') !== old.join('|')) expect(now, JSON.stringify({ names, text })).toEqual(old);
      }
    }
  }, HEAVY);

  it('starts from the top of the text each time, whatever the last search left behind', () => {
    const re = new RegExp(`(?:Rome)${after}`, 'gu');
    expect(spots(wholeWords(re, 'Rome and Rome'))).toEqual(['0:Rome', '9:Rome']);
    re.lastIndex = 7;
    expect(spots(wholeWords(re, 'Rome and Rome'))).toEqual(['0:Rome', '9:Rome']);
  });
});
