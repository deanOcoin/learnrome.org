// scored in four tiers: exact substring > query words found as word prefixes (or within a
// typo of one) > letter subsequence. the middle tier is what a beginner's queries land in:
// "why did the punic wars start", "hadrian wall", "agustus"

export interface FuzzyHit<T> {
  item: T;
  score: number;
}

/** the subsequence tier scores at or below this; anything above it is a real match */
export const SUBSEQUENCE_MAX = 10;

// words a question carries that say nothing about what it's after. dropped before matching when
// other words remain, so "fall" alone does not decide "when did rome fall"
export const STOPWORDS: ReadonlySet<string> = new Set([
  'the', 'of', 'a', 'an', 'and', 'in', 'on', 'to', 'is', 'was', 'were',
  'why', 'how', 'did', 'does', 'do', 'what', 'who', 'when',
  // what's left of a possessive once the apostrophe splits it off ("nero's")
  's',
]);

// as much of a query as is read, and as many of its words. a search costs time and memory for
// every word, on every key, and a page of text pasted into the box by mistake held the tab for
// a minute at a time. nothing typed by hand comes near either number
const MAX_QUERY = 200;
const MAX_WORDS = 12;

const MARKS = /\p{M}/gu;
/**
 * a text as search reads it: small letters, no accents, so "cadiz" is Cádiz and "león" Leon, and one
 * word stays one (León was "le" and "n"). the Turkish i without its dot is an i. every letter keeps its place
 */
export function fold(text: string): string {
  const low = text.toLowerCase();
  // most texts are plain already
  return /[\u0080-\uffff]/.test(low) ? low.normalize('NFD').replace(MARKS, '').replace(/\u0131/g, 'i') : low;
}

const PREFIX_WEIGHT = 1;
// a typo still counts toward "at least half the words", but ranks below a clean match
const TYPO_WEIGHT = 0.75;
// added when the query's words cover an item's whole name: more than any headline's share of a
// two-word query can make up, less than what separates a word match from an exact one
const WHOLE_NAME = 12;
// added when the query's words stand side by side in the text, in the order typed: "hadrian wall"
// is the wall's own entry, above the ones that say Hadrian in one place and walls in another
const PHRASE = 10;

