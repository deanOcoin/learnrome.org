// everything that isn't the globe, the reading or the timeline. a sheet from the bottom edge
// where a thumb reaches on a phone, a card under the button on a wider screen

import { useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useExit } from '../lib/useExit';
import { useModalFocus } from '../lib/useModalFocus';
import { forgetReading } from '../lib/readLog';
import { dropLegacyKeys } from '../lib/legacyKeys';
import { TOURS } from '../data/tours';
import { RouteGlyph, ErrataGlyph, PlatesGlyph, KeycapGlyph, ListGlyph, GlobeGlyph, KeyGlyph, RecentreGlyph, EraseGlyph, AuthorLink, countWord } from './ui';
import { RulersGlyph } from './TopBar';
import { preloadRulers } from '../lib/rulers';
import type { Tag } from '../types';

interface Props {
  asSheet: boolean;
  onClose: () => void;
  onBrowseAll: () => void;
  onWholeWorld: () => void;
  veil: boolean;
  onVeil: (on: boolean) => void;
  onFixView?: () => void;
}

// every row has its glyph, so the column reads as one list rather than some rows and some extras.
// 44px, a finger's height, the label set snug: at 50 the menu ran past the foot of a 720px window.
// 40 under a mouse, where the row for the rulers would otherwise tip that window into scrolling
const ROW = 'flex min-h-[44px] pointer-fine:min-h-[40px] w-full items-center gap-3 rounded-[5px] px-3 text-left';

function Row({
  icon,
  label,
  hint,
  onClick,
  ref,
  done = false,
  onIntent,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  /** it has done its one thing: no hover or press that would invite another (not disabled, which drops focus) */
  done?: boolean;
  /** a pointer over it or a finger on it: what it opens can be fetched now */
  onIntent?: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerEnter={onIntent}
      onPointerDown={onIntent}
      aria-disabled={done || undefined}
      // the hover is a wash that fades to the right, and the keyboard's row glows (.dlg-row)
      className={`${ROW} dlg-row ${done ? 'cursor-default' : ''}`}
    >
      <span className="dlg-row-icon flex w-5 justify-center text-ink-dim">{icon}</span>
      <RowText label={label} hint={hint} />
    </button>
  );
}

function RowText({ label, hint, id }: { label: string; hint?: string; id?: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span id={id} className="block text-[14px] leading-snug text-ink">
        {label}
      </span>
      {hint && <span className="mt-0.5 block text-pretty text-[11.5px] leading-tight text-ink-dim">{hint}</span>}
    </span>
  );
}

// 'Forget what I've read', which the About sheet keeps at the foot of a long page, offered where
// people look for it. here it asks first, in place: every other row in the menu only opens
// something, and a stray press shouldn't clear a reader's marks. focus follows the row as it
// changes, so the keyboard never drops to the page
function ForgetRow() {
  const [step, setStep] = useState<'offer' | 'ask' | 'done'>('offer');
  const rowRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const question = useId();
  const to = (s: typeof step) => {
    moved.current = true;
    setStep(s);
  };
  // before paint, as the control just pressed goes. 'Keep' first: Enter pressed twice clears nothing
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    (step === 'ask' ? keepRef : rowRef).current?.focus();
  }, [step]);
  const forget = () => {
    forgetReading();
    dropLegacyKeys();
    to('done');
  };
  return (
    <>
      {step === 'ask' ? (
        // the same height as the row it stands in for, so nothing below it moves
        <div role="group" aria-labelledby={question} className={ROW}>
          <span className="flex w-5 justify-center text-ink-dim">
            <EraseGlyph />
          </span>
          <RowText id={question} label="Forget all of it?" hint="It can’t be undone" />
          <span className="flex shrink-0 items-center gap-1.5">
            <button
              ref={keepRef}
              type="button"
              onClick={() => to('offer')}
              className="btn-ghost tap h-8 rounded-lg px-2.5 text-[12.5px] text-ink-dim hover:text-ink"
            >
              Keep
            </button>
            <button
              type="button"
              onClick={forget}
              className="dlg-btn tap h-8 rounded-lg px-2.5 text-[12.5px] text-ink!"
            >
              Forget
            </button>
          </span>
        </div>
      ) : (
        <Row
          ref={rowRef}
          icon={<EraseGlyph />}
          label={step === 'done' ? 'Done' : 'Forget what I’ve read'}
          hint={step === 'done' ? 'All of it is cleared' : 'Read marks, recent events and path progress'}
          onClick={() => step === 'offer' && to('ask')}
          done={step === 'done'}
        />
      )}
      <span role="status" className="sr-only">
        {step === 'done' ? 'Done. The read marks, the recent events and how far you got on each path are cleared.' : ''}
      </span>
    </>
  );
}

