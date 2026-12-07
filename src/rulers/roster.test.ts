// the roster is data people will quote: every ruler has to be well formed, linked to things that
// exist, honest about its figures and written in the app's voice (docs/content/VOICE.md)

import { describe, expect, it } from 'vitest';
import { EVENTS, eventIndexById } from '../data/events';
import { MOVED } from '../data/events/moved';
import { WORLD_MODULES } from '../data/world/regions';
import type { StyleId } from '../stage/script';
import { ROSTER } from './roster';
import type { Ruler } from './types';

// every look a story can take; the check below fails to compile if script.ts adds one
const STYLE_IDS = [
  'cinema',
  'vase-black',
  'vase-red',
  'relief',
  'mosaic',
  'gold-mosaic',
  'fresco',
  'coin',
  'papyrus',
  'ink',
  'theatre',
  'shadow',
  'blueprint',
  'stone',
  'woodcut',
] as const satisfies readonly StyleId[];
const everyStyle: Exclude<StyleId, (typeof STYLE_IDS)[number]> extends never ? true : false = true;

// the spec's table (.claude/handoff/rulers/SPEC.md, "Styles" and "Lengths"): the 34 stories
const STORIES: Readonly<Record<string, readonly [number, StyleId]>> = {
  romulus: [3.5, 'shadow'],
  numa: [3, 'relief'],
  'tarquin-the-proud': [3.5, 'fresco'],
  'philip-ii': [3.5, 'coin'],
  alexander: [11.5, 'vase-red'],
  pyrrhus: [4, 'vase-black'],
  sulla: [3.5, 'woodcut'],
  cleopatra: [4.5, 'papyrus'],
  'julius-caesar': [6, 'cinema'],
  augustus: [5, 'stone'],
  tiberius: [3.5, 'shadow'],
  caligula: [4, 'theatre'],
  claudius: [4, 'ink'],
  nero: [4.5, 'fresco'],
  vespasian: [3.5, 'coin'],
  titus: [3.5, 'cinema'],
  domitian: [3.5, 'woodcut'],
  trajan: [5, 'relief'],
  hadrian: [4, 'blueprint'],
  'marcus-aurelius': [4, 'ink'],
  commodus: [4, 'mosaic'],
  'septimius-severus': [3.5, 'fresco'],
  caracalla: [3.5, 'stone'],
  elagabalus: [3.5, 'theatre'],
  valerian: [3, 'relief'],
  aurelian: [4, 'coin'],
  diocletian: [4, 'blueprint'],
  'constantine-i': [5, 'cinema'],
  julian: [3.5, 'papyrus'],
  'theodosius-i': [3.5, 'stone'],
  honorius: [3.5, 'woodcut'],
  'romulus-augustulus': [2.5, 'shadow'],
  'justinian-i': [4.5, 'gold-mosaic'],
  'constantine-xi': [4, 'cinema'],
};

// the years each era may hold
const ERA_YEARS: Readonly<Record<Ruler['era'], readonly [number, number]>> = {
  kings: [-760, -509],
  greeks: [-400, -30],
  republic: [-100, -44],
  principate: [-27, 235],
  crisis: [235, 285],
  late: [284, 395],
  west: [395, 480],
  east: [395, 1453],
};

// VOICE.md's tells, as scripts/prose-audit.mjs counts them
const BANNED = [
  'pivotal',
  'crucial',
  'seismic',
  'watershed',
  'profound',
  'testament',
  'tapestry',
  'landscape',
  'delve',
  'navigate',
  'underscore',
  'realm',
  'poised',
  'forever changed',
  'would go on to',
  'the stage was set',
  'little did',
  'it is worth noting',
  "it's worth noting",
  'notably',
  'indeed',
  'ultimately',
  'in short',
];

// small words that are never capitalised inside a phrase in sentence case
const SMALL = /^(And|Or|But|Of|The|A|An|To|In|On|At|By|For|From|With|His|Her|Their|Who|Was|Were|Is)$/;

function sentences(text: string): string[] {
  return text.split(/[.!?;:](?:\s+|$)/).filter((s) => s.trim());
}

/** every piece of prose in an entry, labelled for the failure message */
function texts(r: Ruler): [string, string][] {
  const out: [string, string][] = [
    ['name', r.name],
    ['role', r.role],
    ['realm', r.realm],
    ['came', r.came],
    ['ended', r.ended.line],
    ['line', r.line],
  ];
  if (r.full) out.push(['full', r.full]);
  if (r.span) out.push(['span', r.span]);
  if (r.card) out.push(['card', r.card]);
  if (r.land) out.push(['land.note', r.land.note], ['land.basis', r.land.basis]);
  if (r.deaths) out.push(['deaths.counts', r.deaths.counts], ['deaths.source', r.deaths.source], ['deaths.modern', r.deaths.modern]);
  for (const w of r.with ?? []) out.push(['with', w]);
  return out;
}

