// places an event's own text names that the globe can turn to: its markers, and the regions its
// map change or focus covers, under the names the globe gives them that year. the reader links
// the first mention of each (Inline.tsx), at most six an event

import { useSyncExternalStore } from 'react';
import { EVENTS, eventIndexById } from '../data/events';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { webgl2Available } from '../globe/support';
import { buildControlTimeline, type ControlChange } from './resolveControl';
import type { ControlStatus, RegionId, RomeEvent } from '../types';
import type { CityLink } from '../data/events/full';

export interface Place {
  /** the name as the text says it */
  name: string;
  /** where the globe turns, [lon, lat] */
  at: [number, number];
  region?: RegionId;
}

/** what a body of text links to: the candidates, the ones already linked (the first mention
 * wins, across the headline and every paragraph), and what a click does */
export interface PlaceLinks {
  list: Place[];
  seen: Set<string>;
  onPick: (place: Place, from: HTMLElement) => void;
}

/** at most this many links in one event's headline and body together: more is clutter */
export const MAX_PLACE_LINKS = 6;

// the plain English the prose uses for a region, whoever holds it: the globe says Sicilia while
// Rome has it, the text says Sicily throughout. a name several regions share (Gaul, Spain) goes
// to whichever of them the event names first, unless MEANS below says otherwise
const ENGLISH: Partial<Record<RegionId, string[]>> = {
  aegyptus: ['Egypt'],
  sicilia: ['Sicily'],
  'sardinia-corsica': ['Sardinia', 'Corsica'],
  creta: ['Crete'],
  'rhodes-aegean': ['Rhodes'],
  achaea: ['Greece'],
  macedonia: ['Macedon'],
  thracia: ['Thrace'],
  // the province of Illyricum is the one later called Dalmatia, not the region named Illyria
  dalmatia: ['Illyricum'],
  'britannia-south': ['Britain'],
  hibernia: ['Ireland'],
  cisalpina: ['Cisalpine Gaul'],
  'gallia-narbonensis': ['Gaul'],
  'gallia-aquitania': ['Gaul'],
  'gallia-lugdunensis': ['Gaul'],
  'gallia-belgica': ['Gaul'],
  'hispania-baetica': ['Spain'],
  'hispania-tarraconensis': ['Spain'],
  'hispania-interior': ['Spain'],
  'africa-proconsularis': ['Africa'],
  'mauretania-caesariensis': ['Mauretania'],
  'mauretania-tingitana': ['Mauretania'],
  'lucania-bruttium': ['Lucania', 'Bruttium'],
  'bithynia-pontus': ['Bithynia', 'Pontus'],
  'lycia-pamphylia': ['Lycia', 'Pamphylia'],
  'arabia-petraea': ['Nabataea'],
  'aethiopia-nubia': ['Nubia'],
};

// where a shared name means a region the table would miss: the Vandals cross the strait from Spain
// to the Mauretania on the far side of it, and the Spain they spill into in 409 is the whole
// diocese, whose middle shows it whole (the table's first pick was Baetica, in the far south)
const MEANS: Record<string, Partial<Record<string, RegionId>>> = {
  'vandals-africa-429ce': { Mauretania: 'mauretania-tingitana' },
  'vandals-spain-409ce': { Spain: 'hispania-interior' },
};

// longer names that hold a shorter one and mean somewhere else: Asia Minor is all of Anatolia,
// not the province of Asia, and New Carthage is in Spain. matched before the short name and
// left as text, unless the event names the longer place itself
const NOT_THESE = ['Asia Minor', 'Cisalpine Gaul', 'Transalpine Gaul', 'New Carthage', 'New Rome'];

// a marker's label can say more than the place: 'Siege of Veii', 'Carthage falls',
// 'Arausio, 105 BCE', 'Samarra — Julian mortally wounded'. the text names the place itself
function markerName(label: string): string {
  const s = label.replace(/^(?:Battle|Siege|Sack) of (?:the )?/, '');
  return /^\p{Lu}[\p{L}'’]*(?:\s+\p{Lu}[\p{L}'’]*)*/u.exec(s)?.[0] ?? s;
}

