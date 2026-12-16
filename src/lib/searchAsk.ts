// what search knows before it ranks anything: the questions a newcomer really types, each pinned
// to its best answers, and whether the words are a ruler's name. both lead the list; the ranked
// search (search.ts, fuzzy.ts) fills in under them. no data of its own beyond the table: the
// events and the rulers are handed in, so nothing here brings the roster with it

import { nearWord, STOPWORDS } from './fuzzy';

export type Answer = { readonly event: string } | { readonly ruler: string } | { readonly path: string };

export interface Pin {
  /** the ways it is asked; matched on the words that matter, in any order */
  readonly asks: readonly string[];
  /** event ids, ruler ids and a path's id, best first */
  readonly answers: readonly Answer[];
}

const event = (id: string): Answer => ({ event: id });
const ruler = (id: string): Answer => ({ ruler: id });
const path = (id: string): Answer => ({ path: id });

// a table of real questions, not a second search engine: each is one the ranked search answers
// badly, because the answer's title shares no word with it ("first emperor" is Augustus) or shares
// its words with a dozen others ("fall of rome" and every town that fell). searchAsk.test.ts
// checks every id against the corpus, the roster and the paths
export const PINNED: readonly Pin[] = [
  {
    asks: [
      'fall of rome',
      'when did rome fall',
      'how did rome fall',
      'end of rome',
      'when did rome end',
      'end of the roman empire',
      'fall of the roman empire',
      'when did the roman empire fall',
      'when did the roman empire end',
    ],
    answers: [event('odoacer-476ce'), event('why-west-fell-565ce'), event('east-continues-1453'), path('why-west-fell')],
  },
  {
    asks: ['why did rome fall', 'why rome fell', 'why did the roman empire fall', 'why did rome end', 'why did the roman empire end'],
    answers: [event('why-west-fell-565ce'), event('odoacer-476ce'), path('why-west-fell')],
  },
  {
    asks: ['first emperor', 'first roman emperor', 'first emperor of rome', 'who was the first emperor'],
    answers: [ruler('augustus'), event('first-settlement-27bce')],
  },
  {
    asks: ['last emperor', 'last roman emperor', 'last emperor of rome', 'who was the last emperor'],
    answers: [ruler('romulus-augustulus'), ruler('constantine-xi'), event('odoacer-476ce')],
  },
  {
    asks: ['founding of rome', 'foundation of rome', 'who founded rome', 'when was rome founded', 'how was rome founded'],
    answers: [event('rome-founding-753bce'), ruler('romulus')],
  },
  {
    asks: ['first king', 'first king of rome', 'who was the first king'],
    answers: [ruler('romulus'), event('rome-founding-753bce')],
  },
  {
    asks: ['last king', 'last king of rome', 'who was the last king'],
    answers: [ruler('tarquin-the-proud'), event('expulsion-509bce')],
  },
  {
    asks: [
      'ides of march',
      'caesar’s death',
      'death of julius caesar',
      'who killed caesar',
      'who killed julius caesar',
      'caesar assassination',
      'assassination of julius caesar',
      'caesar murder',
      'caesar killed',
    ],
    answers: [event('assassination-44bce')],
  },
  {
    asks: [
      'fall of the republic',
      'end of the republic',
      'death of the republic',
      'how did the republic fall',
      'how did the republic die',
      'how did the republic end',
      'when did the republic end',
      'fall of the roman republic',
      'end of the roman republic',
      'why did the republic fall',
      'why did the republic die',
      'why did the republic end',
    ],
    answers: [path('republic-death'), event('rubicon-49bce'), event('actium-31bce'), event('first-settlement-27bce')],
  },
  {
    asks: ['first christian emperor', 'first christian roman emperor', 'who was the first christian emperor'],
    answers: [ruler('constantine-i'), event('milvian-312ce')],
  },
  {
    asks: [
      'last emperor of the east',
      'last eastern emperor',
      'last eastern roman emperor',
      'last byzantine emperor',
      'who was the last byzantine emperor',
      'last emperor of constantinople',
    ],
    answers: [ruler('constantine-xi'), event('east-continues-1453')],
  },
  {
    asks: ['sack of rome', 'rome sacked', 'when was rome sacked', 'who sacked rome'],
    answers: [event('alaric-sack-410ce'), event('vandal-sack-455ce'), event('gallic-sack-390bce')],
  },
  {
    // Senatus Populusque Romanus, the Senate and the People of Rome: the Republic's name for its state.
    // the Republic's beginning, and the law that made the People's votes bind everyone
    asks: ['spqr', 'senate and people of rome', 'senate and the people of rome', 'senatus populusque romanus'],
    answers: [event('expulsion-509bce'), event('lex-hortensia-287bce')],
  },
  {
    asks: ['elephants', 'elephant', 'war elephants'],
    answers: [event('hannibal-alps-218bce'), event('pyrrhus-280bce'), event('zama-202bce'), event('hydaspes-326bce')],
  },
];

