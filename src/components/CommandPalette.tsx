// cmd-k / ctrl-k: everything the toolbar offers, addressable by typing. with nothing typed yet it
// offers the way back: what was open lately, and the next turning point not yet read

import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useModalFocus } from '../lib/useModalFocus';
import { useExit, useHeld } from '../lib/useExit';
import { search, whenStood, type SearchHit, type Stood } from '../lib/search';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useWorld } from '../lib/worldContext';
import { useRecent } from '../lib/recent';
import { useReadLog } from '../lib/readLog';
import { useTourMemory } from '../lib/tourMemory';
import { TOURS } from '../data/tours';
import { eventIndexById } from '../data/events';
import { fuzzyFind, SUBSEQUENCE_MAX, type FuzzyHit } from '../lib/fuzzy';
import { REGION_META } from '../data/regionMeta';
import { regionName } from '../data/regionNames';
import { formatEventDate, formatEventNote, formatEventRange, formatSpan, formatYear, type RegionId, type Tag } from '../types';
import { plain } from './Inline';
import { countWord } from './ui';
import { clearSearchSeed, peekSearchSeed } from '../lib/searchSeed';
import { setFindTarget } from '../lib/findTarget';
import { findTargetOf } from '../lib/findHit';
import { useReadingSearch } from '../lib/useReadingSearch';
import { readingLabel, readingLine, readingUses, type ReadingHit } from '../lib/readingSearch';
import { heardOf } from '../lib/horizonWords';
import { preloadRulers, storyMinutes, useRulerIndex } from '../lib/rulers';
import { eventWords, ordinaryWord, pinnedFor, rulersInRole, rulersNamed, wholeWords } from '../lib/searchAsk';
import { StoryCoin } from './StoryCard';
import { globeAvailable } from '../lib/places';
import { natureCard, workCard } from '../globe/card';
import type { Work } from '../data/works/types';
import type { Feature, River } from '../data/terrain/types';

interface Place {
  id: string;
  // a work is a road, a wall or a wonder; nature a river, a sea or a range (the globe's own cards)
  kind: 'place' | 'polity' | 'region' | 'zone' | 'work' | 'nature';
  name: string;
  hint: string;
  /** other names it answers to, searched but not shown */
  aka?: string;
  /** a zone has none until it is chosen: its spot is worked out then (World.zoneSpot), not for all 95 */
  at?: [number, number];
  /** how far in to come, in earth radii */
  distance?: number;
  /** the years it stood, where it did not stand throughout: chosen, it opens a year it stood in */
  stood?: Stood;
  /** the entry about it, opened when it is chosen */
  event?: string;
}

// a region's frame follows its size: the ones labelled from far out are the big ones
const REGION_DISTANCE: Record<number, number> = { 1: 0.55, 2: 0.4, 3: 0.3 };
// and so do a road's, a river's and a sea's
const LINE_DISTANCE: Record<number, number> = { 1: 0.5, 2: 0.32, 3: 0.2 };
const WATER_DISTANCE: Record<number, number> = { 1: 1.2, 2: 0.6, 3: 0.3 };

/** what was built and the land's own names as rows to find: each says what it is in its card's first words */
function loreRows(works: readonly Work[], rivers: readonly River[], features: readonly Feature[]): Place[] {
  const said = (text: string) => text.replace(/\.$/, '');
  return [
    ...works.map((w): Place => ({
      id: `work:${w.id}`,
      kind: 'work',
      name: w.name,
      hint: said(workCard(w, 'bare').lines[0].text),
      // a line is looked at where its name stands, or at the middle of its first stretch
      at: w.kind === 'site' ? w.at : (w.label ?? w.stretches[0].path[Math.floor(w.stretches[0].path.length / 2)]),
      distance: w.kind === 'site' ? 0.14 : LINE_DISTANCE[w.rank],
      stood: w.kind === 'site' ? [[w.from, w.to]] : w.stretches.map((s) => [s.from, s.to] as const),
      event: w.event,
    })),
    ...[...rivers, ...features].map((n): Place => ({
      id: `nature:${n.id}`,
      kind: 'nature',
      name: n.name,
      hint: said(natureCard(n, 'bare').lines[0].text),
      // found by the name it has now as well: 'Rhine' for Rhenus
      aka: n.today,
      at: 'kind' in n ? n.at : n.label,
      distance: 'kind' in n && (n.kind === 'sea' || n.kind === 'desert') ? WATER_DISTANCE[n.rank] : LINE_DISTANCE[n.rank],
      // a name younger than the story is unwritten on the globe before it ('our sea')
      stood: 'kind' in n && n.from != null ? [[n.from, undefined]] : undefined,
    })),
  ];
}

/** a ruler, found by name: their page in the rulers opens */
interface RulerRow {
  id: string;
  name: string;
  full?: string;
  hint: string;
  /** other names they are found by, searched but not shown ('Octavian') */
  aka?: readonly string[];
  /** a story to watch, as its length is said: '6 min' */
  story?: string;
  /** the office, as the roster has it: 'emperor in the West' */
  role: string;
}

