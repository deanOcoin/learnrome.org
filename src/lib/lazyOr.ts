// a chunk that never arrives shouldn't take the whole app down with it. the usual cause is a
// page left open across a deploy: its chunks were renamed, so the old ones 404. a blip gets one
// retry; after that the page reloads itself once to pick up the new build, and only if that
// also fails does the stand-in show

import { lazy, type ComponentType } from 'react';

const RELOADED = 'lr-reloaded-for-chunk';

function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED) || 0);
    // never more than once a minute, so a chunk that is really gone can't loop the page
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(RELOADED, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export function lazyOr<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, standIn: ComponentType<P>) {
  return lazy(() =>
    load()
      .catch(() => new Promise<void>((r) => setTimeout(r, 800)).then(load))
      .catch(() => {
        if (reloadOnce()) return new Promise<never>(() => {});
        return { default: standIn };
      })
  );
}
