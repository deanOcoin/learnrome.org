import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EVENTS } from '../data/events';
import { PRELUDE_S } from './preludeScript';
import type { GlobeStoryPort } from '../globe/storyTypes';

// a window that hears events and keeps time, a page in view, and something for a press to land on
class El {
  constructor(private readonly on: string) {}
  closest(sel: string) {
    return sel === this.on ? this : null;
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

/** an event as the page would hear it; says whether the film kept it from going on, or stopped its own doing */
function send(type: string, o: { key?: string; on?: string; finger?: number; mouse?: boolean } = {}) {
  const e = new Event(type, { cancelable: true });
  Object.defineProperty(e, 'target', { value: new El(o.on ?? '.top-bar') });
  if (o.key) Object.defineProperty(e, 'key', { value: o.key });
  if (type.startsWith('pointer')) {
    Object.defineProperty(e, 'pointerId', { value: o.finger ?? 1 });
    Object.defineProperty(e, 'pointerType', { value: o.mouse ? 'mouse' : 'touch' });
  }
  const kept = vi.spyOn(e, 'stopPropagation');
  win.dispatchEvent(e);
  return { kept: kept.mock.calls.length > 0, undone: e.defaultPrevented };
}

async function begin(card = { top: 0, left: 0, right: 0, bottom: 180 }) {
  const port = {
    begin: vi.fn(), drive: vi.fn(), prefetch: vi.fn(), prewarm: vi.fn(), chrome: vi.fn(), end: vi.fn(),
    empire: () => ({ at: [17, 40.5] as const, d: 1.62 }),
    view: () => ({ at: [22, 30] as const, d: 3.2 }),
  };
  // the wait behind the card listens from the moment it loads, as it does in the page
  const grows = await import('./useRomeGrows');
  const film = await import('./prelude');
  const { runPrelude } = await import('./preludeRun');
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  runPrelude({
    port: port as unknown as GlobeStoryPort,
    events: EVENTS,
    room: () => ({
      insets, card, compact: false,
      cardAvoid: [{ x: 0, y: 440, w: 360, h: 180 }], avoid: [],
    }),
  });
  return { port, grows, film, frame: port.drive.mock.calls[0][0] as () => unknown };
}

it('tracks a finger on Music without revealing Skip before the click', async () => {
  const { film } = await begin();
  send('pointerdown', { on: '.music-button' });
  send('touchstart', { on: '.music-button' });
  expect(film.preludePressed()).toBe(true);
  expect(film.preludeSkipOffered()).toBe(false);
  send('pointerup');
  expect(film.preludePressed()).toBe(false);
  expect(film.preludeSkipOffered()).toBe(false);
  film.offerPreludeSkip();
  expect(film.preludeSkipOffered()).toBe(true);
  film.skipPrelude();
});

it('holds the page while it plays: a press, a key or the wheel changes nothing and brings up Skip', async () => {
  const { port, grows, film } = await begin();
  expect(film.preludePhase()).toBe('playing');
  expect(film.preludeSkipOffered()).toBe(false);

  // the globe never hears the press, and the finger is known to be down until it lifts
  expect(send('pointerdown', { on: '.globe-host' }).kept).toBe(true);
  expect(film.preludeSkipOffered()).toBe(true);
  expect(film.preludePressed()).toBe(true);
  // a second finger: down until the last of them lifts, and only then is the lift told
  const lifted = vi.fn();
  film.onPreludeLift(lifted);
  send('pointerdown', { finger: 2 });
  send('pointercancel', { finger: 2 });
  // a finger that was never heard coming down is not one of them
  send('pointerup', { finger: 7 });
  expect(film.preludePressed()).toBe(true);
  expect(lifted).not.toHaveBeenCalled();
  send('pointerup');
  expect(film.preludePressed()).toBe(false);
  expect(lifted).toHaveBeenCalledTimes(1);
  // and again, from nothing down: a press called off (an iPhone's long press) is a lift too
  send('pointerdown');
  expect(film.preludePressed()).toBe(true);
  send('pointercancel');
  expect(film.preludePressed()).toBe(false);
  expect(lifted).toHaveBeenCalledTimes(2);
  // a mouse held down is not waited for: its click goes to where its press began
  expect(send('pointerdown', { on: '.globe-host', mouse: true }).kept).toBe(true);
  expect(film.preludePressed()).toBe(false);
  // a touch with no pointer behind it (a screen reader's) is not a finger left down
  send('touchstart');
  expect(film.preludePressed()).toBe(false);
  // no key reaches the app's shortcuts, Tab and Enter included: what they do to the focus and to Skip is the browser's
  for (const key of ['ArrowRight', ' ', '/', 'r', 'Tab', 'Enter']) expect(send('keydown', { key }).kept, key).toBe(true);
  // a pinch on a trackpad must not zoom the page
  expect(send('wheel').undone).toBe(true);

  expect(film.preludePhase()).toBe('playing');
  expect(port.end).not.toHaveBeenCalled();
  // and the rest on Rome's widest map still follows a film played through all of that
  expect(grows.romeGrowsWaiting()).toBe(true);

  // Escape is the keyboard's way out, as Skip is the pointer's: the globe is handed back, and nothing grows behind the card
  send('keydown', { key: 'Escape' });
  expect(film.preludePhase()).toBe('over');
  expect(port.end).toHaveBeenCalledTimes(1);
  expect(grows.romeGrowsWaiting()).toBe(false);
});

it('takes the count and the room for the card from the frame, and clears both on Skip', async () => {
  const { port, film, frame } = await begin();
  expect(film.preludeLine().seconds).toBe(25);
  now += 9000;
  frame();
  expect(film.preludeLine().seconds).toBe(16);
  expect(port.chrome.mock.lastCall?.[0].bottom).toBe(0);
  now += 14800;
  frame();
  expect(film.preludeLine().seconds).toBe(1);
  const bottom = port.chrome.mock.lastCall?.[0].bottom;
  expect(bottom).toBeGreaterThan(0);
  expect(bottom).toBeLessThan(180);
  film.skipPrelude();
  expect(film.preludeLine()).toMatchObject({ line: '', seconds: 0 });
  expect(port.end).toHaveBeenCalledOnce();
});

it('flies clear of the title on the left as well as the card below, right up to handback', async () => {
  const card = { left: 628, top: 60, bottom: 160, right: 48 };
  const { port, film, frame } = await begin(card);
  expect(port.chrome.mock.lastCall?.[0]).toEqual(card);
  const start = now;
  let left = 0;
  for (let i = 0; i <= 120; i++) {
    now = start + 22600 + i * 1000 / 60;
    frame();
    const room = port.chrome.mock.lastCall![0];
    expect(room.left - left).toBeGreaterThanOrEqual(0);
    expect(room.left - left).toBeLessThan(8);
    for (const side of ['top', 'right', 'bottom'] as const) expect(room[side] / card[side]).toBeCloseTo(room.left / card.left, 6);
    left = room.left;
  }
  expect(port.chrome.mock.lastCall?.[0]).toEqual(card);
  expect(frame()).toMatchObject({ names: 'story' });
  film.endPrelude();
});

it('gives a new caption the year the film is holding when a phone turns', async () => {
  const { film, frame } = await begin();
  now += 21000;
  frame();
  const caption = vi.fn();
  const off = film.onFilmYear(caption);
  expect(caption).toHaveBeenCalledWith(114);
  now += 800;
  frame();
  expect(caption).toHaveBeenCalledOnce();
  film.skipPrelude();
  expect(caption).toHaveBeenLastCalledWith(null);
  off();
});

it('is left by Skip, for good', async () => {
  const { port, grows, film } = await begin();
  film.skipPrelude();
  expect(film.preludePhase()).toBe('over');
  expect(port.end).toHaveBeenCalledTimes(1);
  expect(grows.romeGrowsWaiting()).toBe(false);
  // nothing of it listens any more: a key is the page's again
  expect(send('keydown', { key: 'ArrowRight' }).kept).toBe(false);
});

it('ended by the shell (a globe that is gone), leaves what grows behind the card to come', async () => {
  const { port, grows, film } = await begin();
  film.endPrelude();
  expect(film.preludePhase()).toBe('over');
  expect(port.end).toHaveBeenCalledTimes(1);
  expect(grows.romeGrowsWaiting()).toBe(true);
});

it('played out, holds its last frame until the map that follows is up', async () => {
  const { port, grows, film, frame } = await begin();
  now += (PRELUDE_S + 0.1) * 1000;
  frame();
  expect(film.preludePhase()).toBe('landing');
  expect(film.preludeLine().seconds).toBe(0);
  expect(port.chrome.mock.lastCall?.[0].bottom).toBe(180);
  expect(port.chrome.mock.lastCall?.[1]).toEqual([{ x: 0, y: 440, w: 360, h: 180 }]);
  expect(port.end).not.toHaveBeenCalled();
  film.endPrelude();
  expect(film.preludePhase()).toBe('over');
  expect(port.end).toHaveBeenCalledTimes(1);
  // nothing was pressed: what grows behind the card (its rest, after a film) is still to come
  expect(grows.romeGrowsWaiting()).toBe(true);
});

it('played out, a hand lets its last frame go at once', async () => {
  const { port, grows, film, frame } = await begin();
  now += (PRELUDE_S + 0.1) * 1000;
  frame();
  expect(film.preludePhase()).toBe('landing');
  // Tab is not a hand on the globe. a press is: it lets the last frame go, and the wait behind the card hears it too and ends
  send('keydown', { key: 'Tab' });
  expect(film.preludePhase()).toBe('landing');
  send('pointerdown', { on: '.globe-host' });
  expect(film.preludePhase()).toBe('over');
  expect(port.end).toHaveBeenCalledTimes(1);
  expect(film.preludePressed()).toBe(true);
  expect(grows.romeGrowsWaiting()).toBe(false);
});
