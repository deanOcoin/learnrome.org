// open on the press that asks for a story. waiting for its drawings loses
// the user gesture in Safari. a link or a first visit stays quiet.
let context: AudioContext | null = null;
let muted = false;
const changes = new Set<() => void>();
const tell = () => changes.forEach((fn) => fn());

export function listen(): void {
  if (muted || typeof AudioContext === 'undefined') return;
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext({ sampleRate: 32000 });
      context.onstatechange = tell;
    }
    if (context.state !== 'running') void context.resume().catch(tell);
    tell();
  } catch {
    // the story can play without an audio device
  }
}

export const listening = () => (!muted && context?.state === 'running' ? context : null);

export function onListening(fn: () => void) {
  changes.add(fn);
  return () => { changes.delete(fn); };
}

export function toggleMusic() {
  muted = !!listening();
  if (!muted) listen();
  else tell();
}

export function releaseSound() {
  const old = context;
  if (!old) return;
  context = null;
  old.onstatechange = null;
  // let the last note finish its short fade before retiring the device
  window.setTimeout(() => void old.close().catch(() => {}), 80);
  tell();
}
