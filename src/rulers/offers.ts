// the reading's way to the stories, without the roster: which story an event or a power of the wider
// world leads to, who exists and whose story is written. made from the roster by
// scripts/build-ruler-index.mjs into offers.gen.ts (a few kilobytes), which the reading loads at idle;
// the roster itself (about 120 KB) comes only with the rulers sheet, search or a ruler's address.
// it also carries the table of reigns: Rome's own rulers with their years, a line each, so the
// year over the globe can say who ruled then. types only from elsewhere (and the eras' years, which
// first paint has anyway), so the generator can bundle this file on its own

import type { StyleId } from '../stage/script';
import { ERAS } from '../types';
import type { Ruler, RulerEra } from './types';

/** a story the reading can offer: whose, how long, how it is told, and the reign's years */
export interface StoryOffer {
  readonly id: string;
  readonly name: string;
  readonly minutes: number;
  readonly look: StyleId;
  /** how it is told, in a few words after its length: '5 min, carved in marble relief' */
  readonly told: string;
  readonly from: number;
  readonly to: number;
}

// how each look is said on the reading's story card. a few words, a reader's words, about what
// the pictures are made of; the ruler's own page says it at more length (LOOKS in view/model.ts)
export const TOLD: Readonly<Record<StyleId, string>> = {
  cinema: 'told in painted silhouettes, like a film',
  'vase-black': 'painted on a black-figure pot',
  'vase-red': 'painted on a red-figure pot',
  relief: 'carved in marble relief',
  mosaic: 'laid in a floor mosaic',
  'gold-mosaic': 'set in gold mosaic',
  fresco: 'painted on a Roman wall',
  coin: 'struck on coins',
  papyrus: 'drawn in ink on papyrus',
  ink: 'drawn in pen and ink',
  theatre: 'played as a farce on a lit stage',
  shadow: 'played by shadow puppets',
  blueprint: 'drawn on an architect’s sheet',
  stone: 'cut in stone',
  woodcut: 'cut as an old woodcut',
};

/** what the reading asks of the rulers */
export interface StoryIndex {
  /** the roster has this id */
  known(id: string): boolean;
  /** a featured ruler whose story is written */
  playable(id: string): boolean;
  /** the story an event in the reading leads to: the ruler whose events it is among (the one reigning that year, if several) */
  forEvent(eventId: string, year: number): StoryOffer | null;
  /** the story a power of the wider world leads to: its ruler reigning that year, else the one nearest in time */
  forPolity(polityId: string, year: number): StoryOffer | null;
  /** every story whose reign runs into these years, in the roster's order (an era's opening lists them) */
  within(from: number, to: number): StoryOffer[];
  /** the corpus events a story's ruler is among (the timeline's coin stands on one). not in time
   * order: an event an earlier ruler's story names too keeps that ruler's place, and the index has no years */
  eventsOf(id: string): readonly string[];
  /** who ruled Rome in a year, as the line under the era's name says it; null where the roster has no one and it is not the Republic */
  ruledIn(year: number): Ruled | null;
}

/** one of Rome's own rulers in the table of reigns: the role as the roster says it, the first and last year, and 1 where the dates are the tradition's (the kings) */
export type ReignRow = readonly [id: string, name: string, role: string, from: number, to: number, legend?: 1];

/** the line that says who ruled: its words in order, a ruler's name carrying the id its press opens */
export interface Ruled {
  readonly parts: readonly { readonly text: string; readonly id?: string }[];
  /** the whole line: 'Titus, emperor' */
  readonly text: string;
}

// Rome's own rulers, by the group the roster files each under: its kings, the Republic's men who
// ruled alone, and the emperors of every period, both courts. the roster's Greeks (Philip,
// Alexander, Pyrrhus, Cleopatra) ruled other realms and are never named as Rome's. a group listed
// here rather than 'everyone but the Greeks', so a new group is left out until someone decides
const ROMES_OWN: ReadonlySet<RulerEra> = new Set<RulerEra>(['kings', 'republic', 'principate', 'crisis', 'late', 'west', 'east']);

