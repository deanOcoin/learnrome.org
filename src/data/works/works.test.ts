import { describe, expect, it } from 'vitest';
import world from '../world/generated/world.gen.json';
import { EVENTS } from '../events';
import { km } from '../../lib/placeCandidates';
import { WORKS, type At, type LineWork, type SiteWork, type Stretch } from './index';

const lines = WORKS.filter((w): w is LineWork => w.kind !== 'site');
const sites = WORKS.filter((w): w is SiteWork => w.kind === 'site');
const stretches = lines.flatMap((w) => w.stretches.map((s, i): [string, Stretch, LineWork] => [`${w.id}[${i}]`, s, w]));
const points: [string, At][] = [...stretches.flatMap(([id, s]) => s.path.map((p, i): [string, At] => [`${id}.${i}`, p])), ...sites.map((s): [string, At] => [s.id, s.at])];

// the story's years: nothing before its first entry, and the epilogue's last
const FIRST = -1000;
const LAST = 1453;
const year = (y: number) => Number.isInteger(y) && y !== 0 && y >= FIRST && y <= LAST;

// the longest a straight line between two waypoints may run, km: a road's stations stand a few
// days apart at most, a caravan's stages further, and a ship's course is whatever the sea allows
const LEG_KM = { road: 190, wall: 190, route: 650, sea: 2600 };