export function fuzzyFind<T>(
  items: T[],
  /** the text to search; given as fields, the first is the name, and a word found there counts for more */
  text: (item: T) => string | readonly string[],
  query: string,
  limit = 5,
  /** the share of query words that must be found. short names with no headline to justify a
   * partial match (places, commands) want all of them, or "julius caesar" lists every Caesarea */
  minFound = 0.5,
  /**
   * words that are words in their own right (the reading uses them): none is read as a slip for
   * another. "trojan" is not Trajan and "several" is not Severus; what a word starts is still found
   */
  own?: (word: string) => boolean,
  /** a word found in the last field counts for more too, half what the name's do (an event's names on the globe) */
  strongLast = false
): FuzzyHit<T>[] {
  // a phone types the curly apostrophe and the data has both: read each as the straight one
  const low = query.trim().slice(0, MAX_QUERY).trimEnd().toLowerCase().normalize('NFC');
  const q = fold(low).replace(/\s+/g, ' ').replace(/\u2019/g, "'");
  if (!q) return [];
  // a name typed with its accents comes before one that only has the letters: Niš is not Nisibis
  const accented = fold(low) !== low;
  // split as the texts are, so "nero's" and "nero’s" (the apostrophe a phone types) are nero
  const all = q.split(/\W+/).filter(Boolean);
  if (!all.length) return [];
  const kept = all.filter((w) => !STOPWORDS.has(w));
  // a query made only of stopwords ("the", "who") is still what was asked for
  const typed = kept.length ? kept : all;
  // each word once, the first few of them; the one still being typed is the last one typed
  const last = typed[typed.length - 1];
  const words = [...new Set(typed)].slice(0, MAX_WORDS).map((w) => queryWord(w, w === last, !!own?.(w)));
  const multiWord = all.length > 1;

  const hits: FuzzyHit<T>[] = [];
  for (const item of items) {
    const raw = text(item);
    const fields = typeof raw === 'string' ? [raw] : raw;
    const t = fold(fields.join(' ')).replace(/\u2019/g, "'");
    let score = 0;
    const idx = t.indexOf(q);
    if (idx >= 0) {
      // earlier matches and tighter targets score higher
      score = 100 - Math.min(idx, 50) - Math.min(t.length / 20, 20);
      if (idx === 0 || /\W/.test(t[idx - 1])) score += 15; // word boundary
    } else {
      // (the first field and the last, read off the folded text: it has as many letters as they had)
      const nameWords = fields.length > 1 ? tokens(t.slice(0, fields[0].length)).length : 0;
      const strongFrom = strongLast && fields.length > 1 ? tokens(t).length - tokens(t.slice(t.length - fields[fields.length - 1].length)).length : Infinity;
      score = wordScore(words, t, nameWords, minFound, strongFrom);
      // scattered letters only make sense for a single word typed fast ("kbd"); across a
      // space they match nearly everything
      if (score === 0 && !multiWord && isSubsequence(q, t)) {
        score = SUBSEQUENCE_MAX - Math.min(t.length / 40, 8);
      }
    }
    if (score > 0 && accented && fields.join(' ').toLowerCase().normalize('NFC').includes(low)) score += 50;
    if (score > 0) hits.push({ item, score });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}

interface QueryWord {
  w: string;
  /** the word without a trailing plural s, so "wars" finds "war" */
  stem: string;
  /** edits allowed for a typo, 0 when the word is too short to guess at */
  edits: number;
  /** the word still being typed, which may be a misspelt start of a longer one */
  partial: boolean;
  /** each text word's weight for this query word, worked out once per search */
  memo: Map<string, number>;
}

function queryWord(w: string, partial: boolean, own = false): QueryWord {
  const stem = w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
  return { w, stem, edits: own ? 0 : w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0, partial, memo: new Map() };
}

// the same few hundred texts are split on every keystroke; keep their words
const tokenCache = new Map<string, string[]>();
function tokens(t: string): string[] {
  let out = tokenCache.get(t);
  if (!out) {
    if (tokenCache.size > 4000) tokenCache.clear();
    out = t.split(/\W+/).filter(Boolean);
    tokenCache.set(t, out);
  }
  return out;
}

function weightOf(qw: QueryWord, tw: string): number {
  let v = qw.memo.get(tw);
  if (v === undefined) {
    v = tw.startsWith(qw.w) || tw.startsWith(qw.stem) ? PREFIX_WEIGHT : qw.edits && typo(qw, tw) ? TYPO_WEIGHT : 0;
    qw.memo.set(tw, v);
  }
  return v;
}

// share of the query found, each word as a word prefix or within a typo of a word: at least
// minFound of the words, and at least half of them by count. longer words weigh more in the score, being the more specific ones; a
// word found in the name (the first nameWords words) or more than once counts for a little
// more, so "hadrian wall" puts Hadrian's own event above headlines that mention walls
function wordScore(words: QueryWord[], t: string, nameWords: number, minFound: number, strongFrom = Infinity): number {
  const tws = tokens(t);
  let weight = 0;
  let total = 0;
  let found = 0;
  let bonus = 0;
  let credit = 0;
  // which of the name's words the query has, cleanly (a bit each; a name is a few words)
  let named = 0;
  for (const qw of words) {
    const len = qw.w.length;
    total += len;
    let best = 0;
    let inName = false;
    // in the last field, when that counts as the name: half the name's weight, so a title still leads
    let inLabel = false;
    let count = 0;
    for (let i = 0; i < tws.length; i++) {
      const v = weightOf(qw, tws[i]);
      if (!v) continue;
      count++;
      if (v > best) best = v;
      if (i < nameWords) {
        inName = true;
        if (v === PREFIX_WEIGHT && i < 30) named |= 1 << i;
      } else if (i >= strongFrom) inLabel = true;
    }
    if (best > 0) {
      weight += best * len;
      credit += best;
      found++;
      bonus += ((inName ? 6 : inLabel ? 3 : 0) + Math.min(count - 1, 2)) * len;
    }
  }
  const share = weight / total;
  // half the words, each counted once whatever its length (a typo counts three quarters), so
  // one slip of two words ("romulus and remus") is not enough, but a long word that matches
  // nothing can't outweigh a name that does ("caesar assassination" finds Caesar)
  if (found === 0 || found < words.length * minFound || credit < words.length * 0.5) return 0;
  // at share 1 this is the old all-words tier, 40 less a length penalty; the 13 floor
  // keeps every word match above the subsequence tier and search's "strong" line
  // the query says the whole name, small words aside, and something more: "battle of zama" is
  // Zama, though its headline never says battle and a dozen others do
  let whole = nameWords > 0 && nameWords <= 30;
  let said = 0;
  for (let i = 0; whole && i < nameWords; i++) {
    if (STOPWORDS.has(tws[i])) continue;
    if (named & (1 << i)) said++;
    else whole = false;
  }
  return 13 + share * (27 - Math.min(t.length / 20, 20)) + bonus / total + (whole && said ? WHOLE_NAME : 0) + (words.length > 1 && sideBySide(words, tws) ? PHRASE : 0);
}

// every query word starting a word of the text, one after another; a small word between them
// ("hadrian's wall" is hadrian, s, wall) does not part them
function sideBySide(words: QueryWord[], tws: string[]): boolean {
  outer: for (let i = 0; i < tws.length; i++) {
    let j = i;
    for (let k = 0; k < words.length; k++) {
      if (k) while (j < tws.length && STOPWORDS.has(tws[j])) j++;
      if (j >= tws.length || weightOf(words[k], tws[j]) !== PREFIX_WEIGHT) continue outer;
      j++;
    }
    return true;
  }
  return false;
}

// within the allowed edits of the whole word, or, for the word being typed, of the start of
// a longer one (so "hanib" already finds Hannibal). people rarely miss the first letter,
// and without that rule "tours" finds "hours"
function typo(qw: QueryWord, tw: string): boolean {
  const w = qw.w;
  const n = w.length;
  const k = qw.edits;
  if (tw.length < n - k) return false;
  if (tw[0] !== w[0] && !(tw[0] === w[1] && tw[1] === w[0])) return false;
  if (Math.abs(tw.length - n) <= k && damerau(w, tw, k) <= k) return true;
  if (vowelSlips(w, tw) || doubleSlips(w, tw)) return true;
  if (!qw.partial) return false;
  for (let len = n - k; len <= n + k; len++) {
    if (len >= tw.length) continue;
    const head = tw.slice(0, len);
    // a start typed with a letter dropped, doubled or swapped, never a different one: that
    // turns "remus" into "refus(e)" and "jesus" into "jerus(alem)"
    if (len === n && [...head].sort().join('') !== [...w].sort().join('')) continue;
    if (damerau(w, head, k) <= k) return true;
  }
  return false;
}

// "ceaser" for Caesar is two slips, a swap and a wrong letter, and both are in the vowels: the
// commonest way a name heard but never read is spelt. a word of six letters or seven (eight and
// more have two slips already) may be two slips out when its consonants are all there, in order.
// five letters is too few: "tours" would find "tears"
const VOWELS = /[aeiouy]/g;
function vowelSlips(w: string, tw: string): boolean {
  if (w.length < 6 || w.length > 7 || Math.abs(tw.length - w.length) > 1) return false;
  return w.replace(VOWELS, '') === tw.replace(VOWELS, '') && damerau(w, tw, 2) <= 2;
}

// "atilla" for Attila: the letter doubled is the wrong one, two edits apart but the same word once
// every double is written single. five letters up, never more than one letter longer or shorter
const single = (s: string) => s.replace(/(.)\1+/g, '$1');
function doubleSlips(w: string, tw: string): boolean {
  return w.length >= 5 && Math.abs(tw.length - w.length) <= 1 && w !== tw && single(w) === single(tw);
}

/**
 * a word typed whole that is a known word within a slip: one wrong, missing, doubled or swapped
 * letter from four letters up, two from seven, never the first letter (the rule the search uses)
 */
export function nearWord(typed: string, word: string): boolean {
  if (typed === word) return true;
  const qw = queryWord(typed, false);
  return qw.edits > 0 && typo(qw, word);
}

/** optimal string alignment distance (Damerau-Levenshtein with adjacent transpositions), stopping past max */
function damerau(a: string, b: string, max: number): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      cur.push(d);
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

function isSubsequence(needle: string, hay: string): boolean {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (hay[j] === needle[i]) i++;
  }
  return i === needle.length;
}
