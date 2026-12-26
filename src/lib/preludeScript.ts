// the opening's film as data: where the camera is, the year, Rome's lands, what is drawn and
// what is said at each moment of its twenty-odd seconds. evaluated at a time, never fired, as a
// ruler's story is (src/stage/script.ts), so the same moment always gives the same picture and
// all of it can be tested without a globe. preludeRun.ts plays it

import { MOVEMENTS } from '../data/movements';
import type { GlobeFrame, LonLat, StoryLit, StoryMark, StoryRoute, StoryView } from '../globe/storyTypes';
import type { RomeEvent } from '../types';

/** how long it runs, seconds */
export const PRELUDE_S = 24.6;

/** the entry whose map it ends on: Rome at its widest, where the opening rests (useRomeGrows) */
export const PRELUDE_ENDS_ON = 'trajan-parthia-114ce';

const ROME: LonLat = [12.48, 41.89];
const CARTHAGE: LonLat = [10.32, 36.85];
// the Han capital of Trajan's day, where the world layer has it
const LUOYANG: LonLat = [112.62, 34.72];
const ANTIOCH: LonLat = [36.16, 36.2];

// the caravans' way from the Han capital to the Mediterranean, for the line the film draws when
// the works have no Silk Road of their own to lend it
const SILK: LonLat[] = [LUOYANG, [108.94, 34.27], [103.83, 36.06], [98.51, 39.74], [94.66, 40.14], [88.17, 39.02], [79.83, 37.07], [77.24, 38.42], [72.57, 37.0], [66.9, 36.76], [62.18, 37.66], [54.04, 36.17], [48.52, 34.8], [44.58, 33.09], [38.27, 34.55], ANTIOCH];

/**
 * where the works' Silk Road branches, the film takes the way south of the Taklamakan and over the
 * Pamirs by Bactra: the one that crosses the Kushans' land, which its last line names
 */
export const SILK_WAY = (course: string): boolean => /south of the Taklamakan|by Bactra/.test(course);

// where the camera has come to at each moment, seconds in. it flies from each to the next. the
// ends come from the globe, where it stands and where the card will leave it room
const SHOTS: { t: number; view: StoryView | null }[] = [
  { t: 0, view: null },
  // the Mediterranean from high up, then down to Latium
  { t: 3.6, view: { at: [14, 37], d: 2.3 } },
  { t: 6.2, view: { at: [12.6, 41.75], d: 0.17 } },
  // back a little, to hold Rome and Capua while the road between them is built; then the western
  // sea, Spain to Africa, for Hannibal's road, held until Carthage falls; then the empire whole
  { t: 9.6, view: { at: [13.5, 41.45], d: 0.36 } },
  { t: 11.6, view: { at: [7.5, 40.2], d: 1.05 } },
  { t: 14.4, view: { at: [7.5, 40.2], d: 1.05 } },
  { t: 18.2, view: { at: [17, 40.5], d: 1.62 } },
  // Rome to China, from over the Pamirs so that both ends are in the light, and back to Rome
  { t: 22.45, view: { at: [78, 36], d: 2.6 } },
  { t: PRELUDE_S, view: null },
];

// the year at each moment. it stands on the year a line names for as long as that line is read,
// and runs between: slowly up to the first road and through Hannibal's two years, fast from
// Carthage's fall to Trajan. the count may arrive under a line that names a year, and has
// hardly left that year before the line goes
const YEARS: [number, number][] = [
  [0, -1000],
  [3.8, -1000],
  [5.6, -753],
  [6.6, -753],
  [8.2, -312],
  [9.3, -312],
  [9.8, -264],
  [10.3, -218],
  [12.3, -216],
  [12.7, -202],
  [13.1, -146],
  [15.35, -146],
  [18.05, 114],
  [PRELUDE_S, 114],
];

// the years the world layer is asked for. every year of a run would redraw the whole planet's
// borders sixty times a second, so the world steps through these: each a year a road opens, a war
// ends or a province is made
export const PRELUDE_YEARS = [-1000, -753, -509, -396, -343, -312, -290, -272, -264, -241, -220, -218, -216, -202, -187, -168, -146, -133, -121, -118, -100, -66, -58, -50, -30, -25, -16, -12, 9, 14, 43, 85, 101, 109, 114];

// what it says, from when to when: a quarter of a second a word at the least
// the year stands at 114, where the corpus dates Trajan's eastern war from: the Gulf itself was
// reached in 116, so the line says when
export const LINES: [number, number, string][] = [
  [0.5, 4.0, 'About 1000 BCE. A few huts overlook the Tiber. Rome is still centuries away.'],
  [4.4, 6.9, '753 BCE. Romans date their city’s birth to this year.'],
  [7.2, 9.75, '312 BCE. Rome’s first great road heads south to Capua.'],
  [10.3, 12.7, '218 BCE. Hannibal leads his elephants across the Alps.'],
  [12.95, 15.75, '146 BCE. Two cities fall to Rome. Carthage and Corinth burn.'],
  [16.15, 19.7, 'By 116, Trajan’s army reaches the Persian Gulf. Rome is at its widest.'],
  [19.9, PRELUDE_S, 'Silk travels west from Han China, across the lands of the Kushans and Parthia, to Rome.'],
];