// a place links only where there's a globe to turn to it. without WebGL2 the flat map stands in
// (AppShell) and has nothing to turn, so the text names its places as plain words. asked once a
// page, as the shell asks: asking makes a webgl context, and a page only gets so many
let webgl2: boolean | undefined;
const NONE: Place[] = [];

const built = new WeakMap<RomeEvent, { diff: ControlChange[]; list: Place[] }>();

/**
 * the places an event can link: the shared names it means otherwise, markers (a battle, a city),
 * the regions that changed, then the ones it is about. one entry per name, the first one made;
 * the same event and diff give the same array. none at all without WebGL2
 */
export function placesFor(event: RomeEvent, diff: ControlChange[]): Place[] {
  if (!globeAvailable()) return NONE;
  const hit = built.get(event);
  if (hit && hit.diff === diff) return hit.list;
  const list: Place[] = [];
  const names = new Set<string>();
  const add = (name: string, at: [number, number], region?: RegionId) => {
    if (!name || names.has(name)) return;
    names.add(name);
    list.push(region ? { name, at, region } : { name, at });
  };
  for (const [name, r] of Object.entries(MEANS[event.id] ?? {})) {
    const meta = r && REGION_META[r];
    if (meta) add(name, meta.labelAnchor, r);
  }
  for (const m of event.markers ?? []) add(markerName(m.label), m.at);
  // a region in focus but unchanged is named as it stands that year
  const i = eventIndexById(event.id);
  const state = i >= 0 ? buildControlTimeline(EVENTS).stateAt(i) : null;
  const regions: [RegionId, ControlStatus][] = [
    ...diff.map((c): [RegionId, ControlStatus] => [c.region, c.to]),
    ...(event.spatialFocus ?? []).map((r): [RegionId, ControlStatus] => [r, state?.[r] ?? 'unshown']),
  ];
  for (const [r, status] of regions) {
    const meta = REGION_META[r];
    if (!meta) continue;
    add(regionName(r, status, meta.name, event.year), meta.labelAnchor, r);
    for (const n of ENGLISH[r] ?? []) add(n, meta.labelAnchor, r);
  }
  built.set(event, { diff, list });
  return list;
}

/** whether this page has a globe at all (WebGL2), asked once a page; false means the flat map from the start */
export function globeAvailable(): boolean {
  return (webgl2 ??= webgl2Available());
}

/** what the body links: placesFor's list and then the entry's cities. the same inputs give the same array */
export function placesInBody(event: RomeEvent, diff: ControlChange[], cities: readonly CityLink[] | undefined): Place[] {
  // stub until the data part fills it: the cities are not linked yet
  void cities;
  return placesFor(event, diff);
}