/** the table of reigns from the roster, in its order */
export function reignsOf(roster: readonly Ruler[]): ReignRow[] {
  // a folded partner's years come after the entry's own, and a press on the name opens the entry
  return roster
    .filter((r) => ROMES_OWN.has(r.era))
    .flatMap((r): ReignRow[] => [r.legend ? [r.id, r.name, r.role, r.from, r.to, 1] : [r.id, r.name, r.role, r.from, r.to], ...(r.lineYears ?? []).map(([name, from, to]): ReignRow => [r.id, name, r.role, from, to])]);
}

// the Republic's years, from the eras that carry its name: 509 to 44 BCE. the Triumviral years after
// them (43 to 28 BCE) are not called the Republic here, and the roster has no one man for them
// (the triumvirs are not in it): the line says nothing rather than something arguable
const REPUBLIC = ERAS.filter((e) => e.id.endsWith('republic'));
const REPUBLIC_FROM = REPUBLIC[0].start;
const REPUBLIC_TO = REPUBLIC[REPUBLIC.length - 1].end;

/** the year Theodosius I died and his sons' two courts became a lasting division */
const DIVIDED = 395;

/**
 * who ruled Rome in a year, from the table of reigns. it only ever says what the roster's years
 * say, and a year is all it knows:
 *   one ruler           'Titus, emperor'; a king, whose dates are the tradition's, 'Numa, king by tradition'
 *   two                 'Diocletian and Maximian'; 'Augustus, then Tiberius' where the first reign
 *                       ends in the year the second begins (which of them an event of that year
 *                       fell under, a year cannot say)
 *   three or four       every one, in the roster's order: 'Galba, Otho, Vitellius and Vespasian'
 *   five or more        the first two and no count: 'Maximian, Constantius I and others'
 *   two courts, from 395  the roster's order, but an emperor in the East after any other: 'Honorius and Arcadius'
 *   no one, 509 to 44 BCE   'The Republic'
 *   no one otherwise    null (no line)
 */
export function ruledIn(reigns: readonly ReignRow[], year: number): Ruled | null {
  // from the division of 395 the western court is named first, whatever the roster's order: the
  // story told here is the West's until 476, and the year its last emperor was deposed began
  // 'Zeno, Basiliscus', with Romulus Augustulus last. before 395 the roster's
  // order stands (it is the order they came to power): at Adrianople Valens is the senior emperor
  const east = (r: ReignRow) => (year >= DIVIDED && /in the East$/.test(r[2]) ? 1 : 0);
  const now = reigns.filter((r) => year >= r[3] && year <= r[4]).sort((a, b) => east(a) - east(b));
  const line = (parts: Ruled['parts']): Ruled => ({ parts, text: parts.map((p) => p.text).join('') });
  const name = (r: ReignRow) => ({ text: r[1], id: r[0] });
  if (!now.length) return year >= REPUBLIC_FROM && year <= REPUBLIC_TO ? line([{ text: 'The Republic' }]) : null;
  const [a, b] = now;
  if (now.length === 1) {
    // the last king's last year is the Republic's first
    const after = a[4] === year && year === REPUBLIC_FROM ? ', then the Republic' : '';
    return line([name(a), { text: `, ${a[2]}${a[5] ? ' by tradition' : ''}${after}` }]);
  }
  if (now.length === 2) {
    const follows = a[4] === year && b[3] === year;
    const tail = a[5] && b[5] ? [{ text: ', kings by tradition' }] : [];
    return line([name(a), { text: follows ? ', then ' : ' and ' }, name(b), ...tail]);
  }
  // three or four are each named, so the ruler an entry is about is never the one left out
  // ('Claudius Gothicus, Quintillus and 1 more' hid Aurelian in his own entry) and each can be
  // opened. past four the line would not fit, and it gives no number: the roster folds some
  // co-rulers into another's entry without years (Geta, Saloninus), so a count could be short
  if (now.length <= 4) {
    const last = now.length - 1;
    return line(now.flatMap((r, i) => (i === 0 ? [name(r)] : [{ text: i === last ? ' and ' : ', ' }, name(r)])));
  }
  return line([name(a), { text: ', ' }, name(b), { text: ' and others' }]);
}

