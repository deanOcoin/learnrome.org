// a render throw unmounts the whole tree. since position is persisted, a plain
// reload can land back on the crashing event, so "start clean" also wipes URL and storage.

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { removeStored } from '../lib/storage';
import { dropLegacyKeys } from '../lib/legacyKeys';

// the stories' pace and the places stories were left at go too: a story that crashed at the place
// it would carry on from must not come back to it
const START_KEYS = ['learnrome:last-event', 'learnrome:paths', 'learnrome:recent', 'learnrome:depth', 'learnrome:timeline', 'learnrome:story-places', 'learnrome:story-pace'];

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // no analytics endpoint, the console is all a developer will have
    console.error('LearnRome crashed:', error, info.componentStack);
  }

  private startClean = () => {
    // everything stored that the app reads as it starts, so a value a build cannot take doesn't
    // bring the crash back with it. what has been read stays: that is not where the reader was
    for (const key of START_KEYS) removeStored(key);
    dropLegacyKeys();
    // not location.pathname: a path that starts with two slashes reads as another host, and
    // the app only ever lives at the root
    window.location.replace('/');
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="flex h-full items-center justify-center bg-sea p-6">
        <div className="plate w-full max-w-md rounded-2xl border border-line bg-panel p-6 text-center shadow-2xl">
          <div className="text-[12.5px] font-semibold text-accent">Something went wrong</div>
          <h1
            className="mt-2 text-[24px] leading-tight text-ink"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
          >
            Sorry, that wasn't supposed to happen
          </h1>
          <p className="prose-body mt-2 text-[13.5px] text-ink-dim">
            Something unexpected stopped the app. It wasn't anything you did, and nothing is lost: every
            word of the history is still here. Reloading usually sorts it out.
          </p>

          <div className="mt-5 flex flex-col gap-2">
            <button
              onClick={() => window.location.reload()}
              className="h-11 rounded-lg border border-accent/50 bg-accent/12 text-[13px] font-medium text-accent transition-colors hover:border-accent/80"
            >
              Reload the page
            </button>
            <button
              onClick={this.startClean}
              className="h-11 rounded-lg border border-line text-[13px] text-ink-dim transition-colors hover:text-ink"
            >
              Start fresh, and forget where I was
            </button>
          </div>

          <details className="mt-5 text-left">
            <summary className="cursor-pointer text-[12px] font-medium text-ink-dim">
              Technical detail
            </summary>
            <pre className="scroll-slim mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded border border-line bg-panel-2 p-2 text-[11px] leading-relaxed text-ink-dim">
              {error.message}
            </pre>
          </details>
        </div>
      </div>
    );
  }
}
