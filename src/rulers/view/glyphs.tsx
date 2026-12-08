// the sheet's own glyphs, drawn like the app's others: 14px, 1.3 strokes, round ends and joins

/** a story to watch: a play mark with softened corners */
export function PlayGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.6 2.3 9.6 5.6a.46.46 0 0 1 0 .8L3.6 9.7a.46.46 0 0 1-.7-.4V2.7a.46.46 0 0 1 .7-.4Z" fill="currentColor" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );
}

/** play them all, one after another: two marks in a row */
export function ChainGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.2 3.3 6.6 6.6a.5.5 0 0 1 0 .8L2.2 10.7a.45.45 0 0 1-.7-.36V3.66a.45.45 0 0 1 .7-.36Z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      <path d="M7.7 3.3 12.1 6.6a.5.5 0 0 1 0 .8L7.7 10.7a.45.45 0 0 1-.7-.36V3.66a.45.45 0 0 1 .7-.36Z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" opacity=".55" />
    </svg>
  );
}

/** a place on the globe: a pin over the curve of the earth */
export function PinGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 12.2s3.8-3.6 3.8-6.5a3.8 3.8 0 1 0-7.6 0c0 2.9 3.8 6.5 3.8 6.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="7" cy="5.7" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** send this to someone: an arrow rising out of a tray, the mark a phone's own share sheet wears */
export function ShareGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 8.6V1.9M4.5 4.2 7 1.8l2.5 2.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.9 6.6H3.2a1 1 0 0 0-1 1v3.6a1 1 0 0 0 1 1h7.6a1 1 0 0 0 1-1V7.6a1 1 0 0 0-1-1h-.7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
