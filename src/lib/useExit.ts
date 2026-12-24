// a sheet leaves the way it came in. every way out (the close button, the backdrop, Escape, a
// choice that moves you on) plays the same short exit, the card sinking 4px as it fades and the
// veil going with it (dialogs.css), and only then really closes. under reduced motion it closes
// at once, as it always did. serves the dialogs (Veil), search, the menu and the key

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type AnimationEvent, type MouseEvent, type RefObject } from 'react';
import { DUR, motionOK, play } from './motion';
import { releaseFocus, topmostModal } from './useModalFocus';

// a press while a sheet leaves lands on nothing. the leaving sheet is inert, so the second press of
// a double click went through it to the app beneath: the timeline under the welcome's 'Just let me
// explore' (a first visitor landed near 180 BCE), a region of the flat map under a path card, the
// backdrop of the welcome the menu had just opened, which closed it again. one clear layer over the
// whole page (.press-guard, dialogs.css) takes every press while a sheet leaves, and for a double
// click's span at the least: under reduced motion the sheet goes at once, and the second press
// comes all the same. 300 ms is the window a browser gives a double tap; a press made on purpose
// after a sheet has gone comes later than that
const GUARD_MS = 300;
let guard: HTMLDivElement | null = null;
let guarding = 0;

/** guard the page from now. the function returned lets go, once GUARD_MS is up (or `now`) */
export function guardPresses(): (now?: boolean) => void {
  if (!guard) {
    guard = document.createElement('div');
    guard.className = 'press-guard';
    guard.setAttribute('aria-hidden', 'true');
    // a press on it moves no focus (focus went back to the page as the sheet began to leave) and
    // starts no selection
    guard.addEventListener('mousedown', (e) => e.preventDefault());
    document.body.append(guard);
  }
  guarding++;
  const from = performance.now();
  let on = true;
  return (now = false) => {
    if (!on) return;
    on = false;
    const off = () => {
      if (--guarding > 0) return;
      guard?.remove();
      guard = null;
    };
    const left = now ? 0 : GUARD_MS - (performance.now() - from);
    if (left > 0) window.setTimeout(off, left);
    else off();
  };
}

// the exit runs for --dur-quick (160 ms) from the first frame that draws it, and a busy page (a
// slow phone, a heavy choice's work) can hold that frame back by a tenth of a second or more. so
// the fallback counts from the exit's start: animationend doesn't always arrive (an animation cut
// short), and a timer finishes it regardless. counted from the press, it cut the welcome's exit
// off half way on a slow phone
const FALLBACK_MS = 220;
// a sheet still in view whose exit hasn't begun by then has until here, from the press, to begin.
// if it never does, it closes anyway
const SAFETY_MS = 600;
const EXIT_ANIMATIONS = new Set(['dlg-out', 'dlg-veil-out', 'dlg-sheet-out']);

export interface Exit<T extends HTMLElement = HTMLDivElement> {
  /** the leaving element: the dialog's root, whose Escape this handles while it's on top */
  ref: RefObject<T | null>;
  /**
   * on its way out: show the leaving state (data-leaving), take no input (inert) and stop being
   * the modal (aria-modal false), so the keys reach what's beneath it at once
   */
  leaving: boolean;
  /**
   * called back while it left (its own key pressed again): for data-kept, so the entrance doesn't
   * play again from nothing (dialogs.css). it comes back from where the exit had got to
   */
  kept: boolean;
  /** play the exit, then close */
  close: () => void;
  /**
   * leave, and do `act` (a path starts, the camera turns) on the next frame, once the exit is under
   * way: the globe is moving as the sheet clears. an act that closes the dialog itself (starting a
   * path closes the welcome) passes `stay`, which keeps it up until the exit has played
   */
  leaveWith: (act: () => void, stay?: () => void) => void;
  /** for the leaving element: the fallback counts from when its exit starts */
  onAnimationStart: (e: AnimationEvent) => void;
  /** for the leaving element: the exit ends when its animation does */
  onAnimationEnd: (e: AnimationEvent) => void;
  /** for the backdrop: a press that begins on it closes the sheet */
  backdrop: { onPointerDown: (e: MouseEvent) => void; onClick: (e: MouseEvent) => void };
}

