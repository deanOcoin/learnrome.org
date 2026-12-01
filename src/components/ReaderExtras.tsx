// what the reader needs only now and then, kept out of the first paint: the notes under the
// evidence pill of an entry that isn't well attested, and the paragraph a search result opens on.
// EventPanel fetches this ahead whenever the open entry is doubtful, and when a search names a
// paragraph; a chunk that won't come leaves the pill's stock sentence standing alone

import type { Prose } from '../data/events/full';
import { motionOK } from '../lib/motion';
import Inline from './Inline';

/**
 * the sources that carry a note, every one in the authored order, each set as the sources fold
 * sets it: author, comma, work, full stop, the note. in Full, a last line points to the fold
 */
export default function SourceNotes({ sources, full, onSources }: { sources: Prose['sources']; full: boolean; onSources: (from: HTMLElement) => void }) {
  const noted = sources.filter((s) => s.note?.trim());
  if (!noted.length) return null;
  return (
    <>
      <ul className="mt-1.5 space-y-1.5">
        {noted.map((s, i) => (
          <li key={i}>
            <span className="font-medium text-ink">{s.author}</span>, <cite className="not-italic text-ink/80">{s.work}</cite>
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
