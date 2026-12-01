import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// one family for everything: Inter, with its optical sizes, so the large type (the year, the
// titles) draws in Inter Display's tighter cut and the small in the text cut. one font file per
// script instead of three families' worth. no italic faces: the browser slants the upright one.
// a real italic fetched late once relaid out every line, and Chrome took that repaint as the
// page's largest paint: 11 s instead of under 2 on Lighthouse's phone
import '@fontsource-variable/inter/opsz.css';
import './index.css';
import App from './App';
import { EVENTS } from './data/events';
import { initialIndex } from './lib/useAppState';
import { prefetchEra } from './lib/prose';
import ErrorBoundary from './components/ErrorBoundary';

// a page translator (Chrome's) swaps the page's text nodes for <font> elements of its own. React
// still holds the old nodes, and the next time it removes one, or inserts before one, the browser
// throws because the node is no longer where React left it: the whole app fell to its error
// screen on the first step after translating. asked to act on a node that isn't this node's
// child, these two now do nothing. set before React mounts.
// it stops the crash and no more: text React rewrites in place stays as the translator left it,
// so what changes with the event has to be an element keyed by the event (EventPanel)
const { removeChild, insertBefore } = Node.prototype;
// said in development, where a skipped call may be a bug of ours and would leave no other trace
const skipped = (what: string, node: Node) => {
  if (import.meta.env.DEV) console.warn(`${what} skipped: not a child of this node`, node);
};
Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
  if (child.parentNode === this) return removeChild.call(this, child) as T;
  skipped('removeChild', child);
  return child;
};
Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, before: Node | null): T {
  if (!before || before.parentNode === this) return insertBefore.call(this, node, before) as T;
  skipped('insertBefore', before);
  return node;
};

// the opening event's prose is the largest thing on the first screen; ask for it before React's
// first render rather than after it
prefetchEra(EVENTS[initialIndex()].era);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
