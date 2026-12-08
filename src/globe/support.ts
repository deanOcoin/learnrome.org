// kept apart from the engine so asking the question doesn't download three.js
export function webgl2Available(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    // give the context back at once: a probe that kept it would hold one of the page's few
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * a small screen, either way up: the globe keeps fewer tiles in memory there and a story's stage
 * draws lighter. asked once by each, of the window as it is then. imports nothing, like the rest of
 * this file, so asking it brings nothing with it
 */
export const smallScreen = (): boolean => Math.min(window.innerWidth, window.innerHeight) < 600;
