// sending someone what the reader is looking at: the device's own share sheet where there is one,
// else the address on the clipboard. nothing goes anywhere but to the device itself: no service,
// no request, no count of what was shared.
//
// a host can deny a page the clipboard (Permissions-Policy: clipboard-write=(); public/_headers
// allows it for the site itself). that header is obeyed, never worked round: where it is set and the
// device has no share sheet, there is nothing a press could do, canShareHere() says so and the
// button is left out. no older way of copying is tried in its place.
//
// the address shared is a static page's (/events/<id>/, /rulers/<id>/): it has a title and a
// description of its own for a link preview, reads without a script, and leads into the app.

import { useCallback, useEffect, useRef, useState } from 'react';

export interface Shared {
  /** the page's title, for a share sheet that shows one */
  readonly title: string;
  /** a line to go with the address; left out, only the address is sent */
  readonly text?: string;
  /** a whole address: eventAddress(id), rulerAddress(id) */
  readonly url: string;
}

/**
 * what happened: the device's sheet took it ('shared'), the address is on the clipboard
 * ('copied'), the reader put the sheet away ('dismissed'), or nothing could be done here ('none':
 * no sheet, and no clipboard or one the page may not write)
 */
export type ShareOutcome = 'shared' | 'copied' | 'dismissed' | 'none';

// the parts of the browser this needs, so a test can stand in for them
interface Device {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: { writeText?: (text: string) => Promise<void> };
}

// the page's own account of what its host lets it do. browsers name it differently, and some not
// at all
interface Policy {
  allowsFeature?: (feature: string) => boolean;
}
interface Page {
  featurePolicy?: Policy;
  permissionsPolicy?: Policy;
}

const device = (): Device | null => (typeof navigator === 'undefined' ? null : (navigator as unknown as Device));
const thisPage = (): Page | null => (typeof document === 'undefined' ? null : (document as unknown as Page));

/**
 * whether the host lets this page write the clipboard. only a plain no counts: a browser that
 * cannot say (no such object, or it throws) is taken to allow it, and a refusal then is caught
 * where the copy is tried
 */
export function clipboardAllowed(page: Page | null = thisPage()): boolean {
  for (const policy of [page?.permissionsPolicy, page?.featurePolicy]) {
    try {
      if (typeof policy?.allowsFeature === 'function' && policy.allowsFeature('clipboard-write') === false) return false;
    } catch {
      // cannot tell
    }
  }
  return true;
}

const canCopy = (nav: Device | null, page: Page | null): boolean => typeof nav?.clipboard?.writeText === 'function' && clipboardAllowed(page);

/** the static page of an entry, on the origin the reader is on */
export function eventAddress(id: string, origin: string = location.origin): string {
  return `${origin}/events/${id}/`;
}

/** the static page of a ruler, on the origin the reader is on */
export function rulerAddress(id: string, origin: string = location.origin): string {
  return `${origin}/rulers/${id}/`;
}

/**
 * whether a press on Share can do anything here: a share sheet, or a clipboard the page is
 * allowed to write. a button that could do nothing is not shown
 */
export function canShareHere(nav: Device | null = device(), page: Page | null = thisPage()): boolean {
  return typeof nav?.share === 'function' || canCopy(nav, page);
}

/**
 * share an address. call it from a press (both the share sheet and the clipboard ask for one).
 * never throws: a sheet put away is 'dismissed', and a browser that refuses falls back to the
 * clipboard where the page may write it, then to 'none'
 */
export async function share(what: Shared, nav: Device | null = device(), page: Page | null = thisPage()): Promise<ShareOutcome> {
  if (!nav) return 'none';
  const data: ShareData = what.text ? { title: what.title, text: what.text, url: what.url } : { title: what.title, url: what.url };
  if (typeof nav.share === 'function') {
    let able = true;
    try {
      // canShare is newer than share: where it is missing, share is simply tried
      if (typeof nav.canShare === 'function') able = nav.canShare(data);
    } catch {
      able = false;
    }
    if (able) {
      try {
        await nav.share(data);
        return 'shared';
      } catch (err) {
        // the reader closed the sheet: nothing went wrong, and nothing is copied behind their back
        if ((err as { name?: string } | null)?.name === 'AbortError') return 'dismissed';
        // anything else (not allowed here, nothing to share to): the clipboard is tried instead
      }
    }
  }
  // a clipboard the host has denied is not asked at all: the browser would refuse, and say so in
  // the console on every press
  if (!canCopy(nav, page)) return 'none';
  try {
    await nav.clipboard!.writeText!(what.url);
    return 'copied';
  } catch {
    // refused all the same (no permission, an insecure page): nothing more is tried
    return 'none';
  }
}

/**
 * what a Share button says for a moment after a press; null when it should say what it always
 * does. a share sheet speaks for itself, and one put away needs no word; a copy is said, and so is
 * a press that could do nothing, rather than leave the reader guessing
 */
export function shareSaid(outcome: ShareOutcome | null): string | null {
  return outcome === 'copied' ? 'Link copied' : outcome === 'none' ? 'Couldn’t share' : null;
}

/**
 * a Share button's state: `press` shares, and `said` is the word to show for a moment after
 * ('Link copied'), null the rest of the time. `able` is false where a press could do nothing (no
 * share sheet, and no clipboard or one the host has denied the page): leave the button out
 */
export function useShare(holdMs = 2200): { able: boolean; said: string | null; press: (what: Shared) => void } {
  const [said, setSaid] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const press = useCallback(
    (what: Shared) => {
      void share(what).then((outcome) => {
        if (!live.current) return;
        const words = shareSaid(outcome);
        if (timer.current) clearTimeout(timer.current);
        setSaid(words);
        if (words) timer.current = setTimeout(() => live.current && setSaid(null), holdMs);
      });
    },
    [holdMs],
  );
  return { able: canShareHere(), said, press };
}
