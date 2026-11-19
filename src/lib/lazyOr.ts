// a chunk that never arrives shouldn't take the whole app down with it. the usual cause is a
// page left open across a deploy: its chunks were renamed, so the old ones 404. a blip gets one
// retry; after that, if a new build really is out there, the page reloads itself once to pick
// it up. otherwise (offline, a flaky line) the stand-in shows and the page stays as it is: a
// reload there would only trade a working page for the browser's error screen, and a chunk that
// fails slowly used to reload the page about once a minute for good

import { createElement, lazy, useEffect, type ComponentType } from 'react';

const RELOADED = 'lr-reloaded-for-chunk';

/** the server's front page names a different entry script than the one running here */
export async function newBuildDeployed(): Promise<boolean> {
  try {
    const mine = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.getAttribute('src');
    if (!mine) return false;
    const res = await fetch('/', { cache: 'no-store' });
    if (!res.ok) return false;
    return !(await res.text()).includes(mine);
  } catch {
    return false;
  }
}

/** reload to pick up a new build, unless this tab already did in the last minute */
export function reloadOnce(): boolean {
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
  // React.lazy keeps whatever its factory resolved to for good, stand-in included. so the lazy
  // component lives in a variable, and a stand-in that goes away swaps in a fresh one: closing
  // the note lets the next open try the network again instead of showing the note all visit
  const make = () =>
    lazy(() =>
      load()
        .catch(() => new Promise<void>((r) => setTimeout(r, 800)).then(load))
        .catch(async () => {
          if ((await newBuildDeployed()) && reloadOnce()) return new Promise<never>(() => {});
          return { default: Failed };
        })
    );
  let shown = 0;
  function Failed(props: P) {
    useEffect(() => {
      shown++;
      return () => {
        shown--;
        // strict mode unmounts and remounts at once in development; only a real close counts
        queueMicrotask(() => {
          if (!shown) current = make();
        });
      };
    }, []);
    return createElement(standIn, props);
  }
  let current = make();
  // react 19 passes ref as an ordinary prop, so the globe's handle still reaches it through here
  return function LazyOr(props: P) {
    return createElement(current, props);
  };
}
