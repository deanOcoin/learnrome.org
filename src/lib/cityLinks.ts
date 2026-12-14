// the world's cities an entry's body names, worked out once by the corpus build
// (scripts/build-corpus.mjs) and carried in the prose chunks as `cities`. a wrong match is a wrong
// fact shown as a link, so the rules are narrow: whole words, four letters or more, the name the
// place bore that year, never a name two places share or a region or a power goes by, never one
// the corpus also writes as an ordinary word, never Rome. the tables in cityLinkRules.ts widen or
// narrow them for one entry, and every match is written to a review file for a person to read.
// it runs the reader's own code (placeText, placeCandidates) so the links it promises are the
// ones the page makes. never imported by the app

import { CONVENTIONAL, COMMON, MEANT, NOT_MEANT } from '../data/cityLinkRules';
import { REGION_META } from '../data/regionMeta';
import { LOCAL_NAME, regionName } from '../data/regionNames';
import { ENGLISH, candidatesFor } from './placeCandidates';
import { MAX_PLACE_LINKS, linkPlaces, placeKey, placeMentions, plain, plainRuns, type Place } from './placeText';
import { buildControlTimeline } from './resolveControl';
import { splitSentences } from './sentences';
import type { CityLink } from '../data/events/full';
import type { WorldModule, WorldPlace } from '../data/world/types';
import type { RegionId, RomeEvent } from '../types';

/** the authored tables; tests pass their own */
export interface CityLinkRules {
  MEANT: Record<string, Record<string, string>>;
  NOT_MEANT: Record<string, string[]>;
  CONVENTIONAL: { name: string; place: string; why?: string }[];
  COMMON: string[];
}

const TABLES: CityLinkRules = { MEANT, NOT_MEANT, CONVENTIONAL, COMMON };

/** a marker this close to a place of its name stands on that place */
export const MARKER_KM = 25;

const sameQuote = (s: string) => s.replace(/’/g, "'");
const letters = (s: string) => (s.match(/\p{L}/gu) ?? []).length;
const noThe = (s: string) => s.replace(/^the\s+/i, '');

/** whether a place stands in a year, as World.places reads its spans */
export function standsIn(pl: WorldPlace, year: number): boolean {
  return !pl.spans || pl.spans.some(([a, b]) => year >= a && (b == null || year <= b));
}

/** the name a place bore in a year, as World.places reads its names */
export function nameIn(pl: WorldPlace, year: number): string {
  let idx = 0;
  for (let i = 1; i < pl.names.length; i++) if ((pl.names[i].from ?? Infinity) <= year) idx = i;
  return pl.names[idx].name;
}

