import { useEffect, useState } from 'react';
import { removeStored } from './storage';
import { writeEntry } from './address';

// one shell for every screen. what changes with the viewport is where the reader docks:
// beside the globe when there's width to spare, under it as a sheet when there isn't.
// keyed on the viewport, never the user-agent, so "Request Desktop Site" still works by
// widening the layout viewport. pointer: coarse is deliberately left out, it would trap
// touch laptops in the phone arrangement

export type Dock = 'side' | 'bottom';

export interface Viewport {
  w: number;
  h: number;
  dock: Dock;
  /** small enough that chrome should shrink to its essentials */
  compact: boolean;
}

const LS_KEY = 'learnrome:dock';

// ?dock=side|bottom (or the older ?layout=desktop|mobile) pins the layout for testing. it lives
// in the address only: it used to be saved, so one link could pin a visitor's layout for good
// with nothing in the app to undo it. what an older build saved is forgotten here
removeStored(LS_KEY);
removeStored('learnrome:layout');

function readOverride(): Dock | null {
  const p = new URLSearchParams(window.location.search);
  const q = p.get('dock') ?? ({ desktop: 'side', mobile: 'bottom' } as Record<string, string>)[p.get('layout') ?? ''];
  return q === 'side' || q === 'bottom' ? q : null;
}

export function dockFor(w: number, h: number): Dock {
  const aspect = w / Math.max(1, h);
  // a landscape phone is short and wide: a sheet would leave no globe, a side panel leaves plenty
  if (w >= 900 && aspect >= 1.05) return 'side';
  if (w >= 640 && aspect >= 1.55) return 'side';
  return 'bottom';
}

function measure(): Viewport {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dock = readOverride() ?? dockFor(w, h);
  return { w, h, dock, compact: w < 640 || h < 520 };
}

export function useViewport(): Viewport {
  const [vp, setVp] = useState<Viewport>(() =>
    typeof window === 'undefined' ? { w: 1280, h: 800, dock: 'side', compact: false } : measure()
  );
  useEffect(() => {
    // matchMedia change is dropped for engine-driven resizes (devtools, orientation, URL-bar
    // collapse), so read the size directly on resize as well
    const apply = () =>
      setVp((prev) => {
        const next = measure();
        return prev.w === next.w && prev.h === next.h && prev.dock === next.dock && prev.compact === next.compact ? prev : next;
      });
    apply();
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    window.visualViewport?.addEventListener('resize', apply);
    return () => {
      window.removeEventListener('resize', apply);
      window.removeEventListener('orientationchange', apply);
      window.visualViewport?.removeEventListener('resize', apply);
    };
  }, []);
  return vp;
}

export function clearDockOverride() {
  const url = new URL(window.location.href);
  url.searchParams.delete('dock');
  url.searchParams.delete('layout');
  // the entry keeps what it carried (the reader's place, how far down they were)
  writeEntry('replace', window.history.state, url);
}