export default function Menu({ asSheet, onClose, onBrowseAll, onWholeWorld, veil, onVeil, onFixView }: Props) {
  const app = useApp();
  // a modal like the others: focus moves in, Tab stays inside, Escape closes it (and only it) the
  // way it came, and focus goes back to the menu button unless a panel it opened has it now
  const exit = useExit(onClose);
  useModalFocus(exit.ref);
  // the menu starts to leave and the choice follows on the next frame (the camera pulls back, a
  // sheet opens over this one) while it goes
  const go = (fn: () => void) => () => exit.leaveWith(fn);
  const depthLabel = useId();
  const depthHint = useId();

  // the spacing is set so the card holds everything in a 720px window (a 1280x720 laptop) without
  // scrolling. on a shorter screen it scrolls, as it always has
  const body = (
    <>
      {/* one line in the card's width: 'Seven of them, from…' wrapped by a word */}
      <Row icon={<RouteGlyph />} label="Paths" hint={`${countWord(TOURS.length, true)}, from fifteen minutes to an evening`} onClick={go(() => app.setShowLanding(true))} />
      <Row icon={<ErrataGlyph />} label="Common mistakes" hint="What almost everyone gets wrong" onClick={go(() => app.setShowMisconceptions(true))} />
      <Row icon={<PlatesGlyph />} label="Rome at a glance" hint="264 BCE, 117 CE and 400 CE side by side" onClick={go(() => app.setShowGlance(true))} />
      <Row icon={<RulersGlyph />} label="Rulers" hint="Every ruler of Rome, with their stories" onClick={go(() => app.openRulers(null))} onIntent={preloadRulers} />
      <Row icon={<ListGlyph />} label="Every event, in order" hint="The whole timeline as a list you can search" onClick={go(onBrowseAll)} />
      <Row icon={<GlobeGlyph />} label="Show the whole world" onClick={go(onWholeWorld)} />
      <Row icon={<KeyGlyph />} label="How to read the globe" hint="And what no map of antiquity can tell you" onClick={go(() => app.setShowAbout(true))} />
      {!asSheet && <Row icon={<KeycapGlyph />} label="Keyboard shortcuts" onClick={go(() => app.setShowHelp(true))} />}
      {onFixView && <Row icon={<RecentreGlyph />} label="Fix the view" hint="If the page has drifted or zoomed, this puts it back" onClick={go(onFixView)} />}
      <ForgetRow />

      {/* the captions set solid (a 10px line stood in a 15px box) and the gaps a little closer */}
      <div className="dlg-hair-t mt-1 space-y-2.5 border-t px-3 pb-0.5 pt-2.5 pointer-fine:space-y-2">
        <label className="block">
          <span className="eyebrow block leading-[14px]">Only show events about</span>
          <select
            value={app.tagFilter}
            onChange={(e) => app.setTagFilter(e.target.value as Tag | 'all')}
            className="dlg-field mt-1 h-9 w-full rounded-lg px-3 text-[13.5px] text-ink pointer-coarse:h-11"
          >
            {TAG_FILTERS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.value === 'all' ? 'Everything' : t.label}
              </option>
            ))}
          </select>
        </label>

        {/* the same two words as the reader's own toggle */}
        <div>
          <span id={depthLabel} className="eyebrow block leading-[14px]">
            How much to read
          </span>
          <span id={depthHint} className="mt-0.5 block text-[11.5px] leading-tight text-ink-dim">
            The first paragraph, or everything
          </span>
          <div className="dlg-field mt-1 flex overflow-hidden rounded-lg" role="group" aria-labelledby={depthLabel} aria-describedby={depthHint}>
            {(['brief', 'full'] as const).map((d) => (
              <button
                key={d}
                type="button"
                // on a phone the menu lies over the reading it changes: it goes on the press, so
                // the change is seen. beside the reading on a wider screen, it stays
                onClick={asSheet ? go(() => app.setDepth(d)) : () => app.setDepth(d)}
                // the reader's own choice, not what playback is showing for now
                aria-pressed={app.ownDepth === d}
                className={`h-9 flex-1 text-[13px] transition-colors pointer-coarse:h-11 ${app.ownDepth === d ? 'dlg-seg-on font-medium' : 'text-ink-dim hover:text-ink'}`}
              >
                {d === 'brief' ? 'Short' : 'Full'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3 pointer-coarse:min-h-11">
          <span>
            <span className="block text-[13.5px] leading-snug text-ink">Veil the unknown world</span>
            <span className="block text-[11.5px] leading-tight text-ink-dim">Dim what the Mediterranean hadn't heard of yet</span>
          </span>
          <input type="checkbox" checked={veil} onChange={(e) => onVeil(e.target.checked)} className="h-5 w-5 accent-[var(--color-accent)]" />
        </label>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[13.5px] text-ink">Play through history</span>
          <div className="flex items-center gap-2">
            <select
              value={app.playMs}
              onChange={(e) => app.setPlayMs(Number(e.target.value))}
              aria-label="Play speed"
              className="dlg-field h-9 rounded-lg px-2 text-[12.5px] text-ink-dim"
            >
              <option value={2500}>Brisk</option>
              <option value={4000}>Steady</option>
              <option value={6500}>Slow</option>
            </select>
            {/* 36px tall beside the speed, with .tap's 44px for a finger */}
            <button
              type="button"
              onClick={go(() => app.setPlaying((p) => !p))}
              className="btn-accent tap h-9 rounded-lg border px-3 text-[12.5px] font-medium text-accent"
            >
              {app.playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  // the root is the backdrop: a press outside the card leaves the same way Escape does. on its
  // way out it is no longer modal, so the keys go on to the page beneath
  const root = {
    ref: exit.ref,
    ...exit.backdrop,
    onAnimationStart: exit.onAnimationStart,
    onAnimationEnd: exit.onAnimationEnd,
    'data-leaving': exit.leaving ? '' : undefined,
    inert: exit.leaving,
    role: 'dialog',
    'aria-modal': !exit.leaving,
    'aria-label': 'Menu',
  } as const;

  if (asSheet) {
    return (
      <div {...root} className="veil-in dlg dlg-veil-sheet fixed inset-0 z-50 flex flex-col justify-end">
        {/* a sheet from the bottom edge, so it goes back down when it leaves (dialogs.css) */}
        <div className="menu-sheet glass-strong plate-in max-h-[90dvh] overflow-y-auto rounded-t-3xl px-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]" onClick={(e) => e.stopPropagation()}>
          <div className="flex h-7 items-center justify-center" aria-hidden="true">
            <span className="dlg-grip h-1 w-10 rounded-full" />
          </div>
          {body}
          <div className="px-3 pt-3">
            <button type="button" onClick={exit.close} className="dlg-btn h-11 w-full rounded-xl text-[13px]">
              Close
            </button>
          </div>
          <p className="px-3 pt-3 text-center text-[11px] text-ink-dim">
            Made with care by <AuthorLink />
          </p>
        </div>
      </div>
    );
  }

  return (
    <div {...root} className="dlg fixed inset-0 z-50">
      <div className="glass-strong plate-in absolute right-3 top-[60px] max-h-[calc(100dvh-76px)] w-[340px] overflow-y-auto rounded-[6px] p-2" onClick={(e) => e.stopPropagation()}>
        {body}
        <p className="px-3 pb-0.5 pt-2 text-[11px] text-ink-dim">
          Made with care by <AuthorLink />
        </p>
      </div>
    </div>
  );
}