/** a story that can be offered: name, minutes, the reign's first and last years, and its look */
export type OfferRow = readonly [name: string, minutes: number, from: number, to: number, look: StyleId];

/** the index as data, as the generator writes it */
export interface Offers {
  /** every ruler's id, in the roster's order */
  readonly known: readonly string[];
  /** every featured ruler whose story is written, by id */
  readonly stories: Readonly<Record<string, OfferRow>>;
  /** event id to the stories whose events name it, in the roster's order */
  readonly events: Readonly<Record<string, readonly string[]>>;
  /** world polity to its rulers' stories, in the roster's order */
  readonly polities: Readonly<Record<string, readonly string[]>>;
  /** Rome's own rulers and their years, in the roster's order */
  readonly reigns: readonly ReignRow[];
}

/** the index's data from the roster and the stories written (the generator, and the test that it is current) */
export function offersOf(roster: readonly Ruler[], written: (id: string) => boolean): Offers {
  const stories: Record<string, OfferRow> = {};
  const events: Record<string, string[]> = {};
  const polities: Record<string, string[]> = {};
  for (const r of roster) {
    if (r.tier !== 'featured' || !r.story || !written(r.id)) continue;
    stories[r.id] = [r.name, r.story.minutes, r.from, r.to, r.story.style];
    for (const e of r.events) {
      const list = (events[e] ??= []);
      if (!list.includes(r.id)) list.push(r.id);
    }
    if (r.polity) (polities[r.polity] ??= []).push(r.id);
  }
  return { known: roster.map((r) => r.id), stories, events, polities, reigns: reignsOf(roster) };
}

// how far a year lies outside a reign (0 inside it)
const distance = (row: OfferRow, year: number) => (year < row[2] ? row[2] - year : year > row[3] ? year - row[3] : 0);
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** the lookups over the data: the same answers the roster's own index gives (rulerIndex.ts uses these too) */
export function storyIndexOf(data: Offers): StoryIndex {
  const known = new Set(data.known);
  const offer = (id: string): StoryOffer => {
    const [name, minutes, from, to, look] = data.stories[id];
    return { id, name, minutes, look, told: TOLD[look] ?? '', from, to };
  };
  // each story's events, the other way round from the data's map
  const byStory = new Map<string, string[]>();
  for (const [e, ids] of Object.entries(data.events)) for (const id of ids) (byStory.get(id) ?? byStory.set(id, []).get(id)!).push(e);
  return {
    known: (id) => known.has(id),
    playable: (id) => own(data.stories, id),
    forEvent(eventId, year) {
      const list = own(data.events, eventId) ? data.events[eventId] : null;
      if (!list?.length) return null;
      // the one reigning that year; or the first whose events name it (an event a ruler's life
      // leads into, told before his reign: Caesar's Gaul)
      return offer(list.find((id) => distance(data.stories[id], year) === 0) ?? list[0]);
    },
    forPolity(polityId, year) {
      const list = own(data.polities, polityId) ? data.polities[polityId] : [];
      let best: string | null = null;
      for (const id of list) if (best === null || distance(data.stories[id], year) < distance(data.stories[best], year)) best = id;
      return best === null ? null : offer(best);
    },
    // a reign that only touches the years at an end (Caesar's ends in 44, as the Triumviral begins)
    // belongs to the era beside them
    within(from, to) {
      return Object.keys(data.stories)
        .filter((id) => data.stories[id][2] < to && data.stories[id][3] > from)
        .map(offer);
    },
    eventsOf: (id) => byStory.get(id) ?? [],
    ruledIn: (year) => ruledIn(data.reigns, year),
  };
}
