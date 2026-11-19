// the shortcuts drawn as a keyboard, keys where they physically sit, and holding
// a real Shift changes the arrow caps in place.

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { useExit } from '../lib/useExit';
import { Veil, SheetHeader } from './ui';

interface Props {
  onClose: () => void;
}

interface Key {
  cap: string;
  action: string;
  shiftAction?: string;
  /** fills its row, the space bar */
  wide?: boolean;
  width?: string;
}

const KEYS: Record<string, Key> = {
  // one at a time: help over the welcome closes to the welcome
  esc: { cap: 'Esc', action: 'Close what’s on top' },
  slash: { cap: '/', action: 'Search for an event, a place or a year' },
  b: { cap: 'B', action: 'Switch between Short and Full' },
  question: { cap: '?', action: 'This sheet' },
  space: { cap: 'Space', action: 'Play through history, or pause', wide: true },
  // two units wide and hard left, where Shift is. full width would read as another space bar
  shift: { cap: '⇧', action: 'Hold it to move a whole era at a time', width: 'w-[104px]' },
  home: { cap: 'Home', action: 'Back to 1000 BCE' },
  end: { cap: 'End', action: 'Forward to 1453' },
  left: { cap: '←', action: 'The event before', shiftAction: 'The era before' },
  right: { cap: '→', action: 'The next event', shiftAction: 'The next era' },
  f: { cap: 'F', action: 'Bring the globe back to this event' },
  w: { cap: 'W', action: 'Pull back to see the whole world' },
  n: { cap: 'N', action: 'Turn north up and look straight down' },
  plus: { cap: '+', action: 'Closer' },
  minus: { cap: '−', action: 'Further away' },
};

// a real component at module level: declared inside the sheet it was a new type on every
// render, so the focus that lights a key remounted every key and dropped focus to the page
function Cap({
  id,
  hovered,
  shift,
  setHovered,
}: {
  id: string;
  hovered: string | null;
  shift: boolean;
  setHovered: Dispatch<SetStateAction<string | null>>;
}) {
  const k = KEYS[id];
  const lit = hovered === id;
  const shifted = shift && !!k.shiftAction;
  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(id)}
      onMouseLeave={() => setHovered((h) => (h === id ? null : h))}
      onFocus={() => setHovered(id)}
      onBlur={() => setHovered((h) => (h === id ? null : h))}
      aria-label={`${k.cap}: ${k.action}${k.shiftAction ? `. With Shift held: ${k.shiftAction}` : ''}`}
      className={`keycap flex h-9 items-center justify-center px-2 text-[12px] transition-colors ${
        k.wide ? 'flex-1' : (k.width ?? 'w-11')
      } ${lit || shifted ? 'text-accent' : 'text-ink'}`}
      style={
        lit || shifted
          ? { borderColor: 'var(--color-accent)', background: 'color-mix(in srgb, var(--color-accent) 12%, transparent)' }
          : undefined
      }
    >
      <span className="tnum">{k.cap}</span>
    </button>
  );
}

// ? opens this sheet and ? closes it, the same way Escape does (and, pressed while it leaves,
// keeps it). not from a text field, where the app never takes it for help either: it's a '?'
const isHelpKey = (e: KeyboardEvent) => e.key === '?' && !(e.target as Element | null)?.closest?.('input, textarea, select');

export default function ShortcutsHelp({ onClose }: Props) {
  const exit = useExit(onClose, isHelpKey);
  const [hovered, setHovered] = useState<string | null>(null);
  const [shift, setShift] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => e.key === 'Shift' && setShift(true);
    const up = (e: KeyboardEvent) => e.key === 'Shift' && setShift(false);
    const blur = () => setShift(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  const active = hovered ? KEYS[hovered] : null;
  const cap = { hovered, shift, setHovered };
  const readout = active
    ? shift && active.shiftAction
      ? active.shiftAction
      : active.action
    : null;

  return (
    <Veil exit={exit} label="Keyboard shortcuts">
      <div
        className="glass-strong plate-in my-0 h-full w-full rounded-none p-5 sm:my-auto sm:h-auto sm:max-w-lg sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <SheetHeader
          eyebrow="For the keyboard"
          title="Keyboard shortcuts"
          subtitle="Everything you can do without the mouse, drawn where the keys actually sit under your hands."
          onClose={exit.close}
        />

        {/* opaque on purpose, a translucent plate lets the planet run through the keys */}
        <div className="mt-5 rounded-xl border border-line bg-sea p-4">
          <div className="flex gap-6">
            {/* typing side */}
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex gap-2">
                <Cap id="esc" {...cap} />
                <span className="w-3" />
                <Cap id="slash" {...cap} />
                <Cap id="b" {...cap} />
                <Cap id="question" {...cap} />
              </div>
              <div className="flex gap-2">
                <Cap id="f" {...cap} />
                <Cap id="w" {...cap} />
                <Cap id="n" {...cap} />
                <span className="w-3" />
                <Cap id="minus" {...cap} />
                <Cap id="plus" {...cap} />
              </div>
              <div className="flex gap-2">
                <Cap id="shift" {...cap} />
              </div>
              <div className="flex gap-2">
                <Cap id="space" {...cap} />
              </div>
            </div>

            {/* navigation cluster, offset like the real one */}
            <div className="flex shrink-0 flex-col gap-2">
              <div className="flex gap-2">
                <Cap id="home" {...cap} />
                <Cap id="end" {...cap} />
              </div>
              <div className="flex justify-center gap-2 pt-[42px]">
                <Cap id="left" {...cap} />
                <Cap id="right" {...cap} />
              </div>
            </div>
          </div>

          {/* readout, same idiom as the timeline's hover card */}
          <div className="mt-4 flex min-h-[20px] items-center gap-2 border-t border-line pt-3">
            {readout ? (
              <>
                <span className="tnum shrink-0 text-[11px] text-accent">{active!.cap}</span>
                <span className="text-[12.5px] text-ink">{readout}</span>
                {shift && active!.shiftAction && (
                  <span className="ml-auto shrink-0 text-[10px] uppercase tracking-[0.16em] text-accent/80">
                    shift held
                  </span>
                )}
              </>
            ) : (
              <span className="text-[12.5px] text-ink-dim">
                Point at a key to see what it does. Hold <kbd className="keycap px-1 text-[10.5px] text-ink">⇧</kbd> and
                the arrows change.
              </span>
            )}
          </div>
        </div>

        <p className="mt-3 text-[11.5px] leading-relaxed text-ink-dim">
          None of these are needed: everything has a button on screen too. They're for anyone who'd rather keep
          their hands still and let a few centuries go by. You can drag the globe to spin it, scroll to come closer,
          and right-drag to tilt toward the horizon.
        </p>
      </div>
    </Veil>
  );
}
