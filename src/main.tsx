import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/literata';
import '@fontsource-variable/inter';
// no italic faces: the browser slants the upright ones. the real italics were tried, but one
// fetched late (polity names arriving with the world layer on a slow line) relaid out every
// Fraunces and Literata line, and Chrome took that repaint as the page's largest paint: 11 s
// instead of under 2 on Lighthouse's phone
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
