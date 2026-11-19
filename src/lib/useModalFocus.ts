// what a modal owes the keyboard: focus goes in when it opens, Tab stays inside it while it's the
// one on top, and focus goes back where it was when it closes, unless something else already
// has it (the panel it handed over to, say)

import { useEffect, useRef, type RefObject } from 'react';

// a control taken out of the tab order (tabindex -1) is never the first or last stop of the trap
const FOCUSABLE = 'button:not([tabindex="-1"]), [href]:not([tabindex="-1"]), input:not([tabindex="-1"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';

/**
 * the modal on top: the highest z-index, and of equals the last in the page. by page order alone,
 * search (z 60, mounted before help) lost Tab and Escape to the help sheet under it. a sheet on
 * its way out is no longer modal (useExit); `also` counts it anyway, to ask whether it would be
 */
export function topmostModal(also?: Element | null): HTMLElement | null {
  let top: HTMLElement | null = null;
  let topZ = -Infinity;
  for (const el of document.querySelectorAll<HTMLElement>('[aria-modal]')) {
    if (el.getAttribute('aria-modal') !== 'true' && el !== also) continue;
    const z = Number.parseInt(getComputedStyle(el).zIndex, 10) || 0;
    if (z >= topZ) {
      top = el;
      topZ = z;
    }
  }
  return top;
}

// how each open modal hands focus back, so a sheet can do it as it starts to leave
const restorers = new WeakMap<Element, () => void>();

/**
 * hand focus back now, from a sheet that is starting to leave (useExit): made inert with focus
 * inside, it dropped focus to the page for the length of its exit
 */
export function releaseFocus(root: Element | null) {
  if (!root) return;
  const at = document.activeElement;
  if (at && at !== document.body && !root.contains(at)) return;
  restorers.get(root)?.();
}

/**
 * where focus goes on open: 'first' (true) the first control that isn't a text field, 'heading'
 * the element marked data-autofocus (a sheet's title, so a first visit doesn't open on a ringed
 * close button and a screen reader starts with what the sheet is), false nowhere: the dialog
 * focuses its own field (search)
 */
export type InitialFocus = boolean | 'first' | 'heading';

export function useModalFocus(ref: RefObject<HTMLElement | null>, initial: InitialFocus = true) {
  // read once. StrictMode runs the effect twice in development, and the second run found focus
  // already inside, so closing sent it to the reading instead of the button that opened it
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const was = document.activeElement as HTMLElement | null;
    if (was && !root.contains(was)) opener.current = was;
    const focusables = () => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
    // not a text field: on a phone that raises the keyboard over the dialog, and a field swallows
    // the keys (Escape among them) a reader expects from the dialog itself
    if (initial !== false && !root.contains(document.activeElement)) {
      const heading = initial === 'heading' ? root.querySelector<HTMLElement>('[data-autofocus]') : null;
      (heading ?? focusables().find((el) => !el.matches('input, textarea, select')) ?? root).focus({ preventScroll: true });
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      // only the modal on top keeps hold of Tab
      if (topmostModal() !== root) return;
      const els = focusables();
      if (!els.length) return;
      const at = document.activeElement as HTMLElement | null;
      const i = at ? els.indexOf(at) : -1;
      let to: HTMLElement | undefined;
      if (i >= 0) {
        if (e.shiftKey && i === 0) to = els[els.length - 1];
        else if (!e.shiftKey && i === els.length - 1) to = els[0];
      } else if (!at || !root.contains(at)) {
        to = e.shiftKey ? els[els.length - 1] : els[0];
      } else {
        // focus is on something inside that isn't a stop of its own (the heading, the sheet
        // itself): the nearest stop that way, or round to the other end. left to the browser,
        // Shift+Tab from the heading walked out of the dialog
        const follows = (el: HTMLElement) => !!(at.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
        to = e.shiftKey ? ([...els].reverse().find((el) => !follows(el)) ?? els[els.length - 1]) : (els.find(follows) ?? els[0]);
      }
      if (to) {
        e.preventDefault();
        to.focus();
      }
    };
    // the control that opened this may be gone (a dialog opened from another dialog): then the
    // reading takes focus rather than the page, where Space would start playback
    const restore = () => {
      const o = opener.current;
      (o && o !== document.body && o.isConnected ? o : document.querySelector<HTMLElement>('[data-reader-scroll]'))?.focus?.({ preventScroll: true });
    };
    restorers.set(root, restore);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      restorers.delete(root);
      if (!document.activeElement || document.activeElement === document.body) restore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