describe('the roster', () => {
  it('has about 95 rulers, each id unique, kebab-case and free of years', () => {
    expect(ROSTER.length).toBeGreaterThanOrEqual(90);
    expect(ROSTER.length).toBeLessThanOrEqual(100);
    const ids = ROSTER.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      // letters only: a year or a counter in an address would look temporary
      expect(id, id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(id.length, id).toBeLessThanOrEqual(32);
    }
  });

  it('never shares an address with an event', () => {
    const taken = new Set([...EVENTS.map((e) => e.id), ...Object.keys(MOVED)]);
    for (const r of ROSTER) expect(taken.has(r.id), r.id).toBe(false);
  });

  it('runs in time order, with real years', () => {
    for (const [i, r] of ROSTER.entries()) {
      expect(r.from, r.id).not.toBe(0);
      expect(r.to, r.id).not.toBe(0);
      expect(Number.isInteger(r.from) && Number.isInteger(r.to), r.id).toBe(true);
      expect(r.from, r.id).toBeLessThanOrEqual(r.to);
      expect(r.from, r.id).toBeGreaterThanOrEqual(-760);
      expect(r.to, r.id).toBeLessThanOrEqual(1453);
      if (i > 0) expect(r.from, `${r.id} after ${ROSTER[i - 1].id}`).toBeGreaterThanOrEqual(ROSTER[i - 1].from);
    }
  });

  it('puts every ruler in an era that fits the years', () => {
    for (const r of ROSTER) {
      const [lo, hi] = ERA_YEARS[r.era];
      expect(r.from, `${r.id} (${r.era})`).toBeGreaterThanOrEqual(lo);
      expect(r.to, `${r.id} (${r.era})`).toBeLessThanOrEqual(hi);
    }
  });

  it('marks the kings, and only the kings, as legend', () => {
    for (const r of ROSTER) expect(r.legend === true, r.id).toBe(r.era === 'kings');
    expect(ROSTER.filter((r) => r.era === 'kings')).toHaveLength(7);
  });

  it('gives a reign that sits inside one year a span to say how long', () => {
    for (const r of ROSTER) if (r.from === r.to) expect(r.span, r.id).toBeTruthy();
  });
});

describe('featured and grey', () => {
  it('features exactly the 34 rulers of the spec, each with its length and look', () => {
    const feat = ROSTER.filter((r) => r.tier === 'featured');
    expect(feat.map((r) => r.id).sort()).toEqual(Object.keys(STORIES).sort());
    expect(everyStyle).toBe(true);
    for (const r of feat) {
      const [minutes, style] = STORIES[r.id];
      expect(r.story, r.id).toEqual({ minutes, style });
      expect(STYLE_IDS as readonly string[], r.id).toContain(r.story?.style);
    }
  });

  it('never gives two featured neighbours in time the same look', () => {
    const feat = ROSTER.filter((r) => r.tier === 'featured');
    for (let i = 1; i < feat.length; i++) {
      expect(feat[i].story?.style, `${feat[i - 1].id} then ${feat[i].id}`).not.toBe(feat[i - 1].story?.style);
    }
  });

  it('gives every featured ruler both measures and no card', () => {
    for (const r of ROSTER.filter((x) => x.tier === 'featured')) {
      expect(r.land, r.id).toBeTruthy();
      expect(r.deaths, r.id).toBeTruthy();
      expect(r.card, r.id).toBeUndefined();
    }
  });

  it('gives every grey ruler a card of two or three sentences and no story', () => {
    for (const r of ROSTER.filter((x) => x.tier === 'grey')) {
      expect(r.story, r.id).toBeUndefined();
      expect(r.card, r.id).toBeTruthy();
      const n = (r.card ?? '').match(/[.!?](\s|$)/g)?.length ?? 0;
      expect(n, `${r.id}: ${r.card}`).toBeGreaterThanOrEqual(2);
      expect(n, `${r.id}: ${r.card}`).toBeLessThanOrEqual(3);
    }
  });

  it('folds partners in by name, never a ruler who has a row of their own', () => {
    const names = new Set(ROSTER.map((r) => r.name));
    for (const r of ROSTER) for (const w of r.with ?? []) expect(names.has(w), `${r.id}: ${w}`).toBe(false);
  });
});

describe('links', () => {
  it('links only events that exist, in corpus order', () => {
    for (const r of ROSTER) {
      expect(new Set(r.events).size, r.id).toBe(r.events.length);
      let last = -1;
      for (const e of r.events) {
        const i = eventIndexById(e);
        expect(i, `${r.id}: ${e}`).toBeGreaterThanOrEqual(0);
        expect(i, `${r.id}: ${e} out of order`).toBeGreaterThan(last);
        last = i;
      }
    }
  });

  it('gives the Greeks a world polity that stood in their reign', () => {
    const polities = new Map(Object.values(WORLD_MODULES).flatMap((m) => m.polities.map((p) => [p.id, p] as const)));
    for (const r of ROSTER) {
      if (r.era === 'greeks') expect(r.polity, r.id).toBeTruthy();
      if (!r.polity) continue;
      const p = polities.get(r.polity);
      expect(p, `${r.id}: ${r.polity}`).toBeTruthy();
      const stood = p?.phases.some((ph) => ph.from <= r.to && ph.to >= r.from);
      expect(stood, `${r.id}: ${r.polity} in ${r.from} to ${r.to}`).toBe(true);
    }
  });
});

