// everything that isn't the globe, the reading or the timeline. a sheet from the bottom edge
// where a thumb reaches on a phone, a card under the button on a wider screen

import { useEffect, useRef, type ReactNode } from 'react';
import { useApp, TAG_FILTERS } from '../lib/useAppState';
import { RouteGlyph, ErrataGlyph, PlatesGlyph, KeycapGlyph } from './ui';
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

function Row({ icon, label, hint, onClick }: { icon?: ReactNode; label: string; hint?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-h-[50px] w-full items-center gap-3 rounded-xl px-3 text-left transition-colors hover:bg-panel-3/70 active:bg-panel-3">
      <span className="flex w-5 justify-center text-ink-dim">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-[11.5px] leading-tight text-ink-dim">{hint}</span>}
      </span>
    </button>
  );
}

export default function Menu({ asSheet, onClose, onBrowseAll, onWholeWorld, veil, onVeil, onFixView }: Props) {
  const app = useApp();
  const panelRef = useRef<HTMLDivElement>(null);
  // a row that opens another panel hands focus on to it; the menu doesn't pull it back
  const handedOff = useRef(false);
  const go = (fn: () => void, opens = false) => () => {
    if (opens) handedOff.current = true;
    onClose();
    fn();
  };

  // a modal behaves like one: focus moves in, Tab stays inside, Esc closes it (and only it),
  // and focus goes back to the button that opened it
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () =>
      [...(panelRef.current?.querySelectorAll<HTMLElement>('button, select, [href], input, [tabindex]:not([tabindex="-1"])') ?? [])].filter((el) => !el.hasAttribute('disabled'));
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      // another dialog opened on top (search, say) owns the keys until it closes
      const panel = panelRef.current;
      if ([...document.querySelectorAll('[aria-modal="true"]')].some((d) => panel && !d.contains(panel))) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === 'Tab') {
        const els = focusables();
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // capture, so the app's own Esc (which clears the selection) never sees it
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      // back to the button that opened it, but only if focus has nowhere better to be
      if (!handedOff.current && (!document.activeElement || document.activeElement === document.body)) opener?.focus?.();
    };
  }, []);

  const body = (
    <>
      <Row icon={<RouteGlyph />} label="Guided tours" hint="Seven paths, from fifteen minutes to an evening" onClick={go(() => app.setShowLanding(true), true)} />
      <Row icon={<ErrataGlyph />} label="What you probably had wrong" hint="Eighty-two corrections, gently made" onClick={go(() => app.setShowMisconceptions(true), true)} />
      <Row icon={<PlatesGlyph />} label="Rome at a glance" hint="264 BCE, 117 CE and 400 CE side by side" onClick={go(() => app.setShowGlance(true), true)} />
      <Row label="Every event, in order" hint="The whole timeline as a list you can search" onClick={go(onBrowseAll, true)} />
      <Row label="Show the whole world" onClick={go(onWholeWorld)} />
      <Row label="How to read the globe" hint="And what no map of antiquity can tell you" onClick={go(() => app.setShowAbout(true), true)} />
      {!asSheet && <Row icon={<KeycapGlyph />} label="Keyboard shortcuts" onClick={go(() => app.setShowHelp(true), true)} />}
      {onFixView && <Row label="Fix the view" hint="If the page has drifted or zoomed, this puts it back" onClick={go(onFixView)} />}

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

        <div>
          <span className="block text-[10px] uppercase tracking-[0.16em] text-ink-dim">How much to read</span>
          <div className="mt-2 flex overflow-hidden rounded-lg border border-line" role="group" aria-label="Reading depth">
            {(['brief', 'full'] as const).map((d) => (
              <button
                key={d}
                onClick={() => app.setDepth(d)}
                aria-pressed={app.depth === d}
                className={`h-10 flex-1 text-[13px] ${app.depth === d ? 'bg-panel-3 text-accent' : 'text-ink-dim hover:text-ink'}`}
              >
                {d === 'brief' ? 'The short version' : 'Everything'}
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
            <button
              onClick={go(() => app.setPlaying((p) => !p))}
              className="h-9 rounded-lg border border-accent/45 bg-accent/12 px-3 text-[12.5px] text-accent"
            >
              {app.playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
      </div>
    </>
  );

  if (asSheet) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-end bg-space/60 backdrop-blur-[2px]" onClick={onClose} role="dialog" aria-modal="true" aria-label="Menu">
        <div ref={panelRef} className="glass-strong plate-in max-h-[90dvh] overflow-y-auto rounded-t-3xl px-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]" onClick={(e) => e.stopPropagation()}>
          <div className="flex h-7 items-center justify-center" aria-hidden="true">
            <span className="h-1 w-10 rounded-full bg-line-bright" />
          </div>
          {body}
          <div className="px-3 pt-3">
            <button onClick={onClose} className="h-11 w-full rounded-xl border border-line text-[13px] text-ink-dim active:bg-panel-3">
              Close
            </button>
          </div>
          <p className="px-3 pt-3 text-center text-[11px] text-ink-dim">
            Made with care by <span className="text-ink">Dean Mostafa</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50" onClick={onClose} role="dialog" aria-modal="true" aria-label="Menu">
      <div ref={panelRef} className="glass-strong plate-in absolute right-3 top-[60px] max-h-[calc(100dvh-76px)] w-[340px] overflow-y-auto rounded-2xl p-2" onClick={(e) => e.stopPropagation()}>
        {body}
        <p className="px-3 pb-1 pt-4 text-[11px] text-ink-dim">
          Made with care by <span className="text-ink">Dean Mostafa</span>
        </p>
      </div>
    </div>
  );
}
