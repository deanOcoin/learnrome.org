// everything that isn't the globe, the reading or the timeline. a sheet from the bottom edge
// where a thumb reaches on a phone, a card under the button on a wider screen

import { useId, type ReactNode } from 'react';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { useExit } from '../lib/useExit';
import { useModalFocus } from '../lib/useModalFocus';
import { TOURS } from '../data/tours';
import { RouteGlyph, ErrataGlyph, PlatesGlyph, KeycapGlyph, ListGlyph, GlobeGlyph, KeyGlyph, RecentreGlyph, AuthorLink, countWord } from './ui';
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

// every row has its glyph, so the column reads as one list rather than some rows and some extras
function Row({ icon, label, hint, onClick }: { icon: ReactNode; label: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[50px] w-full items-center gap-3 rounded-xl px-3 text-left transition-colors hover:bg-panel-3/70 active:bg-panel-3">
      <span className="flex w-5 justify-center text-ink-dim">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-pretty text-[11.5px] leading-tight text-ink-dim">{hint}</span>}
      </span>
    </button>
  );
}

export default function Menu({ asSheet, onClose, onBrowseAll, onWholeWorld, veil, onVeil, onFixView }: Props) {
  const app = useApp();
  // a modal like the others: focus moves in, Tab stays inside, Escape closes it (and only it) the
  // way it came, and focus goes back to the menu button unless a panel it opened has it now
  const exit = useExit(onClose);
  useModalFocus(exit.ref);
  // the choice happens at once (the camera pulls back, a sheet opens over this one) and the menu
  // leaves while it does
  const go = (fn: () => void) => () => exit.leaveWith(fn);
  const depthLabel = useId();
  const depthHint = useId();

  const body = (
    <>
      <Row icon={<RouteGlyph />} label="Paths" hint={`${countWord(TOURS.length, true)} of them, from fifteen minutes to an evening`} onClick={go(() => app.setShowLanding(true))} />
      <Row icon={<ErrataGlyph />} label="Common mistakes" hint="Eighty-two corrections, gently made" onClick={go(() => app.setShowMisconceptions(true))} />
      <Row icon={<PlatesGlyph />} label="Rome at a glance" hint="264 BCE, 117 CE and 400 CE side by side" onClick={go(() => app.setShowGlance(true))} />
      <Row icon={<ListGlyph />} label="Every event, in order" hint="The whole timeline as a list you can search" onClick={go(onBrowseAll)} />
      <Row icon={<GlobeGlyph />} label="Show the whole world" onClick={go(onWholeWorld)} />
      <Row icon={<KeyGlyph />} label="How to read the globe" hint="And what no map of antiquity can tell you" onClick={go(() => app.setShowAbout(true))} />
      {!asSheet && <Row icon={<KeycapGlyph />} label="Keyboard shortcuts" onClick={go(() => app.setShowHelp(true))} />}
      {onFixView && <Row icon={<RecentreGlyph />} label="Fix the view" hint="If the page has drifted or zoomed, this puts it back" onClick={go(onFixView)} />}

      <div className="mt-2 space-y-4 border-t border-line/70 px-3 pb-1 pt-4">
        <label className="block">
          <span className="block text-[10px] uppercase tracking-[0.16em] text-ink-dim">Only show events about</span>
          <select
            value={app.tagFilter}
            onChange={(e) => app.setTagFilter(e.target.value as Tag | 'all')}
            className="mt-2 h-10 w-full rounded-lg border border-line bg-panel-2 px-3 text-[13.5px] text-ink"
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
          <span id={depthLabel} className="block text-[10px] uppercase tracking-[0.16em] text-ink-dim">
            How much to read
          </span>
          <span id={depthHint} className="mt-1 block text-[11.5px] leading-tight text-ink-dim">
            The first paragraph, or everything
          </span>
          <div className="mt-2 flex overflow-hidden rounded-lg border border-line" role="group" aria-labelledby={depthLabel} aria-describedby={depthHint}>
            {(['brief', 'full'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => app.setDepth(d)}
                aria-pressed={app.depth === d}
                className={`h-10 flex-1 text-[13px] transition-colors ${app.depth === d ? 'bg-panel-3 text-accent' : 'text-ink-dim hover:text-ink'}`}
              >
                {d === 'brief' ? 'Short' : 'Full'}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span>
            <span className="block text-[13.5px] text-ink">Veil the unknown world</span>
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
              className="h-9 rounded-lg border border-line bg-panel-2 px-2 text-[12.5px] text-ink-dim"
            >
              <option value={2500}>Brisk</option>
              <option value={4000}>Steady</option>
              <option value={6500}>Slow</option>
            </select>
            {/* 36px tall beside the speed, with .tap's 44px for a finger */}
            <button
              type="button"
              onClick={go(() => app.setPlaying((p) => !p))}
              className="btn-accent tap h-9 rounded-lg border border-accent/45 bg-accent/12 px-3 text-[12.5px] text-accent hover:bg-accent/20"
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
      <div {...root} className="veil-in fixed inset-0 z-50 flex flex-col justify-end bg-space/60 backdrop-blur-[2px]">
        {/* a sheet from the bottom edge, so it goes back down when it leaves (dialogs.css) */}
        <div className="menu-sheet glass-strong plate-in max-h-[90dvh] overflow-y-auto rounded-t-3xl px-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]" onClick={(e) => e.stopPropagation()}>
          <div className="flex h-7 items-center justify-center" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-line-bright" />
          </div>
          {body}
          <div className="px-3 pt-3">
            <button type="button" onClick={exit.close} className="btn-glass h-11 w-full rounded-xl border border-line text-[13px] text-ink-dim hover:border-line-bright hover:text-ink active:bg-panel-3">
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
    <div {...root} className="fixed inset-0 z-50">
      <div className="glass-strong plate-in absolute right-3 top-[60px] max-h-[calc(100dvh-76px)] w-[340px] overflow-y-auto rounded-2xl p-2" onClick={(e) => e.stopPropagation()}>
        {body}
        <p className="px-3 pb-1 pt-4 text-[11px] text-ink-dim">
          Made with care by <AuthorLink />
        </p>
      </div>
    </div>
  );
}
