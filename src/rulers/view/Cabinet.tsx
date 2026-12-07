import { useState, type KeyboardEvent } from 'react';
import { groups } from '../order';
import type { Ruler } from '../types';
import Coin from './Coin';
import { numberWords } from './model';

/** the coin next along from `at` by the arrow pressed: along the row, or the nearest above or below */
function along(coins: HTMLElement[], at: HTMLElement, key: string): HTMLElement | undefined {
  const i = coins.indexOf(at);
  if (key === 'ArrowRight') return coins[i + 1];
  if (key === 'ArrowLeft') return coins[i - 1];
  if (key === 'Home') return coins[0];
  if (key === 'End') return coins[coins.length - 1];
  const a = at.getBoundingClientRect();
  const down = key === 'ArrowDown';
  let best: HTMLElement | undefined;
  let score = Infinity;
  for (const c of coins) {
    const b = c.getBoundingClientRect();
    const dy = down ? b.top - a.top : a.top - b.top;
    if (dy < 8) continue;
    const s = dy * 4 + Math.abs(b.left - a.left);
    if (s < score) {
      score = s;
      best = c;
    }
  }
  return best;
}

/**
 * what a wide sheet shows beside the list before a ruler is chosen: every ruler with a story, as
 * coins laid out by era in a tray. each one opens that ruler's page
 */
export default function Cabinet({ roster, onOpen, onWarm }: { roster: readonly Ruler[]; onOpen: (id: string) => void; onWarm: (id: string) => void }) {
  const stories = roster.filter((r) => r.tier === 'featured');
  const eras = groups(stories);
  // one stop for Tab, the arrows to move about the tray: thirty-four stops in a row was a long way
  // to the next control
  const [at, setAt] = useState(stories[0]?.id ?? '');
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    const coins = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-coin]')];
    const from = document.activeElement as HTMLElement | null;
    if (!from || !coins.includes(from)) return;
    e.preventDefault();
    e.stopPropagation();
    const to = along(coins, from, e.key);
    if (!to) return;
    to.focus();
    to.scrollIntoView({ block: 'nearest' });
  };
  return (
    <div className="rl-cabinet" onKeyDown={onKeyDown}>
      <p className="rl-cabinet-lead prose-body">
        {numberWords(stories.length, true)} rulers have a story of their own, a few minutes long, each drawn in a look of its own age. Choose a coin to
        open a ruler&rsquo;s page.
      </p>
      {eras.map((g) => (
        <section key={g.era} className="rl-tray" aria-label={g.title}>
          <h3 className="eyebrow rl-tray-title">{g.title}</h3>
          <ul className="rl-tray-coins">
            {g.rulers.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  data-coin={r.id}
                  tabIndex={r.id === at ? 0 : -1}
                  onClick={() => onOpen(r.id)}
                  onPointerDown={() => onWarm(r.id)}
                  onFocus={() => {
                    setAt(r.id);
                    onWarm(r.id);
                  }}
                  className="rl-tray-coin group"
                  aria-label={`${r.name}${r.story ? `, a story of ${r.story.minutes} minutes` : ''}`}
                >
                  <span className="rl-tray-face">
                    <Coin coin={r.coin} px={64} />
                  </span>
                  <span className="rl-tray-name">{r.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