// the names on the globe: the app's own while the planet is whole, at the start and as the film
// hands the globe back; only the film's own while the years run, when any other would last a
// blink, and at the end, where four lands are named in the line's own words
const NAMES_OFF = 4.0;
const NAMES_BACK = PRELUDE_S;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before a, 1 after b */
const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** up between a and b, down between c and d */
const span = (t: number, a: number, b: number, c: number, d: number) => Math.min(ramp(t, a, b), 1 - ramp(t, c, d));
const ease = (u: number) => u * u * (3 - 2 * u);
// years on a line with no gap: 1 BCE is 0 and 1 CE is 1, so a run never shows a year 0
const toLine = (y: number) => (y < 0 ? y + 1 : y);
const fromLine = (l: number) => (l <= 0 ? l - 1 : l);

/** the year the film shows at a moment */
export function preludeYear(t: number): number {
  let i = YEARS.length - 1;
  while (i > 0 && YEARS[i][0] > t) i--;
  const [t0, y0] = YEARS[i];
  const next = YEARS[i + 1];
  if (!next) return y0;
  return fromLine(Math.round(toLine(y0) + (toLine(next[1]) - toLine(y0)) * ramp(t, t0, next[0])));
}

/**
 * one way along a route drawn in stretches (the Silk Road's branches round the desert and over
 * the Pamirs): from its easternmost start, each stretch followed by one that begins where it
 * ended. `prefer` says which to take where it branches, by the stretch's own words: at an end
 * with two ways on, and part way along, where a preferred stretch leaves from one of this one's
 * waypoints. the film's line runs along this, on the globe's own broken one
 */
export function trunkOf(stretches: readonly { readonly path: readonly LonLat[]; readonly course?: string }[], prefer: (course: string) => boolean = () => false): LonLat[] {
  const same = (a: LonLat, b: LonLat) => a[0] === b[0] && a[1] === b[1];
  const liked = (s: { course?: string }) => prefer(s.course ?? '');
  let at: (typeof stretches)[number] | undefined = [...stretches].sort((a, b) => b.path[0][0] - a.path[0][0])[0];
  const out: LonLat[] = [];
  const done = new Set<unknown>();
  while (at && !done.has(at)) {
    done.add(at);
    const here: (typeof stretches)[number] = at;
    // a preferred stretch that sets off from a waypoint of this one: this one is followed that far
    const off = stretches.find((s) => !done.has(s) && liked(s) && here.path.slice(1, -1).some((p) => same(p, s.path[0])));
    const upTo = off ? here.path.findIndex((p) => same(p, off.path[0])) : here.path.length - 1;
    out.push(...here.path.slice(out.length ? 1 : 0, upTo + 1));
    const on = stretches.filter((s) => !done.has(s) && same(s.path[0], here.path[upTo]));
    at = off ?? on.find(liked) ?? on[0];
  }
  return out;
}

export interface PreludeAt {
  frame: GlobeFrame;
  seconds: number;
  leaving: boolean;
  lineLeaving: boolean;
  /** the share of the card’s room kept clear at either end */
  card: number;
  /** the year to show, which runs smoothly where the world's own (frame.year) steps */
  year: number;
  /** what it is saying, '' between lines */
  line: string;
}

export interface Prelude {
  cast: { routes: StoryRoute[]; marks: StoryMark[]; lit: StoryLit[]; works: true };
  /** each view it comes to, with when, for asking for its imagery ahead */
  shots: { t: number; view: StoryView }[];
  at(t: number): PreludeAt;
}

/**
 * the film for this corpus, from where the camera stands. `events` gives Rome's lands (every
 * entry that changes the map, up to the one it ends on) and the two battlefields; `silk` is the
 * Silk Road's course where the works have one, so the film's line runs on the globe's own
 */
