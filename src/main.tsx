import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/literata';
import '@fontsource-variable/inter';
// the real italics, so polity names and Latin in the prose aren't the upright face slanted by
// the browser. nothing is fetched until italic text is drawn: first paint doesn't pay for them
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/literata/wght-italic.css';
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
