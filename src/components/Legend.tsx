// the key. folded to a small chip until it's wanted, and only ever listing what is actually
// on the globe this year, so it reads as a description of the picture, not a catalogue

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { ControlStatus, RegionId } from '../types';
import { useExit } from '../lib/useExit';
import '../styles/chrome.css';

// the open key's head, its label for Rome and about eight rows: with less room than this (a
// phone with a path's bar above and the reading at half height gave it 125px, three rows) it
// opens over the foot of the screen instead, where it can be read
const ROOM_FOR_EIGHT = 232;

// whether a list has more than it shows, below or above. it scrolled with no sign that it did: the
// rows stopped at the foot as if that were all of them. read after every render (the rows change with
// the year) and as it scrolls or changes size
function useMoreBelow(ref: RefObject<HTMLElement | null>): string | undefined {
  // 'below', 'above', 'both', or nothing: which ends have rows out of sight
  const [more, setMore] = useState<string | undefined>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    // folded: nothing is out of sight, and the next opening starts from that
    if (!el) return setMore(undefined);
    const read = () => {
      const below = el.scrollHeight - el.scrollTop - el.clientHeight > 2;
      const above = el.scrollTop > 2;
      setMore(below && above ? 'both' : below ? 'below' : above ? 'above' : undefined);
    };
    read();
    el.addEventListener('scroll', read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', read);
      ro.disconnect();
    };
  });
  return more;
}

const RAMP: { label: string; fill: string }[] = [
  { label: 'Roman core', fill: 'var(--color-status-core)' },
  { label: 'Province', fill: 'var(--color-status-provincial)' },
  { label: 'Client state', fill: 'var(--color-status-client)' },
  { label: 'Contested', fill: 'var(--color-status-contested)' },
];

// one entry per colour: a corpus rival and the world family it belongs to share a hue
const POWERS: { key: string; rival?: string; families: string[]; label: string; fill: string }[] = [
  { key: 'carthage', rival: 'rival-carthage', families: ['carthage'], label: 'Carthage and Phoenicia', fill: 'var(--color-rival-carthage)' },
  { key: 'hellenistic', rival: 'rival-hellenistic', families: ['hellenistic'], label: 'Greek and Hellenistic', fill: 'var(--color-rival-hellenistic)' },
  { key: 'iranian', rival: 'rival-parthia', families: ['iranian'], label: 'Persia: Achaemenid, Parthian, Sasanian', fill: 'var(--color-rival-parthia)' },
  { key: 'celtic', rival: 'rival-celtic', families: ['celtic'], label: 'Celtic peoples', fill: 'var(--color-rival-celtic)' },
  { key: 'iberian', families: ['iberian'], label: 'Iberians, Tartessos, Basques', fill: 'var(--color-world-iberian)' },
  { key: 'germanic', rival: 'rival-germanic', families: ['germanic'], label: 'Germanic peoples', fill: 'var(--color-rival-germanic)' },
  { key: 'steppe', rival: 'rival-steppe', families: ['steppe'], label: 'Peoples of the steppe', fill: 'var(--color-rival-steppe)' },
  { key: 'italic', families: ['italic'], label: 'Etruscans and Italic peoples', fill: 'var(--color-world-italic)' },
  { key: 'balkan', families: ['balkan'], label: 'Thracians, Dacians, Illyrians', fill: 'var(--color-world-balkan)' },
  { key: 'near-eastern', families: ['near-eastern'], label: 'Assyria, Babylon, the old Near East', fill: 'var(--color-world-near-eastern)' },
  { key: 'nile', families: ['nile'], label: 'Egypt, Kush and Aksum', fill: 'var(--color-world-nile)' },
  { key: 'african', families: ['african'], label: 'Africa', fill: 'var(--color-world-african)' },
  { key: 'arabian', families: ['arabian'], label: 'Arabia', fill: 'var(--color-world-arabian)' },
  { key: 'indian', families: ['indian'], label: 'India', fill: 'var(--color-world-indian)' },
  { key: 'central-asian', families: ['central-asian'], label: 'Central Asia', fill: 'var(--color-world-central-asian)' },
  { key: 'chinese', families: ['chinese'], label: 'China', fill: 'var(--color-world-chinese)' },
  { key: 'east-asian', families: ['east-asian'], label: 'Korea, Japan, south-east Asia', fill: 'var(--color-world-east-asian)' },
  { key: 'americas', families: ['americas'], label: 'The Americas', fill: 'var(--color-world-americas)' },
  { key: 'oceanic', families: ['oceanic'], label: 'Australia and the Pacific', fill: 'var(--color-world-oceanic)' },
];