// an event row may carry the name of its own group ('Recently visited'); otherwise it is one of the 'Events'
// a reading row is a sentence from an entry's text (useReadingSearch), always last
type Row =
  | { kind: 'cmd'; cmd: Action }
  | { kind: 'event'; hit: SearchHit; group?: string }
  | { kind: 'place'; place: Place }
  | { kind: 'ruler'; ruler: RulerRow }
  | { kind: 'read'; hit: ReadingHit };

// letters that only turn up in order, scattered through a name, are not a match: with
// nothing better the reader should see that nothing matched ("romulus" is in no title)
const real = <T,>(hits: FuzzyHit<T>[]) => hits.filter((h) => h.score > SUBSEQUENCE_MAX);

interface Action {
  id: string;
  label: string;
  hint?: string;
  /** other words it answers to, searched but not shown ('tours' finds Paths) */
  aka?: string;
  group: string;
  run: () => void;
}

const NO_YEAR_ZERO = 'There is no year 0: 1 BCE is followed by 1 CE.';

// one name for a row whatever its kind: React's key, and how a pinned answer is not listed twice
const rowKey = (row: Row): string =>
  row.kind === 'cmd'
    ? row.cmd.id
    : row.kind === 'place'
      ? row.place.id
      : row.kind === 'ruler'
        ? `ruler:${row.ruler.id}`
        : row.kind === 'read'
          ? `read:${row.hit.index}`
          : row.hit.event.id;