const split = (s: string) => s.toLowerCase().split(/\W+/).filter(Boolean);
// a word without a last s, on both sides of the match: "caesars death", typed without its
// apostrophe, is "caesar's death", and "elephants" is "elephant"
const singular = (w: string) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);

/**
 * a question as its words that matter, in a fixed order: "when did rome fall" and "fall of rome"
 * are the same two. "why" is kept, the one small word that changes the answer
 */
export function askKey(q: string): string {
  const words = split(q.slice(0, 200))
    .filter((w) => w === 'why' || !STOPWORDS.has(w))
    .map(singular);
  return [...new Set(words)].sort().join(' ');
}

const kindOf = (a: Answer) => ('event' in a ? 'event' : 'ruler' in a ? 'ruler' : 'path');

/**
 * answers as the list shows them: each kind together, so its heading is said once. the kinds come
 * in the order of their first answer, and within a kind the table's order stands
 */
export function grouped(answers: readonly Answer[]): Answer[] {
  const kinds = [...new Set(answers.map(kindOf))];
  return kinds.flatMap((k) => answers.filter((a) => kindOf(a) === k));
}

const byKey = new Map<string, readonly Answer[]>();
for (const p of PINNED) for (const a of p.asks) byKey.set(askKey(a), grouped(p.answers));

/**
 * the pinned answers to a question, best first and each kind together, or null when it is not one
 * of the table's. they are the answer: search lists no other event, place or ruler under them
 */
export function pinnedFor(q: string): readonly Answer[] | null {
  const k = askKey(q);
  return (k && byKey.get(k)) || null;
}

// entries that are an argument about the story rather than a moment in it. the corpus files each
// at a year so the timeline has somewhere to put it (the argument over the West stands at 565, the
// end of Justinian's reign), and in a list of results that year reads as the date of an event: 89
// years after the fall, it looked like a mistake. search labels them Essay and gives no year
export const ESSAYS: ReadonlySet<string> = new Set(['why-west-fell-565ce']);

/** an entry that is an essay, not an event: listed without a year */
export const isEssay = (id: string): boolean => ESSAYS.has(id);

/**
 * a question that asks for an explanation: "why did rome fall", "how did the republic die", "how
 * was rome governed". a path or an essay answers it better than any one event, so they lead. "when"
 * and "who" ask for a date and a name, and keep the event or the ruler first
 */
export function asksWhy(q: string): boolean {
  const words = split(q.slice(0, 200));
  return words.includes('why') || words[0] === 'how';
}

/** a question's answers with the paths, then the essays, ahead of the rest; the table's order otherwise */
export function explainFirst(answers: readonly Answer[]): Answer[] {
  const rank = (a: Answer) => ('path' in a ? 0 : 'event' in a && isEssay(a.event) ? 1 : 2);
  // a stable sort: within a rank the table's order stands
  return [...answers].sort((a, b) => rank(a) - rank(b));
}

/** what a ruler is found by: the name a reader knows, and the other names they go by */
export interface Named {
  readonly id: string;
  readonly name: string;
  readonly aka?: readonly string[];
}

// words that ask about a ruler without naming one: "augustus story", "emperor nero", "king numa"
const ABOUT = new Set(['story', 'stories', 'emperor', 'king', 'queen']);
// "ii" and "xi" name nobody on their own
const NUMERAL = /^[ivx]+$/;

const nameCache = new WeakMap<Named, { own: string[]; all: Set<string> }>();
function namesOf(r: Named) {
  let n = nameCache.get(r);
  if (!n) {
    const own = split(r.name).filter((w) => !STOPWORDS.has(w));
    n = { own, all: new Set([...own, ...split((r.aka ?? []).join(' ')).filter((w) => !STOPWORDS.has(w))]) };
    nameCache.set(r, n);
  }
  return n;
}

/**
 * the rulers a query names, best first: every word of it (small words and "story" aside) is a
 * whole word of the ruler's name or of another name they go by. "caesar" is Julius Caesar,
 * "octavian" Augustus, "augustus story" Augustus. the one whose whole name it is comes first
 * ("constantine" is Constantine before Constantine XI), then those with a story to watch, then the
 * roster's order, which is time's.
 *
 * with nobody named exactly, a word a slip away from a name counts too ("ceaser", "augustas"),
 * unless it is a word in its own right: one the site uses as typed (`used`: an event's title, a
 * place's name, the reading) or an ordinary word of the language (ORDINARY). "marius" is a slip
 * from Marcus, "caesarea" from Caesar, "trojan" from Trajan, "several" from Severus, and none of
 * them is him. until `used` can be answered (the reading is not here yet) no slip is read at all.
 */
