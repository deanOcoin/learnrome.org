import { writtenWhen } from '../data/writers';
import type { RomeEvent, Source } from '../types';

/**
 * how far a source stands from the entry that cites it, set after its work in both lists of
 * sources and in the work's own tone: ', written about 70 years later'. nothing for a modern
 * historian, or where the note says it
 */
export default function Written({ source, entry }: { source: Source; entry: Pick<RomeEvent, 'id' | 'year' | 'yearEnd' | 'dateNote'> }) {
  const when = writtenWhen(source, entry);
  if (!when) return null;
  return (
    <>
      , <span className="text-ink/80">written {when}</span>
    </>
  );
}
