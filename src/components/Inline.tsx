// the corpus marks Latin and titles with *asterisks*; this sets them in italics and leaves
// everything else as plain text (no HTML ever comes from the data)

import { Fragment } from 'react';
import { linkPlaces, useGlobeLost, type Place, type PlaceLinks } from '../lib/places';

const EMPHASIS = /(?<![*\w])\*([^*\n]+)\*(?![*\w])/g;

// places: the first mention of each named place becomes a link that turns the globe to it. only
// the plain text between the emphasis is searched, so a book's title or a Latin word never links
export default function Inline({ text, places }: { text: string; places?: PlaceLinks }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  const plainText = (s: string, at: number) => {
    if (!places) return void out.push(s);
    // keyed by the place as well as the spot: the next event can name another place in the same
    // spot, and a link the keyboard was on would turn into it, ring and all
    linkPlaces(s, places).forEach((p, i) =>
      out.push(typeof p === 'string' ? p : <PlaceLink key={`${at}.${i}.${p.place.region ?? p.place.name}`} text={p.text} place={p.place} onPick={places.onPick} lead={at === 0 && i === 0} />)
    );
  };
  for (const m of text.matchAll(EMPHASIS)) {
    if (m.index > last) plainText(text.slice(last, m.index), last);
    out.push(<em key={m.index}>{m[1]}</em>);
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
  return text.replace(EMPHASIS, '$1');
}
