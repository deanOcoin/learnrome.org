// the shell's way of knowing the globe came up, without importing the engine (which would pull
// three.js into the first paint). the engine reports its first frame here; the shell waits here

type Page = Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;

let waiting: (() => void) | null = null;

/** the engine calls this when the planet is on screen */
export function globeIsUp() {
  waiting?.();
}

/**
 * calls failed if the globe hasn't come up after ms, and returns the way to stop waiting. a
 * chunk or an image that stalls is neither a success nor a failure, and used to leave the
 * globe's curtain there for the whole visit. a hidden tab draws no frames, so the globe can't
 * come up in one: the clock runs only while the page is showing, and starts again when it is
 */
export function watchGlobe(failed: () => void, ms = 45_000, page: Page = document): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = () => {
    clearTimeout(timer);
    timer = page.visibilityState === 'hidden' ? undefined : setTimeout(failed, ms);
  };
  const stop = () => {
    clearTimeout(timer);
    page.removeEventListener('visibilitychange', arm);
    if (waiting === stop) waiting = null;
  };
  waiting = stop;
  page.addEventListener('visibilitychange', arm);
  arm();
  return stop;
}
