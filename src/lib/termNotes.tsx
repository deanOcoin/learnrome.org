// everything the reading's notes need, in one module fetched with the notes themselves after the
// page has settled (lib/terms.ts asks for it): how a term is found in a text, the mark, the note,
// and which note is open. nothing in first paint may import this file except as a type: it brings
// src/data/glossary.ts with it

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { EVENTS, eventIndexById } from '../data/events';
import { GLOSSARY, type Term as Gloss } from '../data/glossary';
import { TERMS, type Term as Pointer } from '../data/terms';
import { formatYear } from '../types';
import { wholeWords } from './placeText';
import type { TermLinks, TermPiece } from './terms';
import '../styles/glossary.css';

/** at most this many terms marked in one entry: more and a paragraph looks spotted */
export const MAX_TERM_MARKS = 8;

// ---- finding the words

export interface TermMatcher {
  re: RegExp;
  byForm: Map<string, Gloss>;
  /** per term, what cancels it when it comes straight after */
  not: Map<string, RegExp>;
}

const sameQuote = (s: string) => s.replace(/’/g, "'");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]");

/** one pattern for every form of every term, the longest first: 'military tribunes' is seen
 * before 'tribunes', 'praetorian prefect' before 'praetorian'. whole words, any capitals */
export function termMatcher(list: readonly Gloss[]): TermMatcher {
  const byForm = new Map<string, Gloss>();
  for (const t of list) for (const w of t.words) byForm.set(sameQuote(w), t);
  const forms = [...byForm.keys()].sort((a, b) => b.length - a.length);
  const not = new Map<string, RegExp>();
  for (const t of list) {
    if (t.notBefore?.length) not.set(t.id, new RegExp(`^\\s+(?:${[...t.notBefore].sort((a, b) => b.length - a.length).map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'iu'));
  }
  return { re: new RegExp(`(?:${forms.map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'giu'), byForm, not };
}

/**
 * every use of a term in a plain text, in order. a term followed by one of its notBefore words is
 * not that term ('equestrian statue'), and the words that cancel it go with it: the 'tribunes' of
 * 'consular tribunes' are not looked at again
 */
export function termMentions(text: string, m: TermMatcher): { term: Gloss; text: string; index: number }[] {
  const out: { term: Gloss; text: string; index: number }[] = [];
  if (!text) return out;
  let from = 0;
  for (const hit of wholeWords(m.re, text)) {
    if (hit.index < from) continue;
    const term = m.byForm.get(sameQuote(hit[0].toLowerCase()));
    if (!term) continue;
    const end = hit.index + hit[0].length;
    const cancel = m.not.get(term.id)?.exec(text.slice(end));
    if (cancel) {
      from = end + cancel[0].length;
      continue;
    }
    out.push({ term, text: hit[0], index: hit.index });
  }
  return out;
}

/** the entry a text belongs to, as far as a term cares: its id and its year */
export interface Entry {
  id: string;
  year: number;
}

/** whether this entry means the term's note by the word: not one it names (notIn), and not dated
 * before the note is true (from) */
export const meansIt = (t: Gloss, e: Entry) => !t.notIn?.includes(e.id) && (t.from === undefined || e.year >= t.from);

// which stretch claimed each term, per `seen`: a stretch laid out again (strict mode renders
// twice; a paragraph can render again on its own) has to mark the same words
const claims = new WeakMap<Set<string>, Map<string, string>>();

/** the text cut at the terms it marks: the first use of each across everything that shares
 * `seen`, while the entry has marks to spare. plain text only, never inside emphasis or a link.
 * `entry` says where the text is, for the terms that entry uses in another sense */
export function cutTerms(text: string, where: string, m: TermMatcher, seen: Set<string>, entry?: Entry): TermPiece[] {
  const hits = entry ? termMentions(text, m).filter((h) => meansIt(h.term, entry)) : termMentions(text, m);
  if (!hits.length) return [text];
  let claimed = claims.get(seen);
  if (!claimed) claims.set(seen, (claimed = new Map()));
  const here = new Set<string>();
  const out: TermPiece[] = [];
  let last = 0;
  for (const hit of hits) {
    const id = hit.term.id;
    if (here.has(id)) continue;
    const again = claimed.get(id) === where;
    if (!again && (seen.has(id) || seen.size >= MAX_TERM_MARKS)) continue;
    seen.add(id);
    claimed.set(id, where);
    here.add(id);
    if (hit.index > last) out.push(text.slice(last, hit.index));
    out.push({ text: hit.text, term: hit.term });
    last = hit.index + hit.text.length;
  }
  if (last === 0) return [text];
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** which entry explains each glossary term in the story's own words (src/data/terms.ts): a
 * pointer belongs to the term that has its word among its forms ('Praetorians', 'novus homo') */
export function pointersFor(list: readonly Gloss[], pointers: readonly Pointer[]): Map<string, string> {
  const byForm = new Map<string, string>();
  for (const t of list) for (const w of t.words) byForm.set(w, t.id);
  const out = new Map<string, string>();
  for (const p of pointers) {
    for (const f of [p.term, ...(p.also ?? [])]) {
      const id = byForm.get(f.toLowerCase());
      if (id && !out.has(id)) out.set(id, p.event);
    }
  }
  return out;
}

// ---- the open note: one on the whole page

let open: { key: string; id: string } | null = null;
const openListeners = new Set<() => void>();
function setOpen(to: typeof open) {
  if (to?.key === open?.key && to?.id === open?.id) return;
  open = to;
  openListeners.forEach((f) => f());
}
const subscribeOpen = (f: () => void) => {
  openListeners.add(f);
  return () => {
    openListeners.delete(f);
  };
};

const matcher = termMatcher(GLOSSARY);
const pointers = pointersFor(GLOSSARY, TERMS);

/** the terms for one entry: what useTermLinks hands the reading once this module is here. a new
 * object every call, so the first mention is the marked one however often the text is laid out */
export function linksFor(key: string, follow: TermLinks['follow']): TermLinks {
  const seen = new Set<string>();
  const at = EVENTS[eventIndexById(key)];
  const entry = at ? { id: key, year: at.year } : undefined;
  return {
    seen,
    Mark: TermMark,
    cut: (text, where) => cutTerms(text, where, matcher, seen, entry),
    openId: () => (open?.key === key ? open.id : null),
    subscribe: subscribeOpen,
    toggle: (id) => setOpen(open?.key === key && open.id === id ? null : { key, id }),
    close: () => setOpen(null),
    pointer(id) {
      const event = pointers.get(id);
      if (!event || event === key) return undefined;
      const e = EVENTS[eventIndexById(event)];
      return e ? { event, label: `${e.title}, ${formatYear(e.year)}` } : undefined;
    },
    follow,
  };
}

// ---- the mark and the note

// a Roman word the text uses as if known. it stays the word it is, over a line of fine dots in
// the text's own colour (a place has a solid gold one), and a press opens its note under its
// line. a span and not a <button>: a button is a box of its own, which a line can't break
// inside and can break around, so marking 'tribune of the plebs' a second after the text was laid
// out would move the lines. a span with the role, a place in the tab order and the two keys is
// the same thing to a keyboard and a screen reader, and changes nothing but the underline
function TermMark({ text, term, terms }: { text: string; term: Gloss; terms: TermLinks }) {
  const isOpen = useSyncExternalStore(
    terms.subscribe,
    () => terms.openId() === term.id,
    () => false
  );
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  // a term that leaves the page (the reading goes short, another entry comes) takes its note with
  // it: left open in name, it would come back by itself with the paragraph
  useEffect(
    () => () => {
      if (terms.openId() === term.id) terms.close();
    },
    // the entry's terms are a new object every render; this is the one the term arrived with
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  return (
    <Fragment>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        className="term"
        aria-expanded={isOpen}
        aria-controls={isOpen ? id : undefined}
        onClick={(e) => {
          // a click leaves focus in the reading, as a place's does: a clicked term isn't
          // focus-visible, and on it Space would start the story playing as well as close the
          // note. from the keyboard focus stays, and Tab carries on from here
          if (e.detail > 0 && !e.currentTarget.matches(':focus-visible')) (e.currentTarget.closest('[data-reader-scroll]') as HTMLElement | null)?.focus({ preventScroll: true });
          terms.toggle(term.id);
        }}
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey || (e.key !== 'Enter' && e.key !== ' ')) return;
          // Space would scroll the reading. the app leaves Space on a tabbed-to button alone
          // (useAppState), so it doesn't start Play either
          e.preventDefault();
          if (!e.repeat) terms.toggle(term.id);
        }}
      >
        {text}
      </span>
      {isOpen && <TermNote id={id} term={term} terms={terms} mark={ref} />}
    </Fragment>
  );
}

// one place on the page a screen reader is told a note's words from, there before any note opens:
// a region that arrives with its words in it is not reliably read
let live: HTMLElement | null = null;
function say(words: string) {
  if (typeof document === 'undefined') return;
  if (!live) {
    live = document.createElement('div');
    live.className = 'term-live';
    live.setAttribute('aria-live', 'polite');
    document.body.appendChild(live);
  }
  live.textContent = words;
}

// the note: a small card under the term's line, as wide as the paragraph and over the text below
// it. it is out of the flow (and is spans all the way down, as a paragraph's child must be), so
// nothing in the paragraph moves; where it sits is measured from the term's own line
function TermNote({ id, term, terms, mark }: { id: string; term: Gloss; terms: TermLinks; mark: React.RefObject<HTMLSpanElement | null> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const pointer = terms.pointer(term.id);
  useLayoutEffect(() => {
    const card = ref.current;
    const word = mark.current;
    const column = word?.parentElement?.closest('p, li, div') as HTMLElement | null;
    if (!card || !word || !column) return;
    // the note is measured from its paragraph and scrolls with it: the paragraph is made the
    // box it is placed in while it is open (nothing else about the paragraph changes)
    const was = column.style.position;
    if (getComputedStyle(column).position === 'static') column.style.position = 'relative';
    const place = () => {
      const from = card.offsetParent as HTMLElement | null;
      if (!from) return;
      const o = from.getBoundingClientRect();
      const c = column.getBoundingClientRect();
      // a term broken over two lines: the note goes under the second
      const lines = word.getClientRects();
      const line = lines[lines.length - 1] ?? word.getBoundingClientRect();
      card.style.left = `${c.left - o.left - from.clientLeft + from.scrollLeft}px`;
      card.style.width = `${c.width}px`;
      card.style.top = `${line.bottom - o.top - from.clientTop + from.scrollTop + 6}px`;
    };
    place();
    // near the foot of the reading the note would open under the fold
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    const resized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    resized?.observe(column);
    window.addEventListener('resize', place);
    return () => {
      resized?.disconnect();
      window.removeEventListener('resize', place);
      column.style.position = was;
    };
  }, [mark]);
  useEffect(() => {
    say(`${term.name}. ${term.means}`);
    // a press anywhere else puts it away (a click, so a finger scrolling the reading doesn't),
    // and so does Escape, which then closes nothing else: the app would take the reader back to
    // their place on the same press. under a dialog the key is the dialog's
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node | null;
      if (t && (ref.current?.contains(t) || mark.current?.contains(t))) return;
      terms.close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (!document.querySelector('[aria-modal="true"]')) e.stopPropagation();
      terms.close();
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      say('');
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
    };
    // terms is a new object every render of the entry; its close is the same one
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term, mark]);
  return (
    <span ref={ref} id={id} role="note" className="term-note">
      <span className="term-note-name">{term.name}</span>
      <span className="term-note-means">{term.means}</span>
      {pointer && (
        <span className="term-note-more">
          Where the story explains it:{' '}
          <button type="button" className="term-note-link" onClick={(e) => terms.follow(pointer.event, e.currentTarget)}>
            {pointer.label}
          </button>
        </span>
      )}
    </span>
  );
}
