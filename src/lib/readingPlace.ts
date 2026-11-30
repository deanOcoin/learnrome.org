// how far down the open event's text the reader is, noted as they scroll it. a history entry and
// the reader's place both remember it, so Back and the way back put the text where it was. kept
// here rather than read off the scroller when it's wanted: while a region's or a power's history
// is open the scroller holds a different text, and its position isn't the event's

let at = { id: '', top: 0 };

/** the open event's reading was scrolled to here */
export function noteReadingTop(id: string, top: number): void {
  at = { id, top };
}

/** where the reader was in that event's text, or the top if it isn't the one they were in */
export function readingTop(id: string): number {
  return at.id === id ? Math.max(0, Math.round(at.top)) : 0;
}
