// the corpus marks Latin and titles with *asterisks*; this sets them in italics and leaves
// everything else as plain text (no HTML ever comes from the data)

import { Fragment } from 'react';
import { linkPlaces, useGlobeLost, type Place, type PlaceLinks } from '../lib/places';

// the character before the opening asterisk (not another asterisk, not part of a word) is matched
// and kept, where a lookbehind would only look: Safari before 16.4 cannot compile a lookbehind,
// and this pattern is made as the page starts, so there the page never got past its loading
// screen. it finds the same spans: a span ends on an asterisk, which the next can't follow
const EMPHASIS = /(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g;

// places: the first mention of each named place becomes a link that turns the globe to it. only
// the plain text between the emphasis is searched, so a book's title or a Latin word never links
export default function Inline({ text, places }: { text: string; places?: PlaceLinks }) {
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
  for (const m of text.matchAll(EMPHASIS)) {
    // where the asterisk is, past the character before it
    const at = m.index + m[1].length;
    if (at > last) plainText(text.slice(last, at), last);
    out.push(<em key={at}>{m[2]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) plainText(text.slice(last), last);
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

/** the same text with the markers dropped, for places that can't hold markup */
export function plain(text: string): string {
  return text.replace(EMPHASIS, '$1$2');
}
