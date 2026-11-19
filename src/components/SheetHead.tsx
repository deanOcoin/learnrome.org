// the phone and tablet sheet's header: the arrows that step (or walk a tour's path) and the
// year and title between them, which also grow and shrink the sheet. its own file so the reading
// layer can change it without touching the shell

import { formatYear } from '../types';
import { useApp } from '../lib/useAppState';
import { useNeighbours } from './Reader';
import type { SnapId } from './BottomSheet';

export default function SheetHead({ snap, onToggleSize }: { snap: SnapId; onToggleSize: () => void }) {
  const app = useApp();
  const nb = useNeighbours();
  return (
    <div className="px-3 pb-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => nb.go(-1)}
          disabled={!nb.prev}
          aria-label={nb.onPath ? (nb.prev ? `Previous stop: ${nb.prev.title}` : 'Start of the path') : 'Previous event'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim active:bg-panel-3 disabled:opacity-25"
        >
          ←
        </button>
        <button onClick={onToggleSize} className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center text-left">
          <span className="tnum text-[11px] leading-tight text-accent">{formatYear(app.event.year)}</span>
          <span className="truncate text-[15px] leading-tight text-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 560 }}>
            {app.event.title}
          </span>
          <span className="sr-only">{snap === 'full' ? ', collapse the reading' : ', expand the reading'}</span>
        </button>
        <button
          onClick={() => nb.go(1)}
          disabled={!nb.next}
          aria-label={nb.onPath ? (nb.next ? `Next stop: ${nb.next.title}` : 'End of the path') : 'Next event'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-dim active:bg-panel-3 disabled:opacity-25"
        >
          →
        </button>
      </div>
    </div>
  );
}
