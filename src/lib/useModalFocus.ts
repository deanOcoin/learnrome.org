// what a modal owes the keyboard: focus goes in when it opens, Tab stays inside it while it's the
// one on top, and focus goes back where it was when it closes, unless something else already
// has it (the panel it handed over to, say)

import { useEffect, type RefObject } from 'react';

// a control taken out of the tab order (tabindex -1) is never the first or last stop of the trap
const FOCUSABLE = 'button:not([tabindex="-1"]), [href]:not([tabindex="-1"]), input:not([tabindex="-1"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';

export function useModalFocus(ref: RefObject<HTMLElement | null>, autoFocus = true) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
    // not a text field: on a phone that raises the keyboard over the dialog, and a field swallows
    // the keys (Escape among them) a reader expects from the dialog itself. a dialog that wants
    // its field focused (search) passes autoFocus false and does it
    if (autoFocus && !root.contains(document.activeElement)) {
      (focusables().find((el) => !el.matches('input, textarea, select')) ?? root).focus({ preventScroll: true });
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      // the last modal in the page is the one on top; only it keeps hold of Tab
      const modals = document.querySelectorAll('[aria-modal="true"]');
      if (modals[modals.length - 1] !== root) return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || !root.contains(at))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !root.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      // the control that opened this may be gone (a dialog opened from another dialog): then the
      // reading takes focus rather than the page, where Space would start playback
      if (!document.activeElement || document.activeElement === document.body) {
        (opener && opener !== document.body && opener.isConnected ? opener : document.querySelector<HTMLElement>('[data-reader-scroll]'))?.focus?.({ preventScroll: true });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
