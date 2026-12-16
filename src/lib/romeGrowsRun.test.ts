import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { eventIndexById } from '../data/events';
import { GROWTH_REST } from './useRomeGrows';

// a window that hears events, a page in view, and something for a press to land on
class El {
  constructor(private readonly on: string) {}
  closest(sel: string) {
    return sel.split(',').some((s) => s.trim() === this.on) ? this : null;
  }
}
let win: EventTarget;
let now = 1000;
beforeEach(() => {
  vi.resetModules();
  now = 1000;
  win = Object.assign(new EventTarget(), { setTimeout, clearTimeout });
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }));
  vi.stubGlobal('Element', El);
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function send(type: string, o: { key?: string; on?: string } = {}) {
  const e = new Event(type, { cancelable: true });
  Object.defineProperty(e, 'target', { value: new El(o.on ?? '.top-bar') });
  if (o.key) Object.defineProperty(e, 'key', { value: o.key });
  win.dispatchEvent(e);
}

async function atRest() {
  const { runRomeGrows } = await import('./romeGrowsRun');
  const { restStop } = await import('./useRomeGrows');
  const shown: (number | null)[] = [];
  const done = vi.fn();
  runRomeGrows((i) => shown.push(i), done, true);
  return { shown, done, restStop };
}

it('a key that stops the rest leaves what it showed for the step it makes', async () => {
  const { shown, done, restStop } = await atRest();
  const rest = eventIndexById(GROWTH_REST);
  expect(shown).toEqual([rest]);
  now = 5000;
  send('keydown', { key: 'ArrowRight' });
  expect(shown.at(-1)).toBeNull();
  expect(done).toHaveBeenCalledOnce();
  expect(restStop).toEqual({ shown: rest, at: 5000 });
});

it('a choice on the card, the sheet or Escape does not stop it, and leaves nothing to step from', async () => {
  const { shown, done, restStop } = await atRest();
  send('keydown', { key: 'Escape' });
  send('pointerdown', { on: '.opening' });
  send('pointerdown', { on: '.sheet-head' });
  send('keydown', { key: 'Tab' });
  expect(shown.at(-1)).not.toBeNull();
  expect(done).not.toHaveBeenCalled();
  expect(restStop.at).toBe(-Infinity);
});