function Swatch({ fill, pattern }: { fill?: string; pattern?: 'hatch' | 'dots' | 'lost' | 'veil' }) {
  if (pattern === 'hatch') {
    return (
      <svg width="14" height="14" className="swatch shrink-0 overflow-hidden rounded-[4px]" aria-hidden="true">
        <rect width="14" height="14" rx="4" fill="var(--color-status-provincial)" />
        <path d="M -2 4 L 4 -2 M 0 14 L 14 0 M 10 16 L 16 10" stroke="var(--color-sea)" strokeWidth="2.4" />
      </svg>
    );
  }
  if (pattern === 'dots') {
    return (
      <svg width="14" height="14" className="swatch shrink-0 rounded-[4px]" aria-hidden="true">
        <rect width="14" height="14" rx="4" fill="var(--color-status-provincial)" />
        {[4, 10].flatMap((x) => [4, 10].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="var(--color-sea)" />))}
      </svg>
    );
  }
  if (pattern === 'lost') {
    return (
      <svg width="14" height="14" className="swatch shrink-0" aria-hidden="true">
        <rect x="1" y="1" width="12" height="12" rx="2" fill="none" stroke="var(--color-status-lost-outline)" strokeWidth="1.5" strokeDasharray="3 2" />
      </svg>
    );
  }
  if (pattern === 'veil') {
    return <span className="swatch dlg-swatch legend-veil h-3.5 w-3.5 shrink-0 rounded-[4px]" aria-hidden="true" />;
  }
  // lit along its top (.dlg-swatch), so it reads as a chip of the globe
  return <span className="swatch dlg-swatch h-3.5 w-3.5 shrink-0 rounded-[4px]" style={{ background: fill }} aria-hidden="true" />;
}

interface Props {
  control: Record<RegionId, ControlStatus>;
  /** world families on the globe this year */
  families: Set<string>;
  /** some of the planet is still beyond the Mediterranean world's knowledge */
  veiled: boolean;
  onAbout: () => void;
  /** room above the key's anchor, so the open key never runs under the top bar */
  maxH?: number;
  /** room beside the key's anchor, so the open key stops short of the globe buttons */
  maxW?: number;
  /** the theme filter's chip, on a dock too narrow for it beside the open key: it sits beside the
   *  folded key and at the top of the open one, so it never stacks up into the year caption */
  chip?: ReactNode;
}

