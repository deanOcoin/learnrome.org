// which of the zones word reached by an event the "On the globe" box names, and how many wait
// behind "N more". no imports: it rides in the first paint with the box

/** how the box's sentence ends. "the Mediterranean world", the people, as WORLD.md says it: plain
 *  "the Mediterranean" read as the sea, which made nonsense of Africa or Ibiza having heard of it */
export const HORIZON_HEARD = 'has reached the Mediterranean world.';

/** the zone names the box names for an event, and how many wait behind "N more". names that hold
 *  " and " come first, the rest keep their order; up to four are all named, of five or more three */
export function horizonNames(names: readonly string[], open: boolean): { shown: string[]; more: number } {
  // a name with its own "and" (Thrace and Illyria) leads: in the middle of a list it would read as
  // two names, and "Elam, Thrace and Illyria and Ararat" as a sentence that lost its way
  const joined = names.filter((n) => n.includes(' and '));
  const rest = names.filter((n) => !n.includes(' and '));
  const all = [...joined, ...rest];
  if (open || all.length <= 4) return { shown: all, more: 0 };
  return { shown: all.slice(0, 3), more: all.length - 3 };
}