// the sheet over the app that is closing and nothing more: by its button, the backdrop or Escape, with
// no choice made in it. a Back pressed before it has gone is for what is under it (useAppState, onPop)
let closing: Element | null = null;
export const sheetClosing = (): boolean => !!closing?.isConnected;

// each part of a sheet playing its exit, as it is drawn at this moment
function exitParts(root: Element | null) {
  if (typeof root?.getAnimations !== 'function') return [];
  return root.getAnimations({ subtree: true }).flatMap((a) => {
    const el = (a.effect as KeyframeEffect | null)?.target;
    if (!el || !EXIT_ANIMATIONS.has((a as CSSAnimation).animationName)) return [];
    const s = getComputedStyle(el);
    return [{ el, opacity: s.opacity, transform: s.transform }];
  });
}

/**
 * `keys` names other keys that close the dialog while it's on top (Cmd-K for search, ? for the
 * shortcuts sheet), so a toggle leaves the same way Escape does
 */
export function useExit<T extends HTMLElement = HTMLDivElement>(onClose: () => void, keys?: (e: KeyboardEvent) => boolean): Exit<T> {
  const ref = useRef<T>(null);
  const [leaving, setLeaving] = useState(false);
  const [kept, setKept] = useState(false);
  const phase = useRef<'open' | 'leaving'>('open');
  const timer = useRef(0);
  // where focus was in the sheet when it began to leave, for an exit called back
  const held = useRef<HTMLElement | null>(null);
  // how far a called-back exit had got, and the glide back from there
  const reached = useRef<ReturnType<typeof exitParts>>([]);
  const back = useRef<(Animation | null)[]>([]);
  const closeRef = useRef(onClose);
  const keysRef = useRef(keys);
  useEffect(() => {
    closeRef.current = onClose;
    keysRef.current = keys;
  });
  // the press guard this exit holds, if any
  const unguard = useRef<((now?: boolean) => void) | null>(null);
  // a choice waiting for the frame after its exit began (leaveWith), and whether the sheet is still
  // here to be kept up for it
  const pending = useRef<(() => void) | null>(null);
  const live = useRef(true);

  const finish = useCallback(() => {
    if (phase.current !== 'leaving') return;
    if (closing === ref.current) closing = null;
    window.clearTimeout(timer.current);
    phase.current = 'open';
    held.current = null;
    // a choice whose frame never came (a hidden tab draws none) happens now, before the close
    pending.current?.();
    unguard.current?.();
    unguard.current = null;
    // a component that stays mounted (the key folds, it doesn't go) is ready to open again
    setLeaving(false);
    closeRef.current();
  }, []);

  const close = useCallback(() => {
    if (phase.current !== 'open') return;
    const el = ref.current;
    // a sheet over the app keeps presses off it as it goes. not the key, which only folds into its
    // corner of the globe
    const sheet = !!el?.hasAttribute('aria-modal');
    if (!motionOK()) {
      if (sheet) guardPresses()();
      closeRef.current();
      return;
    }
    if (sheet && !unguard.current) unguard.current = guardPresses();
    // focus goes home as the exit starts: inert, with focus inside, it dropped to the page until
    // the sheet was gone, and a screen reader heard two moves instead of one
    const at = document.activeElement;
    held.current = el && at instanceof HTMLElement && el.contains(at) ? at : null;
    releaseFocus(el);
    // a glide back from an earlier call-back, still running, would hold the sheet up over its exit
    back.current.forEach((a) => a?.cancel());
    back.current = [];
    phase.current = 'leaving';
    if (sheet) closing = el;
    setKept(false);
    setLeaving(true);
    // until the exit starts (onAnimationStart). a sheet out of view by then goes as it always did:
    // a Suspense boundary waiting on the next sheet's code hides the one leaving, and held any
    // longer it would come back into view, whole, as the next sheet arrived. one in view waits
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!ref.current?.getClientRects().length) finish();
      else timer.current = window.setTimeout(finish, SAFETY_MS - FALLBACK_MS);
    }, FALLBACK_MS);
  }, [finish]);

  // called back mid-exit: it is still here, so it simply stays, from where the exit had got to, and
  // takes presses again at once
  const remain = useCallback(() => {
    if (phase.current !== 'leaving') return;
    if (closing === ref.current) closing = null;
    window.clearTimeout(timer.current);
    reached.current = exitParts(ref.current);
    phase.current = 'open';
    unguard.current?.(true);
    unguard.current = null;
    setKept(true);
    setLeaving(false);
  }, []);

  // and glides back up from there to where it rests, now the exit is off it, before the frame
  // that would show it whole
  useLayoutEffect(() => {
    if (leaving || !reached.current.length) return;
    back.current = reached.current.map(({ el, opacity, transform }) => {
      const rest = getComputedStyle(el);
      return play(el, [{ opacity, transform }, { opacity: rest.opacity, transform: rest.transform }], DUR.quick);
    });
    reached.current = [];
  }, [leaving]);

  // and focus goes back to where it was in it, once it takes input again
  useEffect(() => {
    if (leaving || !held.current) return;
    const el = held.current;
    held.current = null;
    if (el.isConnected) el.focus({ preventScroll: true });
  }, [leaving]);

  const leaveWith = useCallback(
    (act: () => void, stay?: () => void) => {
      if (phase.current !== 'open') return;
      // under reduced motion there is no exit to draw first: the choice and the close, at once
      if (!motionOK()) {
        act();
        close();
        return;
      }
      // the exit first, the choice on the next frame. the other way round, the choice's own work
      // (a path's first stop, a far jump) held back the exit's first frame: the sheet stood whole
      // for a tenth of a second or more, then went in two or three frames. this way its fade is
      // under way before that work starts, and the camera follows a frame behind
      close();
      closing = null;
      const run = () => {
        if (pending.current !== run) return;
        pending.current = null;
        act();
        if (live.current && phase.current === 'leaving') stay?.();
      };
      pending.current = run;
      requestAnimationFrame(run);
    },
    [close]
  );

  // the exit really starts with the first frame that draws it, after the commit: the fallback runs
  // from here. the card and the veil start together; whichever reports last counts
  const onAnimationStart = useCallback(
    (e: AnimationEvent) => {
      if (phase.current !== 'leaving' || !EXIT_ANIMATIONS.has(e.animationName)) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(finish, FALLBACK_MS);
    },
    [finish]
  );

  const onAnimationEnd = useCallback(
    (e: AnimationEvent) => {
      if (EXIT_ANIMATIONS.has(e.animationName)) finish();
    },
    [finish]
  );

  // a press that starts in the card and is let go over the backdrop (selecting text past the
  // card's edge, a button pressed and dragged off) clicks the nearest element the two share, the
  // backdrop. only one that began on the backdrop closes the sheet
  const pressedOn = useRef<EventTarget | null>(null);
  const backdrop = useMemo(
    () => ({
      onPointerDown: (e: MouseEvent) => {
        pressedOn.current = e.target;
      },
      onClick: (e: MouseEvent) => {
        if (e.target === e.currentTarget && pressedOn.current === e.currentTarget) close();
      },
    }),
    [close]
  );

  // Escape closes the dialog on top, and only it. capture, so the app's own Escape (which closes
  // every overlay at once, cutting the exit) never sees it. a dialog already leaving is no longer
  // the one on top: a second Escape goes on to the one beneath, and the dialog's own toggle (?,
  // Cmd-K) calls it back, as it would open it again once it had gone
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const el = ref.current;
      if (!el) return;
      if (phase.current === 'leaving') {
        if (keysRef.current?.(e) && topmostModal(el) === el) {
          e.preventDefault();
          e.stopPropagation();
          remain();
        }
        return;
      }
      if (e.key !== 'Escape' && !keysRef.current?.(e)) return;
      if (topmostModal() !== el) return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [close, remain]);

  // gone (closed from outside, mid-exit): the guard lets go on its own time, and a choice still
  // waiting for its frame still happens there, without keeping the sheet up
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      window.clearTimeout(timer.current);
      unguard.current?.();
      unguard.current = null;
    };
  }, []);

  return { ref, leaving, kept, close, leaveWith, onAnimationStart, onAnimationEnd, backdrop };
}

/**
 * what a sheet shows, held as it stood while the sheet leaves. a choice can change what the sheet
 * is drawn from (starting a path over clears its place, opening an event changes the recent
 * list), and the sheet shouldn't rearrange under its own fade
 */
export function useHeld<V>(value: V, leaving: boolean): V {
  const last = useRef(value);
  useEffect(() => {
    if (!leaving) last.current = value;
  });
  return leaving ? last.current : value;
}
