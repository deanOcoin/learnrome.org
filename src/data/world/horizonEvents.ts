// which horizon zones have come into the Mediterranean's knowledge by which event, so the reader
// can say so on the event itself. run by scripts/build-world.mjs over the whole corpus, which
// writes the answer to generated/horizon-events.gen.ts: the app reads that small file, never this
// one (it would need every event's year and every zone's date)

/** which zones have become known by which event: each dated zone goes to the first event, in
 *  corpus order, whose year is at or after the zone's date. zones known by the first event's year
 *  are the baseline and are left out; so are zones with no date. names within an event run by
 *  date, then in the horizon file's order */
export function horizonEvents(
  events: readonly { id: string; year: number }[],
  zones: readonly { name: string; knownFrom: number | null }[]
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!events.length) return out;
  const first = events[0].year;
  const dated = zones
    .map((z, i) => ({ z, i }))
    .filter(({ z }) => z.knownFrom != null && z.knownFrom > first)
    .sort((a, b) => a.z.knownFrom! - b.z.knownFrom! || a.i - b.i);
  // corpus order, which is year order: a zone goes to the first event at or after its date. a
  // zone dated after the last event belongs to none
  for (const { z } of dated) {
    const e = events.find((ev) => ev.year >= z.knownFrom!);
    if (!e) continue;
    (out[e.id] ??= []).push(z.name);
  }
  // keys in corpus order, whatever order the zones were handed out in
  const ordered: Record<string, string[]> = {};
  for (const e of events) if (out[e.id]) ordered[e.id] = out[e.id];
  return ordered;
}