describe('the works', () => {
  it('are there, each under an id of its own', () => {
    expect(WORKS.length).toBeGreaterThan(60);
    const ids = WORKS.map((w) => w.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(ids.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual([]);
    const names = WORKS.map((w) => w.name);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it('are dated inside the story, with no year 0 and no end before a beginning', () => {
    const bad: string[] = [];
    for (const [id, s] of stretches) if (!year(s.from) || (s.to != null && (!year(s.to) || s.to < s.from))) bad.push(id);
    // a site may be far older than the story: the Great Pyramid was ancient to Herodotus
    for (const s of sites) if (!Number.isInteger(s.from) || s.from === 0 || s.from < -3000 || s.from > LAST || (s.to != null && (!year(s.to) || s.to < s.from))) bad.push(s.id);
    expect(bad).toEqual([]);
    // a road's stages come in the order they were built
    expect(lines.filter((w) => w.stretches.some((s, i) => i > 0 && s.from < w.stretches[i - 1].from)).map((w) => w.id)).toEqual([]);
    // an end is said only of a site that ended
    expect(sites.filter((s) => (s.end != null) !== (s.to != null)).map((s) => s.id)).toEqual([]);
  });

  it('stand on the globe: coordinates in range, to three decimals at most', () => {
    const bad = points.filter(([, [lon, lat]]) => !(Math.abs(lon) <= 180 && Math.abs(lat) <= 85) || [lon, lat].some((v) => Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6));
    expect(bad.map(([id]) => id)).toEqual([]);
  });

  it('run as lines the globe can draw straight: at least two waypoints, none twice running, no leg too long', () => {
    const bad: string[] = [];
    for (const [id, s, w] of stretches) {
      if (s.path.length < 2) bad.push(`${id}: one waypoint`);
      const max = w.kind === 'route' ? (w.sea ? LEG_KM.sea : LEG_KM.route) : LEG_KM[w.kind];
      for (let i = 1; i < s.path.length; i++) {
        const d = km(s.path[i - 1], s.path[i]);
        if (d < 0.5) bad.push(`${id}.${i}: the same point twice`);
        if (d > max) bad.push(`${id}.${i}: ${Math.round(d)} km in one leg`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('pass through the places they name: a waypoint beside a city of the world layer stands on it', () => {
    // a road drawn a few km off the dot of the town it served reads as a mistake at close zoom.
    // a waypoint that stands on one place is not off its neighbor (Byzantium is 5 km from
    // Chalcedon), and a ship's course keeps clear of every town
    const places = (world as unknown as { places: { id: string; at: At }[] }).places;
    const off: string[] = [];
    for (const [id, s, w] of stretches) {
      if (w.sea) continue;
      s.path.forEach((p, i) => {
        const near = places.map((pl) => ({ pl, d: km(p, pl.at) })).filter((x) => x.d < 9);
        if (near.some((x) => x.d <= 1.2)) return;
        for (const { pl, d } of near) off.push(`${id}.${i} is ${d.toFixed(1)} km from ${pl.id} [${pl.at}]`);
      });
    }
    expect(off).toEqual([]);
  });

  it('stand in the cities they name', () => {
    const places = new Map((world as unknown as { places: { id: string; at: At }[] }).places.map((p) => [p.id, p.at]));
    const bad: string[] = [];
    for (const s of sites) {
      if (s.in == null) {
        // one with no city of its own keeps clear of every city's dot, or its mark would lie under the city's name
        for (const [id, at] of places) if (km(s.at, at) < 6) bad.push(`${s.id} stands ${km(s.at, at).toFixed(1)} km from ${id}: give it in: '${id}'`);
        continue;
      }
      const at = places.get(s.in);
      if (!at) bad.push(`${s.id}: no place called ${s.in}`);
      else if (km(s.at, at) > 30) bad.push(`${s.id}: ${Math.round(km(s.at, at))} km from ${s.in}`);
    }
    expect(bad).toEqual([]);
  });

  it('stand there while the city does: a work is on the globe through the dot of the city it names', () => {
    // a city gone from the map (Carthage from 146 to 44 BCE) takes the work with it: one that only
    // ever stood in such years would never be seen
    const places = new Map((world as unknown as { places: { id: string; spans?: [number, number | null][] }[] }).places.map((p) => [p.id, p.spans]));
    const unseen: string[] = [];
    for (const s of sites) {
      if (s.in == null) continue;
      const spans = places.get(s.in);
      if (!spans) continue;
      const a = Math.max(s.from, FIRST);
      const b = s.to ?? 476;
      if (!spans.some(([from, to]) => from <= b && (to == null || to >= a))) unseen.push(`${s.id}: ${s.in} does not stand between ${a} and ${b}`);
    }
    expect(unseen).toEqual([]);
  });

  it('carry their names on their own lines', () => {
    // a name put more than a few km off its line is quietly moved to the line's middle (labelOf):
    // an author who set one should see it kept. beside the line is allowed, as a wall's is
    const flat = (at: At, a: At, b: At) => {
      const k = Math.cos((at[1] * Math.PI) / 180);
      const [ax, ay, bx, by] = [(a[0] - at[0]) * k, a[1] - at[1], (b[0] - at[0]) * k, b[1] - at[1]];
      const len = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = len > 0 ? Math.min(1, Math.max(0, -(ax * (bx - ax) + ay * (by - ay)) / len)) : 0;
      return Math.hypot(ax + (bx - ax) * t, ay + (by - ay) * t);
    };
    const off: string[] = [];
    for (const w of lines) {
      if (!w.label) continue;
      const d = Math.min(...w.stretches.flatMap((s) => s.path.slice(1).map((p, i) => flat(w.label!, s.path[i], p))));
      if (d >= 0.3) off.push(`${w.id}: its name stands ${d.toFixed(2)} degrees off its line`);
    }
    expect(off).toEqual([]);
  });

  it('keep the two the build check knows them by', () => {
    // scripts/check-dist.mjs refuses a first paint that carries this id or the river's name: renamed, it would guard nothing
    expect(WORKS.some((w) => w.id === 'great-wall-of-qin')).toBe(true);
  });

  it('say what they are, briefly, with a source', () => {
    const bad: string[] = [];
    for (const w of WORKS) {
      if (!w.name.trim() || !/^\p{Lu}/u.test(w.name)) bad.push(`${w.id}: name`);
      if (w.note.length < 40 || w.note.length > 330 || !/[.!?]$/.test(w.note)) bad.push(`${w.id}: note`);
      // the tells docs/content/VOICE.md lists, and a curly quote (the world layer's notes keep theirs straight)
      if (/[—‘’“”]| - |;/.test(w.note)) bad.push(`${w.id}: a dash, a semicolon or a curly quote in the note`);
      if (!w.sources.length || w.sources.some((s) => !s.trim())) bad.push(`${w.id}: sources`);
      if (w.by != null && (!w.by.trim() || /^by\b/i.test(w.by) || /[.]$/.test(w.by))) bad.push(`${w.id}: by`);
      if (![1, 2, 3].includes(w.rank)) bad.push(`${w.id}: rank`);
      if (w.kind === 'site' && (!/^(A|An|The) /.test(w.what) || /[.]$/.test(w.what))) bad.push(`${w.id}: what`);
      if (w.kind === 'site' && w.end != null && !/[.]$/.test(w.end)) bad.push(`${w.id}: end`);
      if (w.kind !== 'site' && (!w.course.trim() || /[.]$/.test(w.course))) bad.push(`${w.id}: course`);
      if (w.kind !== 'site' && w.km != null && !(w.km > 0 && w.km < 12000)) bad.push(`${w.id}: km`);
    }
    expect(bad).toEqual([]);
  });

  it('point only at entries the corpus has', () => {
    const ids = new Set(EVENTS.map((e) => e.id));
    expect(WORKS.filter((w) => w.event != null && !ids.has(w.event)).map((w) => `${w.id}: ${w.event}`)).toEqual([]);
  });

  it('give a length that fits the line drawn', () => {
    // waypoints cut corners, so the line is the shorter; a figure under it, or more than half as long again, is a slip
    const bad: string[] = [];
    for (const w of lines) {
      if (w.km == null) continue;
      const drawn = w.stretches.reduce((sum, s) => sum + s.path.reduce((a, p, i) => (i ? a + km(s.path[i - 1], p) : 0), 0), 0);
      if (w.km < drawn * 0.97 || w.km > drawn * 1.5) bad.push(`${w.id}: ${w.km} km given, ${Math.round(drawn)} km drawn`);
    }
    expect(bad).toEqual([]);
  });
});
