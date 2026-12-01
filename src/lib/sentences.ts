// a text cut into sentences, for the globe's cards and for search, which points at one. walked
// by hand rather than by a pattern: what decides a sentence end lies on both sides of it, and a
// lookbehind is not an option (Safari before 16.4 cannot compile one, see places.ts)

const ENDS = '.!?';
// what may close a sentence after its full stop: a quotation or a bracket the sentence opened
const CLOSES = '"”’\')]';
// what may open the next sentence before its first letter
const OPENS = '"“‘\'([';
// abbreviations the corpus writes before a capital or a number: "P. Giss. 40" is one citation
const NEVER_AFTER = new Set(['P.', 'Giss.']);
const STARTS = /[\p{Lu}0-9]/u;
const SPACE = /\s/;

/** a text cut into its sentences, in order; joined with single spaces they give the text back */
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  const push = (s: string) => {
    const t = s.trim();
    if (t) out.push(t);
  };
  let start = 0;
  let i = 0;
  while (i < text.length) {
    if (!ENDS.includes(text[i])) {
      i++;
      continue;
    }
    let j = i;
    while (j < text.length && ENDS.includes(text[j])) j++;
    const stop = j;
    while (j < text.length && CLOSES.includes(text[j])) j++;
    // j is where the sentence would end; k where the next would begin
    let k = j;
    while (k < text.length && SPACE.test(text[k])) k++;
    let ends = k === text.length;
    if (!ends && k > j) {
      let m = k;
      while (m < text.length && OPENS.includes(text[m])) m++;
      ends = m < text.length && STARTS.test(text[m]);
    }
    if (ends) {
      // the word the stop closes, without any quote or bracket it opened with
      let t = i;
      while (t > start && !SPACE.test(text[t - 1])) t--;
      while (t < i && OPENS.includes(text[t])) t++;
      if (NEVER_AFTER.has(text.slice(t, stop))) ends = false;
    }
    if (ends) {
      push(text.slice(start, j));
      start = k;
    }
    i = j;
  }
  push(text.slice(start));
  return out;
}
