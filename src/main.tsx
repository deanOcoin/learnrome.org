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
