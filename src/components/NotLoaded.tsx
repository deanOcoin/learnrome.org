// shown in place of a panel whose code didn't arrive. closing it lets the next open try again
// (lazyOr), and Reload is there for when the network still won't give it up

import { useEffect } from 'react';

export default function NotLoaded({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[64px] z-[70] flex justify-center px-4" role="alert">
      <div className="glass-strong pointer-events-auto flex items-center gap-3 rounded-2xl py-2.5 pl-4 pr-2 text-[13px] text-ink">
        <span>This part didn't load. Reloading the page usually brings it back.</span>
        <button onClick={() => window.location.reload()} className="shrink-0 rounded-full border border-accent/45 bg-accent/12 px-3 py-1 text-[12px] text-accent">
          Reload
        </button>
        <button type="button" onClick={onClose} className="tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-dim hover:text-ink" aria-label="Close">
          ×
        </button>
      </div>
    </div>
  );
}
