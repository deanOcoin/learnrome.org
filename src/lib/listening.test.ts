import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const session = { type: 'auto' };
let opened: string[];
let device: Device;

class Device {
  state = 'suspended';
  onstatechange: (() => void) | null = null;
  constructor(options?: AudioContextOptions) {
    if (options?.sampleRate) throw new Error('unsupported sample rate');
    opened.push(session.type);
    device = this;
  }
  resume = vi.fn(async () => {
    this.state = 'running';
    this.onstatechange?.();
  });
  close = vi.fn(async () => { this.state = 'closed'; });
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  opened = [];
  session.type = 'auto';
  vi.stubGlobal('navigator', { audioSession: session });
  vi.stubGlobal('window', { setTimeout });
  vi.stubGlobal('AudioContext', Device);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('waits for a tap and chooses media playback before opening the device', async () => {
  const sound = await import('./listening');
  sound.resumeSound();
  expect(opened).toEqual([]);
  sound.toggleMusic();
  expect(opened).toEqual(['playback']);
  expect(sound.listening()).toBe(device);
  sound.releaseSound();
  expect(session.type).toBe('auto');
  expect(sound.listening()).toBeNull();
  vi.advanceTimersByTime(80);
  expect(device.close).toHaveBeenCalledOnce();
});

it('wakes an interrupted story on the same device and respects mute', async () => {
  const sound = await import('./listening');
  session.type = 'ambient';
  sound.listen();
  sound.yieldPlayback();
  expect(session.type).toBe('ambient');
  device.state = 'interrupted';
  expect(sound.listening()).toBeNull();
  sound.resumeSound();
  expect(session.type).toBe('playback');
  expect(device.resume).toHaveBeenCalledTimes(2);
  expect(opened).toHaveLength(1);
  sound.toggleMusic();
  expect(session.type).toBe('ambient');
  device.state = 'suspended';
  sound.resumeSound();
  expect(device.resume).toHaveBeenCalledTimes(2);
  expect(sound.listening()).toBeNull();
  sound.toggleMusic();
  expect(sound.listening()).toBe(device);
  expect(session.type).toBe('playback');
});

it('leaves another player’s choice alone', async () => {
  const sound = await import('./listening');
  sound.listen();
  session.type = 'play-and-record';
  sound.releaseSound();
  expect(session.type).toBe('play-and-record');
});

it.each([undefined, Object.freeze({ type: 'auto' })])('still plays without a writable audio session (%o)', async audioSession => {
  const sound = await import('./listening');
  vi.stubGlobal('navigator', { audioSession });
  sound.listen();
  expect(sound.listening()).toBe(device);
  sound.releaseSound();
});

it('leaves the speaker off and the route free when opening fails, then lets a tap retry', async () => {
  const sound = await import('./listening');
  vi.stubGlobal('AudioContext', class { constructor() { throw new Error('unavailable'); } });
  sound.listen();
  expect(sound.listening()).toBeNull();
  expect(session.type).toBe('auto');
  vi.stubGlobal('AudioContext', Device);
  sound.toggleMusic();
  expect(sound.listening()).toBe(device);
});

it('returns the session if a resume is refused and retries on the next tap', async () => {
  const sound = await import('./listening');
  sound.listen();
  device.state = 'interrupted';
  device.resume.mockRejectedValueOnce(new Error('busy'));
  sound.resumeSound();
  await Promise.resolve();
  expect(sound.listening()).toBeNull();
  expect(session.type).toBe('auto');
  sound.toggleMusic();
  expect(sound.listening()).toBe(device);
  expect(session.type).toBe('playback');
});

it('can turn music on while paused without taking the route until play', async () => {
  const sound = await import('./listening');
  sound.toggleMusic(true);
  expect(sound.listening()).toBe(device);
  expect(session.type).toBe('auto');
  sound.resumeSound();
  expect(session.type).toBe('playback');
});