// the globe's context can go too (a gpu reset, a long spell in a background tab). AppShell waits
// for it and mounts a fresh globe, or gives up and shows the flat map; either way, while it's gone
// a link has nothing to turn. the globe's is the page's only webgl canvas, and its context events
// don't bubble, so they're heard on their way down
let lost = false;
// the shell shows the flat map instead (no webgl2, or the globe gave up): no globe to turn either
let flat = false;
const lostSubscribers = new Set<() => void>();
const tell = () => lostSubscribers.forEach((g) => g());
// a link about to turn back into a word hands keyboard focus to the reading, as its click does,
// rather than letting it fall to the page (where Space plays)
function dropFocus() {
  const a = document.activeElement as HTMLElement | null;
  if (a?.classList.contains('place-link')) (a.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
}
// listened for from the start: a context lost before any link has rendered still counts
if (typeof window !== 'undefined') {
  const hear = (to: boolean) => () => {
    if (to) dropFocus();
    lost = to;
    tell();
  };
  window.addEventListener('webglcontextlost', hear(true), true);
  window.addEventListener('webglcontextrestored', hear(false), true);
}
function subscribeLost(f: () => void) {
  lostSubscribers.add(f);
  return () => {
    lostSubscribers.delete(f);
  };
}

/** the shell says whether the flat map is standing in for the globe */
export function setFlatMap(on: boolean): void {
  if (on === flat) return;
  if (on) dropFocus();
  flat = on;
  tell();
}

/** true while there is no globe to turn (its context is gone, or the flat map stands in), when a
 * place link is only a word */
export function useGlobeLost(): boolean {
  return useSyncExternalStore(
    subscribeLost,
    () => lost || flat,
    () => false
  );
}

/** a piece of text, or a place it names */
export type PlacePiece = string | { text: string; place: Place };

const sameQuote = (s: string) => s.replace(/’/g, "'");
// one region can go by two names (Sicilia, Sicily): either counts as its mention
const keyOf = (p: Place) => p.region ?? `@${p.name}`;

const matchers = new WeakMap<Place[], { re: RegExp; byName: Map<string, Place> } | null>();

// a letter or a digit last, which a name must not come straight after
const IN_WORD = /[\p{L}\p{N}]$/u;

/**
 * every match of a global unicode pattern that does not start inside a word, in order, none
 * overlapping. the pattern says what may follow a name; what comes before it is checked here
 * and not by a lookbehind in the pattern, which Safari before 16.4 cannot compile: the reader
 * builds its pattern as the page starts, and there the page stopped at its loading screen
 */
export function wholeWords(re: RegExp, text: string): RegExpExecArray[] {
  const out: RegExpExecArray[] = [];
  re.lastIndex = 0;
  for (let hit: RegExpExecArray | null; (hit = re.exec(text)); ) {
    const i = hit.index;
    // two code units back: the character before can be one outside the basic plane
    const inWord = IN_WORD.test(text.slice(Math.max(0, i - 2), i));
    if (!inWord) out.push(hit);
    // inside a word: look again from the next character, as a lookbehind would. and a match
    // of nothing has to be stepped past by hand
    if (inWord || !hit[0]) re.lastIndex = i + ((text.codePointAt(i) ?? 0) > 0xffff ? 2 : 1);
  }
  return out;
}

// whole words only (no Asia inside Asian), longest name first so Asia Minor is seen before Asia
function matcher(list: Place[]) {
  let m = matchers.get(list);
  if (m !== undefined) return m;
  if (list.length === 0) m = null;
  else {
    const byName = new Map(list.map((p) => [sameQuote(p.name), p]));
    const names = [...new Set([...byName.keys(), ...NOT_THESE])].sort((a, b) => b.length - a.length);
    const alt = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]")).join('|');
    m = { re: new RegExp(`(?:${alt})(?![\\p{L}\\p{N}])`, 'gu'), byName };
  }
  matchers.set(list, m);
  return m;
}

// which text claimed each place, per render's `seen`: React renders a component twice in strict
// mode, and the second pass over the same text has to link the same words again
const claims = new WeakMap<Set<string>, Map<string, string>>();

/**
 * the text cut at the places it names: the first mention of each across everything that shares
 * `seen`, while the event has links to spare. call it on plain text only, never inside emphasis
 */
export function linkPlaces(text: string, links: Pick<PlaceLinks, 'list' | 'seen'>): PlacePiece[] {
  const m = matcher(links.list);
  if (!m || !text) return [text];
  let claimed = claims.get(links.seen);
  if (!claimed) claims.set(links.seen, (claimed = new Map()));
  const here = new Set<string>();
  const out: PlacePiece[] = [];
  let last = 0;
  for (const hit of wholeWords(m.re, text)) {
    const place = m.byName.get(sameQuote(hit[0]));
    // one of the longer names that mean somewhere else
    if (!place) continue;
    const key = keyOf(place);
    if (here.has(key)) continue;
    const again = claimed.get(key) === text;
    if (!again && (links.seen.has(key) || links.seen.size >= MAX_PLACE_LINKS)) continue;
    links.seen.add(key);
    claimed.set(key, text);
    here.add(key);
    if (hit.index > last) out.push(text.slice(last, hit.index));
    out.push({ text: hit[0], place });
    last = hit.index + hit[0].length;
  }
  if (last === 0) return [text];
  if (last < text.length) out.push(text.slice(last));
  return out;
}
