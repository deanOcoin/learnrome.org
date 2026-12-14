// what the reader needs only now and then, kept out of the first paint: the notes under the
// evidence pill of an entry that isn't well attested, the paragraph a search result opens on, the
// note a theme leaves when it is turned on from an entry's meta line, and Share at an entry's foot
// (with the share helper, which first paint has no use for).
// EventPanel fetches this once an entry's text is in, ahead of that whenever the open entry is
// doubtful, and when a search names a paragraph; a chunk that won't come leaves the pill's stock
// sentence standing alone and the foot without its Share

import { useEffect, useRef } from 'react';
import type { Prose } from '../data/events/full';
import { motionOK } from '../lib/motion';
import { eventAddress, useShare } from '../lib/share';
import type { Tag } from '../types';
import Inline from './Inline';
import Written from './Written';
import { FilterChip } from './ui';

/**
 * a theme turned on from an entry's meta line says so right under it, with the way to turn it
 * off: the word going gold is easy to miss under a thumb, and the chip by the timeline is a
 * screen away on a phone (the same chip, so the two read as one thing). on a small phone's half
 * sheet the note comes in under the timeline, so the reading moves up by just enough to show it
 */
export function FilterSaid({ tag, onClear }: { tag: Tag | 'all'; onClear: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const sc = el?.closest<HTMLElement>('[data-reader-scroll]');
    if (!el || !sc) return;
    const under = el.getBoundingClientRect().bottom + 8 - sc.getBoundingClientRect().bottom;
    if (under > 0) sc.scrollBy({ top: under, behavior: motionOK() ? 'smooth' : 'auto' });
  }, []);
  return (
    <div ref={ref} className="filter-said mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-snug text-ink-dim">
      <FilterChip tag={tag} onClear={onClear} />
      <span>The arrows and the timeline now skip everything else.</span>
    </div>
  );
}

/**
 * Share, at an entry's foot: the device's own share sheet with the entry's title and its static
 * page (/events/<id>/, which has a title and a description for a link's preview and leads back to
 * the globe), or the address on the clipboard where there is no sheet, and then the button says
 * so for a moment. nothing where the browser can do neither. the same pill and words as a ruler's
 * page; the glyph is drawn here as it is there, since nothing of src/rulers may ride with the reading
 */
export function ShareEntry({ id, title }: { id: string; title: string }) {
  const sharing = useShare();
  if (!sharing.able) return null;
  return (
    <>
      <button
        type="button"
        // from the press itself: the share sheet and the clipboard both ask for one
        onClick={() => sharing.press({ title, url: eventAddress(id) })}
        className="dlg-btn tap inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px]"
      >
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M7 8.6V1.9M4.5 4.2 7 1.8l2.5 2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M3.9 6.6H3.2a1 1 0 0 0-1 1v3.6a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1V7.6a1 1 0 0 0-1-1h-.7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {sharing.said ?? 'Share'}
      </button>
      {/* what the press did, for a reader who cannot see the button's word change */}
      <span role="status" className="sr-only">
        {sharing.said ?? ''}
      </span>
    </>
  );
}

/**
 * the sources that carry a note, every one in the authored order, each set as the sources fold
 * sets it: author, comma, work, full stop, the note. in Full, a last line points to the fold
 */
export default function SourceNotes({
  sources,
  year,
  yearEnd,
  full,
  onSources,
}: {
  sources: Prose['sources'];
  year: number;
  yearEnd?: number;
  full: boolean;
  onSources: (from: HTMLElement) => void;
}) {
  const noted = sources.filter((s) => s.note?.trim());
  if (!noted.length) return null;
  return (
    <>
      <ul className="mt-1.5 space-y-1.5">
        {noted.map((s, i) => (
          <li key={i}>
            <span className="font-medium text-ink">{s.author}</span>, <cite className="not-italic text-ink/80">{s.work}</cite>
            <Written source={s} year={year} yearEnd={yearEnd} />
            <span>
              . <Inline text={s.note!} />
            </span>
          </li>
        ))}
      </ul>
      {full && (
        <p className="mt-1.5">
          All the sources are listed at the foot of this entry, under{' '}
          <button type="button" onClick={(e) => onSources(e.currentTarget)} className="inline-hit group/title rounded-sm text-left">
            <span className="font-medium text-accent underline decoration-accent/45 decoration-dotted underline-offset-[3px] group-hover/title:decoration-solid">Where this comes from</span>
            <span aria-hidden="true">.</span>
          </button>
        </p>
      )}
    </>
  );
}

/**
 * the paragraph a search result points at (data-find="<part>:<n>"): two frames on, the reading
 * scrolls so its top sits a quarter of the way down what shows, unless the reader has wheeled,
 * touched or pressed a key in it meanwhile, and it takes focus and a tint for two seconds.
 * returns a function that undoes whatever hasn't happened yet and takes the tint off
 */
export function revealFound(article: HTMLElement | null, key: string): () => void {
  const el = article?.querySelector<HTMLElement>(`[data-find="${CSS.escape(key)}"]`);
  if (!article || !el) return () => {};
  // the shell's reading scrolls; a reader that isn't inside one scrolls itself
  const sc = article.closest<HTMLElement>('[data-reader-scroll]') ?? article;
  const kinds = ['wheel', 'touchstart', 'keydown'] as const;
  let moved = false;
  const own = () => {
    moved = true;
  };
  kinds.forEach((k) => sc.addEventListener(k, own, { passive: true }));
  const unlisten = () => kinds.forEach((k) => sc.removeEventListener(k, own));
  let timer = 0;
  // the paragraph is focusable only while it holds the focus it was given, so a later click on it
  // leaves the keyboard where it was. taking the attribute off a focused element would drop its
  // focus, so that waits for the blur
  const hadTab = el.hasAttribute('tabindex');
  const untab = () => {
    if (!hadTab) el.removeAttribute('tabindex');
  };
  let raf = requestAnimationFrame(() => {
    raf = requestAnimationFrame(() => {
      raf = 0;
      unlisten();
      if (!el.isConnected) return;
      if (!moved) {
        const s = sc.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        // the side reader's strip covers its top, and its scroll padding says how far
        const top = s.top + (parseFloat(getComputedStyle(sc).scrollPaddingTop) || 0);
        sc.scrollTo({ top: sc.scrollTop + r.top - top - (s.bottom - top) / 4, behavior: motionOK() ? 'smooth' : 'auto' });
      }
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
      if (document.activeElement === el) el.addEventListener('blur', untab, { once: true });
      else untab();
      el.setAttribute('data-found', '');
      timer = window.setTimeout(() => el.removeAttribute('data-found'), 2000);
    });
  });
  return () => {
    cancelAnimationFrame(raf);
    unlisten();
    window.clearTimeout(timer);
    el.removeAttribute('data-found');
    if (document.activeElement !== el) {
      el.removeEventListener('blur', untab);
      untab();
    }
  };
}
