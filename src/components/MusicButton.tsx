import { useSyncExternalStore } from 'react';
import { listening, onListening, toggleMusic } from '../lib/listening';

export function MusicButton({ isPaused }: { isPaused?: () => boolean }) {
  const on = !!useSyncExternalStore(onListening, listening, () => null);
  if (typeof AudioContext === 'undefined') return null;
  return (
    <button
      type="button"
      className="music-button"
      aria-label="Music"
      aria-pressed={on}
      title={on ? 'Mute music' : 'Play music'}
      onClick={() => toggleMusic(isPaused?.())}
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16.5 9.5 5 5m0-5-5 5" />}
      </svg>
    </button>
  );
}