export function rulersNamed<T extends Named>(
  q: string,
  rulers: readonly T[],
  hasStory: (id: string) => boolean,
  /** whether the site uses the word as typed, so it is no slip; null while that cannot be told yet */
  used: ((word: string) => boolean) | null = null
): T[] {
  const words = [...new Set(split(q.slice(0, 200)).filter((w) => !STOPWORDS.has(w) && !ABOUT.has(w)))];
  if (!words.length || words.length > 4 || !words.some((w) => w.length >= 3 && !NUMERAL.test(w))) return [];

  let found = rulers.filter((r) => words.every((w) => namesOf(r).all.has(w)));
  if (!found.length && used) {
    const slips = new Map(words.map((w) => [w, w.length >= 5 && !ORDINARY.has(w) && !used(w)]));
    found = rulers.filter((r) => {
      const { all } = namesOf(r);
      let slipped = false;
      for (const w of words) {
        if (all.has(w)) continue;
        if (!slips.get(w)) return false;
        let near = false;
        for (const n of all) if (n.length >= 5 && nearWord(w, n)) near = true;
        if (!near) return false;
        slipped = true;
      }
      return slipped;
    });
  }
  const rank = (r: T) => {
    const { own } = namesOf(r);
    if (own.length === words.length && own.every((w) => words.includes(w))) return 0;
    return hasStory(r.id) ? 1 : 2;
  };
  // a stable sort: within a rank the roster's order stands
  return [...found].sort((a, b) => rank(a) - rank(b));
}

// an office named alone ("emperor", "kings", "roman emperor"): the words the roster's roles use
const ROLES = new Set(['emperor', 'king', 'queen', 'dictator']);

/**
 * the rulers an office names when it is asked for alone: its first holder in the roster (Augustus
 * for "emperor", Romulus for "king"), then those with a story to watch, then the rest, each in the
 * roster's order, which is time's. [] for anything else
 */
export function rulersInRole<T extends { readonly id: string; readonly role: string }>(
  q: string,
  rulers: readonly T[],
  hasStory: (id: string) => boolean
): T[] {
  const words = split(q.slice(0, 200))
    .filter((w) => !STOPWORDS.has(w) && w !== 'roman' && w !== 'rome')
    .map(singular);
  if (words.length !== 1 || !ROLES.has(words[0])) return [];
  const [first, ...rest] = rulers.filter((r) => split(r.role).includes(words[0]));
  if (!first) return [];
  return [first, ...rest.filter((r) => hasStory(r.id)), ...rest.filter((r) => !hasStory(r.id))];
}

// ordinary words, and a few names, that are one slip from a ruler's name and that the site itself
// never uses (the ones it does use, `used` already knows: several, serious, versus, trojan, nerve,
// tactics, majority and seventy more). found by running every word of /usr/share/dict/words
// through the slip rule against every ruler's name, and keeping the ones a person might really type
const ORDINARY: ReadonlySet<string> = new Set(
  (
    // Chlorus, Carinus and Carus, Commodus, Domitian, Florian
    'chorus curious cyrus camus caries carpus carouse commons commode dominion florist florin ' +
    // "the Great" and Gratian, Jovian, Marcian and Maximian, Marcus, Maximus
    'greet greatly gratify grating jovial martial magician marquis maximize maximal minimus ' +
    // Sulla, Tacitus, Thrax, Valens, Glycerius, Constans, "the Apostate", Lucius, Decius
    'sully tacitly taciturn thorax valence glycerin glycerine constancy apostasy luscious devious ' +
    // Gallus, Probus, "the Proud", Superbus, Tullus, Nerva
    'gallium profuse proudly superbly tumulus nervy'
  ).split(' ')
);

/** an ordinary word of the language that happens to be a slip from a ruler's name */
export const ordinaryWord = (word: string): boolean => ORDINARY.has(word);

/** whether a word is some name's own whole word: a place's, so "caesarea" and "augusta" are towns, not slips */
export function wholeWords(names: readonly string[]): (word: string) => boolean {
  const all = new Set(names.flatMap(split));
  return (w) => all.has(w);
}

const wordCache = new WeakMap<object, (word: string) => boolean>();
/** for rulersNamed's `used`: whether a word starts a word in some event's title or headline. built once for a list */
export function eventWords(events: readonly { readonly title: string; readonly headline: string }[]): (word: string) => boolean {
  let test = wordCache.get(events);
  if (!test) {
    const words = [...new Set(events.flatMap((e) => split(`${e.title} ${e.headline}`)))];
    const memo = new Map<string, boolean>();
    test = (w) => {
      let v = memo.get(w);
      if (v === undefined) {
        v = words.some((t) => t.startsWith(w));
        if (memo.size > 2000) memo.clear();
        memo.set(w, v);
      }
      return v;
    };
    wordCache.set(events, test);
  }
  return test;
}
