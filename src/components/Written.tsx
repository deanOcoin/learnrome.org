import { writtenWhen } from '../data/witnesses';
import type { Source } from '../types';

/**
 * how far a source stands from the entry that cites it, set after its work in both lists of
 * sources: ', written about 70 years later'. in the gold of 'What led here', which says the same
 * kind of thing. nothing for a modern historian
 */
export default function Written({ source, year, yearEnd }: { source: Source; year: number; yearEnd?: number }) {
  const when = writtenWhen(source, year, yearEnd);
  if (!when) return null;
  return (
    <>
      , <span className="font-medium text-accent/90">written {when}</span>
    </>
  );
}
