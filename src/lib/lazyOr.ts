// a chunk that never arrives (a flaky connection, a deploy mid-visit) shouldn't take the whole
// app down with it, so each lazily loaded piece is given a stand-in to show instead

import { lazy, type ComponentType } from 'react';

export function lazyOr<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, standIn: ComponentType<P>) {
  return lazy(() => load().catch(() => ({ default: standIn })));
}
