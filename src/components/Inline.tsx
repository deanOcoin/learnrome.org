// the corpus marks Latin and titles with *asterisks*; this sets them in italics and leaves
// everything else as plain text (no HTML ever comes from the data)

import { Fragment } from 'react';
import { linkPlaces, plainRuns, useGlobeLost, type Place, type PlaceLinks } from '../lib/places';
import type { TermLinks } from '../lib/terms';

// the emphasis is cut in placeText.ts, the one copy of its pattern, which the corpus build reads
// with too: a city it links has to be found outside emphasis by the same rule
export { plain } from '../lib/placeText';

// places: the first mention of each named place becomes a link that turns the globe to it. only
// the plain text between the emphasis is searched, so a book's title or a Latin word never links
// terms: the Roman words the text uses as if known (src/data/glossary.ts), each marked the first
// time an entry uses it, with its note a press away
export default function Inline({ text, places, terms }: { text: string; places?: PlaceLinks; terms?: TermLinks }) {
  void terms;
  const out: React.ReactNode[] = [];
  let last = 0;
  const plainText = (s: string, at: number) => {
    if (!places) return void out.push(s);
    // a link is a button, an inline block, and the line can break on either side of one where
    // the words never would: ', kills a consul' or "'s army" could open a line. so each link is
    // held on one line with the rest of its word, up to the space either side, as the changes on
    // the globe hold their commas. `words` is text not yet out (its last word may go with the next
    // link), `word` the word round a link while it lasts
    let words = '';
    let word: React.ReactNode[] | null = null;
    let wordKey = '';
    const flush = () => {
      if (word) out.push(<span key={wordKey} className="whitespace-nowrap">{word}</span>);
      word = null;
      if (words) out.push(words);
      words = '';
    };
    linkPlaces(s, places).forEach((p, i) => {
      if (typeof p === 'string') {
        // the word round a link runs on to the first space
        const tail = word ? /^\S*/.exec(p)![0] : '';
        if (word && tail) word.push(tail);
        if (word && tail.length < p.length) flush();
        words += p.slice(tail.length);
        return;
      }
      // keyed by the place as well as the spot: the next event can name another place in the same
      // spot, and a link the keyboard was on would turn into it, ring and all
      const key = `${at}.${i}.${p.place.region ?? p.place.name}`;
      const link = <PlaceLink key={key} text={p.text} place={p.place} onPick={places.onPick} lead={at === 0 && i === 0} />;
      // a link that opens the text opens its line, and its raised first letter needs it to be the
      // paragraph's own child
      if (at === 0 && i === 0) return void out.push(link);
      if (!word) {
        const head = /\S*$/.exec(words)![0];
        words = words.slice(0, words.length - head.length);
        flush();
        word = head ? [head] : [];
        wordKey = key;
      }
      word.push(link);
    });
    flush();
  };
  // what lies between two plain stretches is one emphasis, asterisks and all
  const em = (to: number) => {
    if (to > last) out.push(<em key={last}>{text.slice(last + 1, to - 1)}</em>);
  };
  for (const run of plainRuns(text)) {
    em(run.at);
    plainText(run.text, run.at);
    last = run.at + run.text.length;
  }
  em(text.length);
  return <Fragment>{out}</Fragment>;
}

// reads as the word it is, with a dotted underline; the name it says is its name, and what it
// does is its description. lead: it opens the text, so a raised first letter has to live inside it
function PlaceLink({ text, place, onPick, lead }: { text: string; place: Place; onPick: PlaceLinks['onPick']; lead: boolean }) {
  // no globe to turn while its context is gone: just the word, until it's back
  const lost = useGlobeLost();
  if (lost) return text;
  return (
    <button
      type="button"
      className={lead ? 'place-link place-link-lead' : 'place-link'}
      title={`Show ${text} on the globe`}
      onClick={(e) => {
        // a click leaves focus in the reading, as a click on the words around it does: a clicked
        // link isn't focus-visible, so on it Space would start the story playing. from the
        // keyboard focus stays, and Tab carries on from here
        if (e.detail > 0 && !e.currentTarget.matches(':focus-visible')) (e.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
        onPick(place, e.currentTarget);
      }}
    >
      {text}
    </button>
  );
}