/** great-circle distance in km */
export function km(a: readonly [number, number], b: readonly [number, number]): number {
  const r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r;
  const dLon = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

// why a place name in a body is left as a word: the review file's words for it
type Why =
  | 'shared'
  | "a region's name"
  | "a power's name"
  | 'an ordinary word'
  | 'not standing that year'
  | "another year's name"
  | 'ruled out for this entry'
  | 'no room'
  | 'already a link';

interface Candidate {
  name: string;
  places: WorldPlace[];
  /** made by a table: a MEANT line, or a CONVENTIONAL name */
  byTable: boolean;
}

interface Row {
  event: string;
  name: string;
  place: WorldPlace;
  sentence: string;
}

/** where a body paragraph's plain text names something: paragraph -1 is the headline */
interface Spot {
  p: number;
  at: number;
}
const before = (a: Spot, b: Spot) => a.p - b.p || a.at - b.at;

const paragraphsOf = (body: string) => body.split(/\n\s*\n/).filter(Boolean);

// the sentence round a spot, its emphasis dropped
function sentenceAt(text: string, at: number): string {
  let from = 0;
  for (const s of splitSentences(text)) {
    const i = text.indexOf(s, from);
    if (i < 0) break;
    if (at < i + s.length) return plain(s).replace(/\s+/g, ' ');
    from = i + s.length;
  }
  return plain(text).replace(/\s+/g, ' ');
}

/**
 * the cities each entry's body links, and the review file that lists every match and every place
 * name left as a word. the same inputs give the same output, so a test can pin what was built
 */
export function corpusCityLinks(
  events: readonly RomeEvent[],
  modules: Readonly<Record<string, WorldModule>>,
  rules: CityLinkRules = TABLES
): { byEvent: Record<string, CityLink[]>; review: string } {
  const places = Object.values(modules).flatMap((m) => m.places);
  const placeById = new Map(places.map((pl) => [pl.id, pl]));
  const timeline = buildControlTimeline(events as RomeEvent[]);

  // the names the rules never link: a region's (as the corpus, the globe and the prose say it)
  const regionNames = new Set<string>();
  const addSplit = (set: Set<string>, n: string) => {
    set.add(sameQuote(n));
    for (const part of n.split(/\s+(?:&|et|and)\s+/)) set.add(sameQuote(part));
  };
  for (const [id, meta] of Object.entries(REGION_META)) {
    if (!meta) continue;
    addSplit(regionNames, meta.name);
    // and the name it takes later while Rome holds it (Northern Italy)
    addSplit(regionNames, regionName(id as RegionId, 'provincial', meta.name, 100000));
  }
  for (const n of Object.values(LOCAL_NAME)) if (n) addSplit(regionNames, n);
  for (const ns of Object.values(ENGLISH)) for (const n of ns ?? []) regionNames.add(sameQuote(n));

  // and a power's, under every name the world gives it
  const powerNames = new Set<string>();
  for (const m of Object.values(modules)) {
    for (const p of m.polities) {
      for (const n of [p.name, p.aka, ...p.phases.map((ph) => ph.name)]) {
        if (!n) continue;
        powerNames.add(sameQuote(n));
        powerNames.add(sameQuote(noThe(n)));
      }
    }
  }

  // and one the corpus also writes in lower case, as a word: Nola is a town, but a name that is
  // also "ordinary" somewhere in the prose is too likely to be something else somewhere
  const proseOf = (e: RomeEvent) => [e.title, e.headline, e.body, e.whyItMatters, e.misconception?.claim ?? '', e.misconception?.correction ?? ''];
  const allProse = events.flatMap(proseOf).join('\n');
  const lowerWords = new Set(allProse.split(/[^\p{L}'’]+/u).filter((w) => w && w === w.toLowerCase()).map(sameQuote));
  const common = new Set(rules.COMMON.map(sameQuote));
  const ordinaryNames = new Map<string, boolean>();
  const ordinary = (name: string) => {
    const k = sameQuote(name);
    let yes = ordinaryNames.get(k);
    if (yes === undefined) {
      const lower = k.toLowerCase();
      yes = common.has(k) || (/\s/.test(lower) ? placeMentions(sameQuote(allProse), [{ name: lower, at: [0, 0] }]).length > 0 : lowerWords.has(lower));
      ordinaryNames.set(k, yes);
    }
    return yes;
  };

  // every name any place has had, or is given by a table, for the review's last section
  const everyName = new Map<string, WorldPlace[]>();
  const nameFor = (n: string, pl: WorldPlace) => {
    const k = sameQuote(n);
    const list = everyName.get(k) ?? [];
    if (!list.includes(pl)) list.push(pl);
    everyName.set(k, list);
  };
  for (const pl of places) for (const n of pl.names) nameFor(n.name, pl);
  for (const c of rules.CONVENTIONAL) {
    const pl = placeById.get(c.place);
    if (pl) nameFor(c.name, pl);
  }
  // a name only a MEANT line gives (Massilia) is not one the place bears in any year
  const borne = new Set(everyName.keys());
  for (const byName of Object.values(rules.MEANT)) {
    for (const [n, id] of Object.entries(byName)) {
      const pl = placeById.get(id);
      if (pl) nameFor(n, pl);
    }
  }
  everyName.delete('Rome');
  for (const k of [...everyName.keys()]) if (letters(k) < 4) everyName.delete(k);
  const everyList: Place[] = [...everyName.keys()].map((name) => ({ name, at: [0, 0] }));

  const byEvent: Record<string, CityLink[]> = {};
  const byTables: Row[] = [];
  const byRules: Row[] = [];
  const markerRows: Row[] = [];
  const leftAsWords: { event: string; name: string; why: string; sentence: string }[] = [];

  events.forEach((e, i) => {
    const y = e.year;
    const own = candidatesFor(e, timeline.diffAt(i), timeline.stateAt(i));
    const ownNames = new Set(own.map((p) => sameQuote(p.name)));
    const paragraphs = paragraphsOf(e.body);
    const notMeant = new Set((rules.NOT_MEANT[e.id] ?? []).map(sameQuote));
    const meant = rules.MEANT[e.id] ?? {};

    // 1. every place standing this year, under its name this year and any conventional one
    const cands = new Map<string, Candidate>();
    const offer = (name: string, pl: WorldPlace, byTable: boolean) => {
      const k = sameQuote(name);
      if (pl.id === 'rome' || k === 'Rome') return;
      const c = cands.get(k) ?? { name, places: [], byTable };
      if (!c.places.includes(pl)) c.places.push(pl);
      c.byTable &&= byTable;
      cands.set(k, c);
    };
    for (const pl of places) {
      if (!standsIn(pl, y)) continue;
      const now = nameIn(pl, y);
      offer(now, pl, false);
      for (const c of rules.CONVENTIONAL) if (c.place === pl.id && c.name !== now) offer(c.name, pl, true);
    }

    // 2. the rules, and the tables over them
    const why = new Map<string, Why>();
    // conventional: made by a CONVENTIONAL name alone, which gives way to the year's own name
    const chosen = new Map<string, { name: string; place: WorldPlace; byTable: boolean; conventional?: boolean }>();
    for (const [k, c] of cands) {
      const pick = meant[c.name] ?? meant[k];
      let no: Why | null = null;
      if (ownNames.has(k)) no = 'already a link';
      else if (letters(k) < 4) continue;
      else if (notMeant.has(k)) no = 'ruled out for this entry';
      else if (pick) {
        const pl = c.places.find((p) => p.id === pick) ?? placeById.get(pick);
        if (pl && standsIn(pl, y)) chosen.set(k, { name: c.name, place: pl, byTable: true });
        else no = 'not standing that year';
      } else if (c.places.length > 1) no = 'shared';
      else if (regionNames.has(k)) no = "a region's name";
      else if (powerNames.has(k)) no = "a power's name";
      else if (ordinary(c.name)) no = 'an ordinary word';
      else chosen.set(k, { name: c.name, place: c.places[0], byTable: c.byTable, conventional: c.byTable });
      if (no) why.set(k, no);
    }
    // a MEANT name no standing place bears this year under it
    for (const [n, id] of Object.entries(meant)) {
      const k = sameQuote(n);
      if (chosen.has(k) || why.has(k) || ownNames.has(k) || notMeant.has(k) || k === 'Rome' || letters(k) < 4) continue;
      const pl = placeById.get(id);
      if (pl && pl.id !== 'rome' && standsIn(pl, y)) chosen.set(k, { name: n, place: pl, byTable: true });
      else why.set(k, 'not standing that year');
    }

    // 4. first mentions in the body's plain text, by the reader's rule, read against the entry's
    // own names too so a longer one of those wins as it would on the page
    const asPlace = new Map<string, Place>();
    for (const [k, c] of chosen) asPlace.set(k, { name: c.name, at: c.place.at });
    const findList = [...own, ...asPlace.values()];
    const first = new Map<string, Spot>();
    paragraphs.forEach((t, p) => {
      for (const run of plainRuns(t)) {
        for (const m of placeMentions(run.text, findList)) {
          const k = sameQuote(m.place.name);
          if (!first.has(k)) first.set(k, { p, at: run.at + m.index });
        }
      }
    });
    const mentioned = [...asPlace.keys()].filter((k) => first.has(k)).sort((a, b) => before(first.get(a)!, first.get(b)!));
    // one link a place: a conventional name gives way where the body also says the place's name
    // that year (Beneventum, at a place called Maleventum), and otherwise the first mention wins
    const named = (name: string) => paragraphs.some((t) => plainRuns(t).some((r) => placeMentions(r.text, [{ name, at: [0, 0] }]).length > 0));
    const placeTaken = new Set<string>();
    for (const k of [...mentioned]) {
      const c = chosen.get(k)!;
      let no: Why | null = null;
      if (c.conventional && named(nameIn(c.place, y))) no = "another year's name";
      else if (placeTaken.has(c.place.id)) no = 'already a link';
      if (no) {
        why.set(k, no);
        mentioned.splice(mentioned.indexOf(k), 1);
      } else placeTaken.add(c.place.id);
    }

    // 5. the reader's Full reading in memory: the headline with the entry's own places, then each
    // paragraph with those and the cities so far, one shared `seen`
    const read = (cities: Place[]) => {
      const seen = new Set<string>();
      const made = new Map<string, Spot>();
      // one body list a reading, so the matcher is made once for it
      const bodyList = cities.length ? [...own, ...cities] : own;
      const texts: [number, string][] = [[-1, e.headline], ...paragraphs.map((t, p): [number, string] => [p, t])];
      for (const [p, t] of texts) {
        for (const run of plainRuns(t)) {
          let at = run.at;
          for (const piece of linkPlaces(run.text, { list: p < 0 ? own : bodyList, seen })) {
            if (typeof piece === 'string') at += piece.length;
            else {
              made.set(placeKey(piece.place), { p, at });
              at += piece.text.length;
            }
          }
        }
      }
      return made;
    };
    const base = read([]);
    const sameSpot = (a?: Spot, b?: Spot) => !!a && !!b && a.p === b.p && a.at === b.at;
    const accepted: Place[] = [];
    let last = base;
    for (const k of mentioned) {
      const city = asPlace.get(k)!;
      const trial = read([...accepted, city]);
      const keeps = [...base].every(([key, s]) => sameSpot(trial.get(key), s));
      if (keeps && trial.has(placeKey(city)) && trial.size <= MAX_PLACE_LINKS) {
        accepted.push(city);
        last = trial;
      } else why.set(k, 'no room');
    }

    // 6. the rows: the cities by first mention, then the markers that stand on a city
    const rows: CityLink[] = [];
    const sentence = (s: Spot) => sentenceAt(s.p < 0 ? e.headline : paragraphs[s.p], s.at);
    for (const city of accepted) {
      const k = sameQuote(city.name);
      const c = chosen.get(k)!;
      rows.push({ name: city.name, id: c.place.id, at: c.place.at });
      (c.byTable ? byTables : byRules).push({ event: e.id, name: city.name, place: c.place, sentence: sentence(first.get(k)!) });
    }
    // 3. a marker on a city: exactly one standing place of its name within 25 km, linked on the page.
    // its name that year, or the one the corpus knows it by (the meeting 'at Milan' is at Mediolanum)
    const markers: { row: CityLink; spot: Spot; place: WorldPlace }[] = [];
    for (const m of own) {
      if (m.region) continue;
      const k = sameQuote(m.name);
      if (k === 'Rome' || letters(k) < 4 || notMeant.has(k)) continue;
      const known = (pl: WorldPlace) => sameQuote(nameIn(pl, y)) === k || rules.CONVENTIONAL.some((c) => c.place === pl.id && sameQuote(c.name) === k);
      const namesakes = places.filter((pl) => pl.id !== 'rome' && standsIn(pl, y) && known(pl));
      if (namesakes.length !== 1 || km(m.at, namesakes[0].at) > MARKER_KM) continue;
      const spot = last.get(placeKey(m));
      if (!spot) continue;
      const pl = namesakes[0];
      markers.push({ row: { name: m.name, id: pl.id, at: pl.at, with: 'marker' }, spot, place: pl });
    }
    markers.sort((a, b) => before(a.spot, b.spot));
    for (const m of markers) {
      rows.push(m.row);
      markerRows.push({ event: e.id, name: m.row.name, place: m.place, sentence: sentence(m.spot) });
    }
    if (rows.length) byEvent[e.id] = rows;

    // the place names in the body left as words, each once an entry, with why
    const linkedHere = new Set([...accepted.map((p) => sameQuote(p.name)), ...markers.map((m) => sameQuote(m.row.name))]);
    const told = new Set<string>();
    for (const t of paragraphs) {
      for (const run of plainRuns(t)) {
        for (const m of placeMentions(run.text, everyList)) {
          const k = sameQuote(m.place.name);
          if (told.has(k) || linkedHere.has(k)) continue;
          told.add(k);
          // a table's line says why before the year does: the review shows the line that holds it
          let w: string | undefined = ownNames.has(k) ? 'already a link' : (why.get(k) ?? (notMeant.has(k) ? 'ruled out for this entry' : undefined));
          if (w === 'shared') w = `shared (${cands.get(k)!.places.map((pl) => pl.id).join(', ')})`;
          if (!w) {
            const bearers = everyName.get(k) ?? [];
            if (!bearers.some((pl) => standsIn(pl, y))) w = 'not standing that year';
            else w = borne.has(k) ? "another year's name" : 'named by a table for another entry';
          }
          leftAsWords.push({ event: e.id, name: m.text, why: w, sentence: sentenceAt(t, run.at + m.index) });
        }
      }
    }
  });

  const line = (r: Row) => `- ${r.event} · ${r.name} → ${r.place.id} (${r.place.modern ?? 'no modern name'}) · ${r.sentence}`;
  const entries = Object.keys(byEvent).length;
  const links = byTables.length + byRules.length;
  // the header is a line anyone reading the file sees, not an html comment: a comment in markdown
  // does not render, and the hidden-text scan refuses one for that reason
  const review = [
    '# Cities in the text',
    '',
    '*Generated by scripts/build-corpus.mjs from the corpus, the world\'s places and src/data/cityLinkRules.ts. Do not edit: change the tables and run npm run build:corpus.*',
    '',
    `Every world place an entry's body links, and every place name a body leaves as a word. Rome is never linked and not listed. ${links} links in ${entries} entries: ${byTables.length} by the tables, ${byRules.length} by the rules, and ${markerRows.length} marker links that raise a card. ${leftAsWords.length} place names left as words.`,
    '',
    `## By the tables (${byTables.length})`,
    '',
    ...byTables.map(line),
    '',
    `## By the rules (${byRules.length})`,
    '',
    ...byRules.map(line),
    '',
    `## Marker links that raise a card (${markerRows.length})`,
    '',
    ...markerRows.map(line),
    '',
    `## Left as words (${leftAsWords.length})`,
    '',
    ...leftAsWords.map((w) => `- ${w.event} · ${w.name} · ${w.why} · ${w.sentence}`),
    '',
  ].join('\n');
  return { byEvent, review };
}