// Cmd-K opened this and closes it again, the same way Escape does
const isToggleKey = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const app = useApp();
  // a power's panel can open search with its name already typed (searchSeed). that power's own
  // row is left out: Enter on it would only reopen the panel the reader just left
  const [q, setQ] = useState(peekSearchSeed);
  const [cameFrom] = useState(() => (peekSearchSeed() && app.selectedPolity ? `polity:${app.selectedPolity}` : ''));
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // every way out leaves the way the sheet came in (useExit): Escape, Cmd-K, the backdrop, esc,
  // and a choice, which follows a frame behind the exit's start, so the globe moves as the sheet clears
  const exit = useExit(onClose, isToggleKey);
  const { leaveWith } = exit;
  // the search field takes focus itself; the hook keeps Tab inside and hands focus back on close
  useModalFocus(exit.ref, false);
  useEffect(() => {
    clearSearchSeed();
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    // a seeded name is there to be added to: the caret goes after it
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);

  // a mouse or a trackpad somewhere, asked of the device: a phone has no keyboard to learn
  const [fine] = useState(() => typeof window.matchMedia !== 'function' || window.matchMedia('(any-pointer: fine)').matches);

  // a path left part way picks up where it stopped, as its card on the welcome does: started over
  // from here, it lost its place
  const tourMemory = useTourMemory();

  const actions = useMemo<Action[]>(() => {
    const close = (fn: () => void) => () => leaveWith(fn);
    return [
      { id: 'tours', label: 'Paths', hint: `${countWord(TOURS.length, true)} paths through the story`, aka: 'tours guided', group: 'Go', run: close(() => app.setShowLanding(true)) },
      { id: 'errata', label: 'Common mistakes', hint: 'What almost everyone gets wrong', aka: 'what you probably had wrong misconceptions', group: 'Go', run: close(() => app.setShowMisconceptions(true)) },
      { id: 'glance', label: 'Rome at a glance', hint: '264 BCE, 117 CE and 400 CE side by side', group: 'Go', run: close(() => app.setShowGlance(true)) },
      {
        id: 'rulers',
        label: 'Rulers',
        hint: 'Every ruler of Rome, with their stories',
        aka: 'emperors kings queens alexander caesar augustus stories reigns',
        group: 'Go',
        run: close(() => app.openRulers(null)),
      },
      { id: 'world', label: 'Show the whole world', group: 'Go', run: close(() => app.requestGlobe({ home: true })) },
      { id: 'about', label: 'How to read the globe', hint: 'And what no map of antiquity can tell you', group: 'Go', run: close(() => app.setShowAbout(true)) },
      // only where there is a keyboard to go with a mouse or a trackpad
      ...(fine ? [{ id: 'keys', label: 'Keyboard shortcuts', group: 'Go', run: close(() => app.setShowHelp(true)) }] : []),
      { id: 'surprise', label: 'Surprise me', hint: 'Somewhere worth a look', group: 'Do', run: close(app.surprise) },
      {
        id: 'play',
        label: app.playing ? 'Stop playing' : 'Play through history',
        group: 'Do',
        run: close(() => app.setPlaying((p) => !p)),
      },
      {
        id: 'depth',
        label: app.depth === 'brief' ? 'Read everything' : 'Read the short version',
        aka: 'short full depth',
        group: 'Do',
        run: close(() => app.setDepth(app.depth === 'brief' ? 'full' : 'brief')),
      },
      { id: 'first', label: 'Go to the beginning', hint: formatYear(app.events[0].year), group: 'Do', run: close(() => app.setIndex(0, true)) },
      {
        id: 'last',
        label: 'Go to the end',
        hint: formatYear(app.events[app.events.length - 1].year),
        group: 'Do',
        run: close(() => app.setIndex(app.events.length - 1, true)),
      },
      ...TOURS.map((t) => {
        const stops = t.eventIds.filter((id) => eventIndexById(id) >= 0).length;
        const at = Math.min(tourMemory[t.id]?.at ?? 0, stops - 1);
        const partWay = at > 0 && at < stops - 1;
        return {
          id: `tour-${t.id}`,
          label: t.title,
          hint: partWay ? `Path, stopped at ${at + 1} of ${stops}` : `Path, about ${t.minutes} minutes`,
          aka: 'tour',
          group: 'Paths',
          run: close(() => app.startTour(t.id, partWay ? at : 0)),
        };
      }),
      ...TAG_FILTERS.map((t) => ({
        id: `tag-${t.value}`,
        label: t.value === 'all' ? 'Show every event' : `Only show events about ${t.label.toLowerCase()}`,
        hint: 'Filter',
        group: 'Filter',
        run: close(() => app.setTagFilter(t.value as Tag | 'all')),
      })),
    ];
  }, [app, leaveWith, tourMemory, fine]);

  // the reading answers last and a little late (see `flat`); asked for here, above what reads it
  const reading = useReadingSearch(q, app.events);
  // once the reading is here (asked for at the third letter, and kept for the visit), a word it
  // uses is a word in its own right and no search reads it as a slip for another: "trojan" is the
  // Iliad's, not Trajan, and "several" is not Severus. so are a few ordinary words it never uses
  // read at each render: the reading's arrival is one (its rows come in), and it never leaves
  const readingHere = readingUses('rome') !== null;
  const ownWord = useMemo(() => (readingHere ? (w: string) => readingUses(w) === true || ordinaryWord(w) : undefined), [readingHere]);

  const world = useWorld();
  const year = app.event.year;
  const control = app.control;
  // the works and the land's names: the two files the globe has fetched already, asked for as
  // this opens, and only where there is a globe to show them on
  const [lore, setLore] = useState<Place[]>([]);
  useEffect(() => {
    if (!globeAvailable()) return;
    let live = true;
    void Promise.all([import('../data/works'), import('../data/terrain')]).then(
      ([w, t]) => live && setLore(loreRows(w.WORKS, t.RIVERS, t.FEATURES)),
      () => undefined
    );
    return () => {
      live = false;
    };
  }, []);
  const atlas = useMemo<Place[]>(() => {
    const out: Place[] = [];
    // the 75 Roman regions don't wait for the world layer: they are the story's own map
    for (const [id, meta] of Object.entries(REGION_META)) {
      if (!meta) continue;
      const rid = id as RegionId;
      // the name the globe gives it this year; Rome's own name stays searchable
      const now = regionName(rid, control[rid] ?? 'unshown', meta.name, year);
      out.push({
        id: `region:${rid}`,
        kind: 'region',
        name: now,
        // meta.name is what the globe calls it in the years it isn't renamed. not "as a Roman
        // province": Celtiberia's Hispania Interior and Northern Britain's Inter Vallum never were one
        hint: now === meta.name ? `Today ${meta.modernHint}` : `Called ${meta.name} in other years`,
        aka: `${meta.name} ${meta.modernHint}`,
        at: meta.labelAnchor,
        distance: REGION_DISTANCE[meta.labelMinZoom] ?? 0.4,
      });
    }
    out.push(...lore);
    if (!world) return out;
    for (const p of world.data.polities) {
      const ph = p.phases.find((x) => year >= x.from && year <= x.to) ?? p.phases[0];
      // a phase can carry the name the globe shows for those years (Parthia is "the Parthian
      // kingdom" until 148 BCE); find it by that too, but list it under its usual name
      const phaseNames = [...new Set(p.phases.map((x) => x.name).filter((n): n is string => !!n && n !== p.name))];
      out.push({
        id: `polity:${p.id}`,
        kind: 'polity',
        name: p.name + (p.aka ? ` (${p.aka})` : ''),
        hint: `${formatYear(p.phases[0].from)} to ${formatYear(p.phases[p.phases.length - 1].to)}`,
        aka: phaseNames.join(' '),
        at: ph.label,
        distance: 0.9,
      });
    }
    for (const pl of world.data.places) {
      const names = pl.names.map((n) => n.name);
      out.push({
        id: `place:${pl.id}`,
        kind: 'place',
        name: names.join(', later '),
        hint: pl.modern ? `Today ${pl.modern}` : 'A place on the globe',
        at: pl.at,
        distance: 0.14,
        stood: pl.spans?.map(([from, to]) => [from, to ?? undefined] as const),
      });
    }
    // the horizon's zones: found by name alone, since the hint is the same few words on every one
    for (const z of world.data.zones) {
      out.push({ id: `zone:${z.id}`, kind: 'zone', name: z.name, hint: heardOf(z.knownFrom) });
    }
    return out;
  }, [world, year, control, lore]);
  const placeFound = useMemo(
    () =>
      q.trim().length < 3
        ? []
        : // every word: a bare name has no headline to justify half a match, and "julius
          // caesar" would otherwise list four Caesareas ahead of Caesar
          real(fuzzyFind(atlas, (p) => (p.kind === 'zone' ? [p.name] : p.aka ? [p.name, p.aka, p.hint] : [p.name, p.hint]), q, 6, 1, ownWord)).filter((m) => m.item.id !== cameFrom).slice(0, 5),
    [atlas, q, cameFrom, ownWord]
  );
  const placeHits = useMemo(() => placeFound.map((m) => m.item), [placeFound]);

  // the rulers, by name, once the roster is in: asked for as search opens, and on its way while the
  // first letters are typed. a row opens the ruler's page
  const rulerIndex = useRulerIndex(true);
  const rulerList = useMemo<RulerRow[]>(
    () =>
      rulerIndex
        ? rulerIndex.all.map((r) => ({
            id: r.id,
            name: r.name,
            full: r.full,
            hint: `${r.role.charAt(0).toUpperCase()}${r.role.slice(1)}, ${formatSpan(r.from, r.to)}`,
            aka: r.aka,
            role: r.role,
            story: r.story && rulerIndex.playable(r.id) ? storyMinutes(r.story.minutes) : undefined,
          }))
        : [],
    [rulerIndex]
  );
  const rulerFound = useMemo(
    () =>
      q.trim().length < 3 ? [] : real(fuzzyFind(rulerList, (r) => [r.name, (r.aka ?? []).join(' '), r.full ?? '', r.hint], q, 4, 1, ownWord)),
    [rulerList, q, ownWord]
  );
  // the rulers the words name (searchAsk.ts): "caesar", "octavian", "augustus story". they lead
  // the list whatever the scores say, and stand alone: the ranked ones are the emperors who took
  // Caesar as a title, three rows between the man and the events about him
  // a word that is a place's own is not a misspelt ruler: "caesarea", "augusta"
  const placeWord = useMemo(() => wholeWords(atlas.map((p) => `${p.name} ${p.aka ?? ''}`)), [atlas]);
  const named = useMemo(() => {
    if (q.trim().length < 3 || !rulerIndex) return [];
    const inEvents = eventWords(app.events);
    // a slip is read into a name only once the reading can say the word is not one of its own
    const used = ownWord ? (w: string) => inEvents(w) || placeWord(w) || ownWord(w) : null;
    const byName = rulersNamed(q, rulerList, rulerIndex.playable, used);
    // an office alone ("emperor") is its first holder and the rulers with a story, ahead of the
    // events that only have the word in their titles
    return byName.length ? byName : rulersInRole(q, rulerList, rulerIndex.playable);
  }, [rulerList, rulerIndex, q, app.events, placeWord, ownWord]);
  const rulerRows = useMemo(
    () => (named.length ? named : rulerFound.map((m) => m.item)).slice(0, 4),
    [named, rulerFound]
  );
  // a question people really ask, pinned to its best answers (searchAsk.ts): "fall of rome"
  const pinned = useMemo(() => pinnedFor(q), [q]);
  // a ruler in the list is a press away from the rulers: their code comes now
  const rulersListed = rulerRows.length > 0 || !!pinned?.some((a) => 'ruler' in a);
  useEffect(() => {
    if (rulersListed) preloadRulers();
  }, [rulersListed]);

  const { events: eventHits, commands, ambiguous, zero, eventsBest, commandsBest } = useMemo(() => {
    const r = search(app.events, q, 8, ownWord);
    const found = q.trim() === '' ? [] : real(fuzzyFind(actions, (a) => [a.label, a.hint ?? '', a.group, a.aka ?? ''], q, 6, 1));
    // nine with nothing typed: the rulers joined the places to go, and Play stays on the list
    const cmds = q.trim() === '' ? actions.filter((a) => a.group !== 'Filter').slice(0, 9) : found.map((m) => m.item);
    return {
      events: r.kind === 'hits' || r.kind === 'zero' ? r.hits.slice(0, 8) : [],
      commands: cmds,
      ambiguous: r.kind === 'ambiguous' ? r : null,
      // "0": there is no such year. a line says so, over the entries either side of the year 1
      zero: r.kind === 'zero',
      // a year search has no score: it is exactly what was asked for
      eventsBest: r.kind === 'hits' ? (r.best ?? Infinity) : 0,
      commandsBest: found[0]?.score ?? 0,
    };
  }, [app.events, q, actions, ownWord]);

  // with nothing typed: the way back to the events open lately (newest first, the open one left
  // out), then the next turning point after this one that hasn't been read. typing hides both.
  // 'visited', not 'read': a few seconds open puts an event on the recent list, well short of what
  // the read marks count as read
  const recent = useRecent();
  const read = useReadLog();
  const memoryRows = useMemo<Row[]>(() => {
    const back = recent
      .filter((id) => id !== app.event.id)
      .map(eventIndexById)
      .filter((i) => i >= 0)
      .slice(0, 5);
    const rows: Row[] = back.map((i) => ({ kind: 'event', hit: { index: i, event: app.events[i] }, group: 'Recently visited' }));
    const next = app.events.findIndex((e, i) => i > app.index && e.weight === 3 && !read.has(e.id) && !back.includes(i));
    if (next >= 0) {
      const e = app.events[next];
      rows.push({ kind: 'event', hit: { index: next, event: e, note: plain(e.headline) }, group: 'Next turning point you haven’t read' });
    }
    return rows;
  }, [recent, read, app.event.id, app.index, app.events]);

  // one flat list so up/down crosses the section breaks, the best-matched kind first:
  // "rubicon" finds the Rubicon, "play" the Play command though "display" is in a
  // headline, "africa proconsularis" the region before events that only say Africa.
  // events lead on a near-tie: they are what the app is for, and "carthage" should open
  // with Carthage's story before the polity whose shorter name scores a little higher
  // the reading answers last and a little late, so its rows go after every other group whatever
  // the scores: arriving, they move no row above them and the highlight stays where it was
  const flat = useMemo(() => {
    const cmds: Row[] = commands.map((c) => ({ kind: 'cmd', cmd: c }));
    const read: Row[] = reading.hits.map((h) => ({ kind: 'read', hit: h }));
    const evs: Row[] = eventHits.map((h) => ({ kind: 'event', hit: h }));
    const places: Row[] = placeHits.map((p) => ({ kind: 'place', place: p }));
    const rulers: Row[] = rulerRows.map((r) => ({ kind: 'ruler', ruler: r }));
    // a ruler the words name is the answer: the man first, then the events about him, as a rule
    // (a name a letter out, "ceasar", used to list three towns called Caesarea in between)
    const top = named.length ? 1e9 : 0;
    const groups = [
      { best: top ? top : eventsBest * 1.1, rows: evs },
      { best: placeFound[0]?.score ?? 0, rows: places },
      { best: top ? top * 2 : (rulerFound[0]?.score ?? 0), rows: rulers },
      { best: commandsBest, rows: cmds },
    ];
    // with nothing typed the way back comes first, then the commands in their own order
    if (!q.trim()) return [...memoryRows, ...cmds];
    // a number on both sides of the year 1 is a question back, and nothing is listed under it until
    // it is answered: "476" used to show four rows that only had 476 in their dates
    if (ambiguous) return [];
    if (zero) return evs;
    const ranked = groups.sort((x, y) => y.best - x.best).flatMap((g) => g.rows);
    if (!pinned) return [...ranked, ...read];
    // a pinned question: its answers are the answer, each as the row it would be anyway (an event,
    // a ruler, a path), each kind under its heading once (pinnedFor groups them). no ranked event,
    // place or ruler follows: those are the rows that were wrong, "first emperor" finding Abritus.
    // a command that matches may stay, and the reading comes last as it always does
    const first: Row[] = [];
    for (const a of pinned) {
      if ('event' in a) {
        const i = eventIndexById(a.event);
        if (i >= 0) first.push({ kind: 'event', hit: { index: i, event: app.events[i] } });
      } else if ('ruler' in a) {
        // not there until the roster is: a moment after search opens
        const r = rulerList.find((x) => x.id === a.ruler);
        if (r) first.push({ kind: 'ruler', ruler: r });
      } else {
        const c = actions.find((x) => x.id === `tour-${a.path}`);
        if (c) first.push({ kind: 'cmd', cmd: c });
      }
    }
    const keys = new Set(first.map(rowKey));
    return [...first, ...cmds.filter((r) => !keys.has(rowKey(r))), ...read];
  }, [q, memoryRows, commands, eventHits, placeHits, eventsBest, commandsBest, placeFound, rulerFound, rulerRows, named, pinned, rulerList, actions, app.events, reading.hits, ambiguous, zero]);
  // what's drawn holds still while the sheet leaves: opening an event takes it out of the recent
  // rows, and the list reshuffled under the fade with the highlight on another row
  const shown = useHeld(flat, exit.leaving);

  useEffect(() => setCursor(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  // the rows in runs that share a heading, so each heading can name its group for a screen reader
  const runs = useMemo(() => {
    const out: { group: string; start: number; rows: typeof shown }[] = [];
    shown.forEach((row, i) => {
      const g =
        row.kind === 'cmd' ? row.cmd.group : row.kind === 'place' ? 'On the globe' : row.kind === 'ruler' ? 'Rulers' : row.kind === 'read' ? 'In the reading' : (row.group ?? 'Events');
      const last = out[out.length - 1];
      if (last && last.group === g) last.rows.push(row);
      else out.push({ group: g, start: i, rows: [row] });
    });
    return out;
  }, [shown]);

  // a finger is the main pointer: asked of the device, never the user-agent. a laptop with a touch
  // screen answers fine, and keeps its key
  const [touch] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);

  const listId = useId();
  const optionId = (i: number) => `${listId}-${i}`;

  const looking = reading.state === 'waiting' || reading.state === 'loading';
  // said once typing pauses, not on every key
  const count = useMemo(() => {
    if (!q.trim()) return '';
    if (ambiguous) return `${ambiguous.query} could be either side of the year 1: ${-ambiguous.bce} BCE or ${ambiguous.ce} CE`;
    if (zero) return NO_YEAR_ZERO;
    if (!flat.length) return looking ? 'Looking in the reading' : 'Nothing matches';
    const n = (k: number, one: string, many: string) => (k ? `${k} ${k === 1 ? one : many}` : '');
    // counted from the list itself: a pinned answer is a row whichever search would have found it
    const of = (kind: Row['kind']) => flat.filter((r) => r.kind === kind).length;
    return [
      n(of('event'), 'event', 'events'),
      n(of('place'), 'on the globe', 'on the globe'),
      n(of('ruler'), 'ruler', 'rulers'),
      n(of('read'), 'in the reading', 'in the reading'),
      n(of('cmd'), 'other result', 'other results'),
    ]
      .filter(Boolean)
      .join(', ');
  }, [q, ambiguous, zero, flat, looking]);
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    const t = window.setTimeout(() => setAnnounced(count), 600);
    return () => window.clearTimeout(t);
  }, [count]);

  // choosing BCE or CE removes the button that had focus; put it back in the field, where
  // the arrows and Enter work
  function pickYear(text: string) {
    setQ(text);
    inputRef.current?.focus();
  }

  function activate(i: number) {
    const row = flat[i];
    if (!row) return;
    if (row.kind === 'cmd') row.cmd.run();
    else if (row.kind === 'ruler') {
      const id = row.ruler.id;
      leaveWith(() => app.openRulers(id));
    } else if (row.kind === 'place') {
      const p = row.place;
      leaveWith(() => {
        if (p.kind === 'polity') app.setSelectedPolity(p.id.slice('polity:'.length));
        // a region opens its history in the reader, as a click on the globe does
        else if (p.kind === 'region') app.setSelectedRegion(p.id.slice('region:'.length) as RegionId);
        if (p.kind === 'zone' || p.kind === 'place' || p.kind === 'work' || p.kind === 'nature') {
          const id = p.id.slice(p.kind.length + 1);
          // a zone's spot is asked for now, for the one chosen
          const spot = p.kind === 'zone' ? world?.zoneSpot(id) : { at: p.at!, distance: p.distance! };
          // a wall, a road or a town is looked at in a year it stood, or the card floats over nothing
          const then = p.stood || p.event ? whenStood(app.events, app.index, p.stood ?? [], p.event) : -1;
          if (then >= 0 && then !== app.index) app.jumpFree(then);
          // and the globe says what is there when it lands
          if (spot) app.requestGlobe({ at: spot.at, distance: spot.distance, describe: { kind: p.kind, id } });
        } else app.requestGlobe({ at: p.at!, distance: p.distance! });
      });
    } else if (row.kind === 'read') {
      const { hit } = row;
      const eventId = app.events[hit.index].id;
      // a look from where the reader was, as a link inside the reading is: the way back holds, and
      // nothing goes in the address or the history entry (findTarget is memory only)
      leaveWith(() => {
        setFindTarget(findTargetOf(hit, eventId));
        app.jumpToEventId(eventId, { trail: true });
      });
    } else leaveWith(() => app.jumpFree(row.hit.index));
  }

  return (
    <div
      ref={exit.ref}
      className="veil-in dlg dlg-veil-search fixed inset-0 z-[60] flex items-stretch justify-center pt-[env(safe-area-inset-top,0px)] sm:items-start sm:p-4 sm:pt-[12vh]"
      {...exit.backdrop}
      onAnimationStart={exit.onAnimationStart}
      onAnimationEnd={exit.onAnimationEnd}
      data-leaving={exit.leaving ? '' : undefined}
      // Cmd-K again while it leaves keeps it, from where it was (dialogs.css)
      data-kept={exit.kept ? '' : undefined}
      inert={exit.leaving}
      role="dialog"
      // leaving, it is no longer modal: the keys go on to what's beneath
      aria-modal={!exit.leaving}
      aria-label="Search"
    >
      <div
        className="glass-strong plate-in flex w-full flex-col overflow-hidden sm:h-auto sm:max-w-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* the line under the field fades at both ends, warm where the typing is */}
        <div className="dlg-hair-gold flex shrink-0 items-center gap-2 border-b px-4">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`shrink-0 transition-colors ${q ? 'text-accent' : 'text-ink-dim'}`}>
            <circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.6 10.6 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            // names and years, not prose: a phone's spelling check underlined "rome" and its
            // keyboard capitalized the first letter of a search
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="none"
            // as much as the search reads (fuzzy.ts)
            maxLength={200}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              // Escape and Cmd-K never get here: the dialog takes them first, on the way down
              // (useExit). Tab goes on to the dialog's focus trap, which listens on the document:
              // stopped here, Shift+Tab from the field walked out of the dialog
              if (e.key === 'Tab') return;
              // the field keeps every other key from the app's shortcuts
              e.stopPropagation();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setCursor((c) => Math.min(flat.length - 1, c + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                activate(cursor);
              }
            }}
            placeholder="An event, a person, a place or a year"
            aria-label="Search events, places and years"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={shown.length > 0}
            aria-controls={listId}
            aria-activedescendant={shown.length ? optionId(Math.min(cursor, shown.length - 1)) : undefined}
            className="tnum h-14 w-full bg-transparent text-[15px] text-ink placeholder:text-ink-dim/70 focus:outline-none no-ring"
          />
          {/* on a phone search fills the screen and this is its only way out: .tap gives it a finger's 44px.
              a keycap names a key, and a touch screen has none: there it is a word */}
          {touch ? (
            <button type="button" onClick={exit.close} aria-label="Close search" className="btn-ghost tap shrink-0 rounded-md px-2 py-1 text-[13px] text-ink-dim">
              Close
            </button>
          ) : (
            <button type="button" onClick={exit.close} aria-label="Close search (Esc)" className="keycap dlg-key btn-ghost tap shrink-0 px-2 py-1 text-[11px] text-ink-dim">
              esc
            </button>
          )}
        </div>

        {/* tabIndex -1: Chrome and Firefox make a scroller with no tab stops in it a tab stop
            itself; the arrows in the field already move through it */}
        <div ref={listRef} tabIndex={-1} className="scroll-slim min-h-0 flex-1 overflow-y-auto py-1 sm:max-h-[56vh] sm:flex-none">
          {ambiguous && (
            <div className="px-3 py-2.5">
              <p className="text-[12.5px] text-ink-dim">
                There's a {ambiguous.query} on both sides of the year 1. Which one did you mean?
              </p>
              <div className="mt-2 flex gap-2">
                {/* grey, so grey on hover: only what is already gold turns gold */}
                <button
                  type="button"
                  onClick={() => pickYear(`${-ambiguous.bce} BCE`)}
                  className="dlg-btn tnum flex-1 rounded-lg py-2 text-[13px] text-ink!"
                >
                  {-ambiguous.bce} <span className="era-mark">BCE</span>
                </button>
                <button
                  type="button"
                  onClick={() => pickYear(`${ambiguous.ce} CE`)}
                  className="dlg-btn tnum flex-1 rounded-lg py-2 text-[13px] text-ink!"
                >
                  {ambiguous.ce} <span className="era-mark">CE</span>
                </button>
              </div>
            </div>
          )}

          {/* while the reading is still being looked through, nothing found yet is not "nothing" */}
          {zero && <p className="px-4 pb-1 pt-3 text-[12.5px] text-ink-dim">{NO_YEAR_ZERO}</p>}

          {/* anywhere: a pasted word with no space in it wraps inside the sheet */}
          {shown.length === 0 && !ambiguous && (
            <p className="px-3 py-6 text-center text-[13px] text-ink-dim [overflow-wrap:anywhere]">
              {looking ? 'Looking in the reading…' : <>Nothing here matches “{q}”. Try a year, a name, or a place.</>}
            </p>
          )}

          <div role="listbox" id={listId} aria-label="Results">
            {runs.map((run) => (
              <div key={`${run.group}-${run.start}`} role="group" aria-labelledby={`${listId}-g${run.start}`}>
                {/* hidden, or a screen reader says the heading twice: once naming the group, once as text */}
                <div
                  id={`${listId}-g${run.start}`}
                  aria-hidden="true"
                  className="eyebrow px-4 pb-1 pt-2.5 leading-[14.25px] text-ink-dim!"
                >
                  {run.group}
                </div>
                {run.rows.map((row, j) => {
                  const i = run.start + j;
                  const active = i === cursor;
                  const key = rowKey(row);
                  // an event's date is set in two lines (the year, then its qualifier); said as one.
                  // a sentence from the reading is said with the line that says where it is from
                  const named =
                    row.kind === 'event'
                      ? `${formatEventDate(row.hit.event)}, ${row.hit.event.title}${row.hit.note ? `. ${row.hit.note}` : ''}`
                      : row.kind === 'read'
                        ? readingLabel(row.hit, app.events[row.hit.index])
                        : row.kind === 'ruler'
                          ? `${row.ruler.name}, ${row.ruler.hint}${row.ruler.story ? `. Story, ${row.ruler.story}` : ''}`
                          : undefined;
                  return (
                    // not a button: the field keeps focus and points at the row, so a row is no
                    // tab stop, and a focusable one would end the dialog's Tab loop out of reach.
                    // a row takes the highlight when the mouse moves over it, not when it comes to
                    // lie under a mouse standing still: the list opening, filtering or scrolling
                    // beneath the pointer sends the row a mouseenter all the same, and Enter on the
                    // empty field then opened whatever the pointer rested on, not the first row
                    <div
                      key={key}
                      id={optionId(i)}
                      role="option"
                      aria-label={named}
                      aria-selected={active}
                      data-active={active}
                      onMouseMove={(e) => {
                        if (e.movementX || e.movementY) setCursor(i);
                      }}
                      onClick={() => activate(i)}
                      className="dlg-option flex min-h-[44px] w-full items-center gap-3 px-4 py-2 text-left"
                    >
                      {row.kind === 'read' ? (
                        <span className="min-w-0 flex-1 py-0.5">
                          {/* pieces, never markup: a matched word is its own element */}
                          <span className={`search-reading-sentence${row.hit.explained ? ' search-reading-explained' : ''}`}>
                            {/* a common mistake's own sentence is quoted, as the reading quotes it: said, not asserted */}
                            {row.hit.part === 'claim' && '“'}
                            {row.hit.pieces.map((p, k) =>
                              p.hit ? (
                                <span key={k} className="search-reading-hit">
                                  {p.text}
                                </span>
                              ) : (
                                <Fragment key={k}>{p.text}</Fragment>
                              )
                            )}
                            {row.hit.part === 'claim' && '”'}
                          </span>
                          <span className={`mt-0.5 block truncate text-[11px] ${active ? 'text-accent' : 'text-ink-dim'}`}>
                            {readingLine(row.hit, app.events[row.hit.index])}
                          </span>
                        </span>
                      ) : row.kind === 'place' ? (
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>{row.place.name}</span>
                          <span className="block truncate text-[11px] text-ink-dim">{row.place.hint}</span>
                        </span>
                      ) : row.kind === 'ruler' ? (
                        <>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>{row.ruler.name}</span>
                            <span className="tnum block truncate text-[11px] text-ink-dim">{row.ruler.hint}</span>
                          </span>
                          {/* a story to watch: the coin and the length, as the rulers' sheet marks them */}
                          {row.ruler.story && (
                            <span className="search-ruler-story flex shrink-0 items-center gap-2">
                              <StoryCoin id={row.ruler.id} size={20} />
                              <span className={`tnum text-[11.5px] ${active ? 'text-accent' : 'text-ink-dim'}`}>Story, {row.ruler.story}</span>
                            </span>
                          )}
                        </>
                      ) : row.kind === 'event' ? (
                        <>
                          {/* the year never wraps; its qualifier ('August 2', 'traditional') sits dim
                              beneath, so every row keeps the same rhythm. 'c.' is part of the date and
                              stays on its line: 94px, the widest, 'c. 1000–800 BCE', sets at about 92 */}
                          <span className="tnum w-[94px] shrink-0">
                            <span className={`block whitespace-nowrap text-[11px] font-medium transition-colors ${active ? 'text-accent' : 'text-ink-dim'}`}>
                              {formatEventNote(row.hit.event) === 'c.' ? `c. ${formatEventRange(row.hit.event)}` : formatEventRange(row.hit.event)}
                            </span>
                            {formatEventNote(row.hit.event) && formatEventNote(row.hit.event) !== 'c.' && (
                              <span className="block text-[10.5px] leading-tight text-ink-dim">{formatEventNote(row.hit.event)}</span>
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>
                              {row.hit.event.title}
                            </span>
                            {row.hit.note && (
                              <span className="block truncate text-[11px] text-ink-dim">{row.hit.note}</span>
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-[13.5px] ${active ? 'text-accent' : 'text-ink'}`}>
                              {row.cmd.label}
                            </span>
                            {row.cmd.hint && (
                              <span className="block truncate text-[11px] text-ink-dim">{row.cmd.hint}</span>
                            )}
                          </span>
                          {active && (
                            <span className="shrink-0 text-[10.5px] font-medium text-accent/85" aria-hidden="true">
                              Enter
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {reading.state === 'failed' && (
            <p className="px-4 pb-2.5 pt-2 text-[12px] text-ink-dim">The reading didn’t arrive, so only titles and places were searched.</p>
          )}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announced}
          </div>
        </div>
      </div>
    </div>
  );
}