export default function Legend({ control, families, veiled, onAbout, maxH, maxW, chip }: Props) {
  const [open, setOpen] = useState(false);
  // folding plays the key out the way the sheets leave, and the chip comes back after it (never
  // on first paint: only once the key has been folded)
  const [folded, setFolded] = useState(false);
  const exit = useExit(() => {
    setOpen(false);
    setFolded(true);
  });
  const hideRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLButtonElement>(null);
  // the button you pressed disappears as the key opens or folds; keep focus on its counterpart.
  // before paint, so focus never rests on the page for a frame. only when `open` really changes:
  // a has-run flag let StrictMode's second mount put focus on the chip as the page loaded
  const was = useRef(open);
  useLayoutEffect(() => {
    if (was.current === open) return;
    was.current = open;
    if (!document.activeElement || document.activeElement === document.body) (open ? hideRef : showRef).current?.focus();
  }, [open]);
  // the part that scrolls when the room is short, and the list of everyone else inside it
  const bodyRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const bodyMore = useMoreBelow(bodyRef);
  const listMore = useMoreBelow(listRef);
  // too little room above the anchor: laid over the foot of the screen (over the reading), so the
  // globe above stays in view while the key is read. decided as it opens and kept while it is
  // open, so a sheet moving under it never swaps one for the other mid-read
  const [over, setOver] = useState(false);
  // beside the globe with room to spare, the list of everyone else keeps to under a third of the
  // screen and scrolls on its own, so the lines under it stay in sight. where the room is short
  // enough that the key scrolls anyway, the list runs its length instead and the key scrolls as
  // one: a list that scrolls inside a list that scrolls is a trap for a finger. set once the key
  // is seen to scroll and kept until it folds (letting the list out only makes the key longer)
  const [whole, setWhole] = useState(false);
  if (bodyMore && !whole) setWhole(true);
  const oneScroll = over || whole;
  const present = useMemo(() => new Set(Object.values(control)), [control]);
  const powers = POWERS.filter((p) => (p.rival && present.has(p.rival as ControlStatus)) || p.families.some((f) => families.has(f)));
  const roman = RAMP.filter((_, i) => present.has((['core', 'provincial', 'client', 'contested'] as ControlStatus[])[i]));

  return (
    <div className="pointer-events-auto">
      {open ? (
        ((panel) => (over ? createPortal(panel, document.body) : panel))(
        <div
          ref={exit.ref}
          onAnimationStart={exit.onAnimationStart}
          onAnimationEnd={exit.onAnimationEnd}
          data-leaving={exit.leaving ? '' : undefined}
          // folding, it only stops taking the pointer. it isn't modal: made inert with focus on
          // Hide, it dropped focus to the page for the length of the exit
          className={`glass plate-in flex flex-col overflow-hidden rounded-2xl px-3.5 pt-2.5 text-[11.5px] leading-tight ${over ? 'key-over' : 'w-[min(300px,calc(100vw-24px))]'} ${exit.leaving ? 'pointer-events-none' : 'pointer-events-auto'}`}
          style={
            over
              ? undefined
              : {
                  maxHeight: maxH ? Math.max(72, maxH) : undefined,
                  // the notch insets come off the room too, since the key and the buttons both clear them.
                  // never narrower than 210, where the two columns of names still fit
                  width: maxW ? `max(210px, min(300px, calc(100vw - 24px), calc(${maxW}px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))))` : undefined,
                }
          }
          role="region"
          aria-label="Key to the globe"
        >
          <div className="flex shrink-0 items-center justify-between">
            {/* held to the 15px line the 10px label had */}
            <span className="eyebrow leading-[15px]">Key</span>
            <button ref={hideRef} type="button" onClick={exit.close} className="btn-ghost tap rounded-full px-1.5 py-0.5 text-[11px] text-ink-dim hover:text-ink" aria-label="Hide the key">
              Hide
            </button>
          </div>
          {/* everything under the head scrolls as one when the room is short, and fades at the foot
              while there is more below */}
          <div ref={bodyRef} className="key-scroll scroll-slim -mx-3.5 min-h-0 overflow-y-auto px-3.5 pb-3" data-more={bodyMore}>
          {chip && <div className="mt-2 flex">{chip}</div>}
          <div className="mt-2 text-[10.5px] font-medium text-ink-dim">Rome, brighter where its hold is firmer</div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {(roman.length ? roman : RAMP).map((s) => (
              <div key={s.label} className="flex items-center gap-1.5 text-ink">
                <Swatch fill={s.fill} />
                {s.label}
              </div>
            ))}
            {present.has('breakaway') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="hatch" />
                Breakaway
              </div>
            )}
            {present.has('transient') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="dots" />
                Held, briefly
              </div>
            )}
            {present.has('lost') && (
              <div className="flex items-center gap-1.5 text-ink">
                <Swatch pattern="lost" />
                Once Roman
              </div>
            )}
          </div>
          {powers.length > 0 && (
            <>
              <div className="mt-3 text-[10.5px] font-medium text-ink-dim">Everyone else</div>
              <div ref={listRef} className={`mt-1.5 space-y-1.5 ${oneScroll ? '' : 'key-scroll scroll-slim max-h-[30dvh] overflow-y-auto pr-1'}`} data-more={oneScroll ? undefined : listMore}>
                {powers.map((p) => (
                  <div key={p.key} className="flex items-center gap-1.5 text-ink">
                    <Swatch fill={p.fill} />
                    {p.label}
                  </div>
                ))}
              </div>
            </>
          )}
          {veiled && (
            <div className="mt-3 flex items-center gap-1.5 text-ink">
              <Swatch pattern="veil" />
              Not yet known to the Mediterranean world
            </div>
          )}
          <button type="button" onClick={onAbout} className="mt-3 text-left text-[11px] text-ink-dim underline decoration-line-bright/0 underline-offset-2 transition-colors hover:text-ink hover:decoration-line-bright">
            How to read this globe, and what it can’t tell you
          </button>
          </div>
        </div>
        )
      ) : (
        // marked so the shell can tell the folded key from the open one (a card keeps clear of it)
        <div className="flex items-end gap-2" data-key-folded="">
        <button
          ref={showRef}
          type="button"
          onClick={() => {
            setOver(maxH != null && maxH < ROOM_FOR_EIGHT);
            setWhole(false);
            setOpen(true);
          }}
          className={`btn-glass glass tap group flex select-none items-center gap-2 rounded-full py-1.5 pl-2 pr-3 ${folded ? 'key-return' : ''}`}
          aria-label="Open the key to the globe"
        >
          {/* the ramp as one bar, firm fading to loose, the four steps' width */}
          <span
            className="swatch dlg-swatch h-2.5 w-14 rounded-full"
            style={{ background: `linear-gradient(90deg, ${RAMP.map((s) => s.fill).join(', ')})` }}
            aria-hidden="true"
          />
          <span className="whitespace-nowrap text-[11px] text-ink-dim transition-colors group-hover:text-ink">Key</span>
        </button>
        {chip}
        </div>
      )}
    </div>
  );
}