export function makePrelude(o: { start: StoryView; end: StoryView; compact?: boolean; events: readonly RomeEvent[]; silk?: readonly LonLat[] }): Prelude {
  const shots = SHOTS.map(({ t, view }) => {
    if (!view) return { t, view: t === 0 ? o.start : o.end };
    // give Italy a little more room on a phone. keep the four names on the silk road at full size
    return { t, view: o.compact && view.d <= 1.05 ? { ...view, d: view.d * 1.14 } : view };
  });
  const site = (id: string, fallback: LonLat): LonLat => o.events.find((e) => e.id === id)?.markers?.[0]?.at ?? fallback;
  const cannae = site('cannae-216bce', [16.13, 41.31]);
  const march: LonLat[] = [...(MOVEMENTS['hannibal-alps-218bce']?.[0]?.path ?? []), site('trasimene-217bce', [12.1, 43.13]), cannae];
  const last = o.events.findIndex((e) => e.id === PRELUDE_ENDS_ON);
  const steps = o.events.filter((e, i) => i <= last && Object.keys(e.control).length > 0).map((e) => ({ year: e.year, id: e.id }));

  const routes: StoryRoute[] = [
    { id: 'march', path: march, ink: '--color-rival-carthage', width: 3 },
    // from the Han capital of Trajan's day, which was Luoyang; the caravans' road began further
    // west. cool, as a trade route is on the globe: the gold is Rome's, and Rome did not reach China
    { id: 'silk', path: o.silk?.length ? [LUOYANG, ...o.silk] : SILK, ink: '--color-route', width: 2.6 },
  ];
  const marks: StoryMark[] = [
    { id: 'rome', at: ROME, text: 'Rome', glyph: 'founding' },
    { id: 'carthage', at: CARTHAGE, text: 'Carthage', glyph: 'city' },
    { id: 'cannae', at: cannae, text: 'Cannae', glyph: 'battle' },
    // the last line's four lands, each named in its words: on a phone the globe's own names
    // had room for one of them
    // Rome's on Latium, where the globe always writes it (the engine puts a story's name for Rome
    // where romeName would): an empire's name over Anatolia read as a claim about Anatolia
    { id: 'rome-land', at: [12.7, 41.7], text: 'Rome', glyph: 'land', ink: '--color-accent' },
    // (each on its own land south of the silk's line, which would strike a name through, and far
    // enough apart east to west to stand side by side on the narrowest phone. a people's name
    // has no article on the globe)
    { id: 'parthia-land', at: [52.5, 31.5], text: 'Parthia', glyph: 'land' },
    { id: 'kushan-land', at: [73.5, 31.8], text: 'Kushans', glyph: 'land' },
    // a little west of the globe's own: on a phone the name ran off the planet's lit side
    { id: 'han-land', at: [107.5, 31], text: 'Han China', glyph: 'land' },
  ];
  // the three powers between Rome and the sea of China, each in its own family's color
  const lit: StoryLit[] = [
    { id: 'parthia', target: { kind: 'polity', id: 'parthia' }, ink: '--color-rival-parthia' },
    { id: 'kushan', target: { kind: 'polity', id: 'kushan' }, ink: '--color-world-central-asian' },
    { id: 'han', target: { kind: 'polity', id: 'eastern-han' }, ink: '--color-world-chinese' },
  ];

  function at(time: number): PreludeAt {
    const t = Math.min(PRELUDE_S, Math.max(0, time));
    let i = shots.length - 2;
    while (i > 0 && shots[i].t > t) i--;
    const a = shots[i];
    const b = shots[i + 1];
    const year = preludeYear(t);
    let world = PRELUDE_YEARS[0];
    for (const y of PRELUDE_YEARS) if (y <= year) world = y;
    // from the story's first entry, not from whatever the app had open: asked for again from
    // About (a reload that keeps the reader's entry), the film began over that entry's lands
    // (Italy Roman in 1000 BCE)
    let roman: string | null = o.events[0]?.id ?? null;
    for (const s of steps) if (s.year <= year) roman = s.id;
    const lit = (from: number) => ({ o: span(t, from, from + 0.8, 23.0, 24.2), pulse: 1 - ramp(t, from + 0.4, from + 1.8) });
    const room = span(t, 0, 1.65, 22.6, PRELUDE_S);
    const line = LINES.find(([from, to]) => t >= from && t < to);
    return {
      year,
      seconds: Math.ceil((PRELUDE_S * 1000 - t * 1000) / 1000),
      leaving: t >= PRELUDE_S - 0.42,
      card: 1 - ease(room),
      line: line?.[2] ?? '',
      lineLeaving: !!line && t >= line[1] - 0.2,
      frame: {
        view: { from: a.view, to: b.view, u: ease(ramp(t, a.t, b.t)) },
        year: world,
        flowing: t < 18.65,
        roman,
        // Hannibal's road goes as Carthage falls, and is gone before the silk's begins
        routes: { march: t < 13.6 ? ramp(t, 10.3, 12.3) : 0, silk: ramp(t, 19.6, 22.4) },
        routesO: t < 16 ? 1 - ramp(t, 13.0, 13.6) : 1 - ramp(t, 23.2, 24.2),
        marks: {
          rome: span(t, 5.3, 5.9, 9.2, 9.7),
          // Carthage keeps its name while the line about its end is read
          carthage: span(t, 9.9, 10.4, 15.0, 15.5),
          cannae: span(t, 12.1, 12.5, 12.9, 13.4),
          'rome-land': span(t, 17.2, 17.9, 23.0, 23.6),
          'parthia-land': span(t, 18.9, 19.5, 23.0, 23.6),
          'kushan-land': span(t, 19.2, 19.8, 23.0, 23.6),
          'han-land': span(t, 19.5, 20.1, 23.0, 23.6),
        },
        lit: { parthia: lit(18.5), kushan: lit(18.8), han: lit(19.1) },
        names: t < NAMES_OFF || t >= NAMES_BACK ? 'all' : 'story',
      },
    };
  }

  return { cast: { routes, marks, lit, works: true }, shots, at };
}