describe('the measures', () => {
  it('gives every death figure what it counts, its source and the modern view', () => {
    for (const r of ROSTER) {
      const d = r.deaths;
      if (!d) continue;
      expect(d.counts.trim(), r.id).not.toBe('');
      expect(d.source.trim(), r.id).not.toBe('');
      expect(d.modern.trim(), r.id).not.toBe('');
      expect(['reign', 'before', 'both'], r.id).toContain(d.when);
      if (d.figure !== null) {
        expect(Number.isInteger(d.figure) && d.figure >= 0, r.id).toBe(true);
        if (d.low !== undefined) expect(d.low, r.id).toBeLessThanOrEqual(d.figure);
        if (d.high !== undefined) expect(d.high, r.id).toBeGreaterThanOrEqual(d.figure);
      } else {
        // a range with no headline would be a figure in disguise
        expect(d.low === undefined && d.high === undefined, r.id).toBe(true);
      }
    }
  });

  it('gives every land figure a note and a basis', () => {
    for (const r of ROSTER) {
      const l = r.land;
      if (!l) continue;
      expect(l.note.trim(), r.id).not.toBe('');
      expect(l.basis.trim(), r.id).not.toBe('');
      for (const v of [l.gained, l.lost, l.regained]) {
        if (v === null || v === undefined) continue;
        expect(Number.isInteger(v) && v >= 0, `${r.id}: ${v}`).toBe(true);
      }
    }
  });

  it('keeps a legend king out of the land ranking, Numa\'s tradition of peace aside', () => {
    for (const r of ROSTER.filter((x) => x.legend && x.id !== 'numa')) expect(r.land?.gained ?? null, r.id).toBeNull();
  });

  it('never adds the siege of Jerusalem to Titus as his own reign', () => {
    const titus = ROSTER.find((r) => r.id === 'titus');
    expect(titus?.deaths?.when).toBe('before');
  });
});

describe('the voice', () => {
  it('writes every field plainly: no dashes, no tells, no foreign scripts, no markup', () => {
    for (const r of ROSTER) {
      for (const [field, t] of texts(r)) {
        const where = `${r.id}.${field}: ${t}`;
        expect(t, where).toBe(t.trim());
        expect(t, where).not.toMatch(/[\u2014\u2013]/);
        expect(t, where).not.toMatch(/[\u0370-\u03ff\u1f00-\u1fff]/);
        expect(t, where).not.toMatch(/[<>]|\s{2}/);
        const low = t.toLowerCase();
        for (const b of BANNED) expect(new RegExp(`\\b${b}\\b`).test(low), `${where} (${b})`).toBe(false);
        expect(low, where).not.toContain('kill count');
        expect(low, where).not.toContain('byzantine');
        // the antithesis formula, as prose-audit.mjs finds it
        expect(t, where).not.toMatch(/\b(?:not|never)\b[^.;:]{1,90}[;,]\s*(?:but|it was|it is|it's|they were)\b/i);
        expect(t, where).not.toMatch(/\b(?:wasn't|isn't|weren't|didn't)\b[^.;]{1,70};\s*it\b/i);
      }
    }
  });

  it('writes in sentence case', () => {
    for (const r of ROSTER) {
      expect(r.role, r.id).toMatch(/^[a-z]/);
      for (const [field, t] of texts(r)) {
        if (field === 'role' || field === 'realm' || field === 'span') continue;
        expect(t, `${r.id}.${field}`).toMatch(/^[A-Z0-9"]/);
        // a citation keeps a work's own title ('On the Caesars')
        if (field === 'deaths.source') continue;
        for (const s of sentences(t)) {
          const words = s.trim().split(/\s+/).slice(1);
          for (const w of words) expect(SMALL.test(w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '')), `${r.id}.${field}: "${w}" in ${s}`).toBe(false);
        }
      }
    }
  });

  it('keeps the list line short and unpunctuated, and the rest in whole sentences', () => {
    for (const r of ROSTER) {
      expect(r.line.length, `${r.id}: ${r.line}`).toBeLessThan(90);
      expect(r.line, r.id).not.toMatch(/[.]$/);
      for (const t of [r.came, r.ended.line, r.card ?? 'Fine.']) expect(t, r.id).toMatch(/[.]$/);
      // how they came to power, in a sentence
      expect(r.came.match(/[.!?](\s|$)/g)?.length, `${r.id}: ${r.came}`).toBe(1);
      expect(r.ended.line.match(/[.!?](\s|$)/g)?.length ?? 0, r.id).toBeLessThanOrEqual(2);
    }
  });
});
