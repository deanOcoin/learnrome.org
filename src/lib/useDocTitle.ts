// the tab's name, and the history entry's, follow what is open, in the reading pages' own form:
// 'The Battle of Cannae, 216 BCE (August 2) · LearnRome' for an entry, the ruler's name for a
// ruler or their story, the page's own title while the opening has the screen

import { useEffect, useState } from 'react';
import { formatEventDate } from '../types';
import { plain } from './placeText';
import { loadRulerIndex } from './rulers';
import type { AppState } from './useAppState';

// index.html's, read once before anything changes it
const HOME = typeof document === 'undefined' ? 'LearnRome' : document.title;

export function docTitle(app: Pick<AppState, 'opening' | 'event' | 'rulers' | 'story'>, rulerName: string | null): string {
  if (rulerName) return `${rulerName} · LearnRome`;
  if (app.rulers || app.story) return 'Rulers · LearnRome';
  if (app.opening) return HOME;
  return `${plain(app.event.title)}, ${formatEventDate(app.event)} · LearnRome`;
}

export function useDocTitle(app: Pick<AppState, 'opening' | 'event' | 'rulers' | 'story'>): void {
  const ruler = app.story?.id ?? app.rulers?.ruler ?? null;
  // the roster is a chunk of its own: asked for only once a ruler is open
  const [named, setNamed] = useState<{ id: string; name: string } | null>(null);
  useEffect(() => {
    if (!ruler) return;
    let live = true;
    loadRulerIndex().then(
      (ix) => {
        const r = ix.byId(ruler);
        if (live && r) setNamed({ id: ruler, name: r.name });
      },
      () => undefined
    );
    return () => {
      live = false;
    };
  }, [ruler]);
  const title = docTitle(app, ruler && named?.id === ruler ? named.name : null);
  useEffect(() => {
    document.title = title;
  }, [title]);
}
