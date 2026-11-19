// a faint planet where the globe will be, while its code and imagery are still on the way: on a
// slow line the black space under the reading looked broken. it is all css (shell.css), with no
// images or anything else to fetch, so the first paint costs the same. the globe's own curtain
// draws the same planet until its first frame and then fades, so the hand-over is one dissolve.
// it never imports the globe: that would pull three.js into the first paint

import type { CSSProperties } from 'react';

interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * where the globe sits in the room the panels leave it, as custom properties for the stage: the
 * camera's own framing (camera.ts globeDistance), 86% of the shorter side, centred. it gives up a
 * little size where the line under it would otherwise run into the sheet or the timeline
 */
export function globeSpot(insets: Insets, w: number, h: number): CSSProperties {
  const fw = Math.max(80, w - insets.left - insets.right);
  const fh = Math.max(80, h - insets.top - insets.bottom);
  const r = Math.max(32, Math.min((Math.min(fw, fh) / 2) * 0.86, fh / 2 - 28));
  return {
    '--globe-x': `${Math.round(insets.left + fw / 2)}px`,
    '--globe-y': `${Math.round(insets.top + fh / 2)}px`,
    '--globe-r': `${Math.round(r)}px`,
  } as CSSProperties;
}

// not .globe-host: its background shorthand comes later in the cascade and would wipe the planet
export default function GlobePlaceholder() {
  return <div className="globe-waiting absolute inset-0" aria-hidden="true" />;
}
