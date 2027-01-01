// open on the press that asks for a story. waiting for its drawings loses
// the user gesture in Safari. a link or a first visit stays quiet.
let context: AudioContext | null = null;
let muted = false;
const changes = new Set<() => void>();
const tell = () => changes.forEach((fn) => fn());

type Session = { type: string };
let route: { session: Session; previous: string } | undefined;

// on iPhone the default web audio route can follow the ringer switch.
// ask for media playback before opening the device, while the tap is live.
function playback() {
  if (route) return;
  try {
    const session = (navigator as Navigator & { audioSession?: Session }).audioSession;
    if (!session || session.type === 'playback') return;
    const previous = session.type;
    session.type = 'playback';
    route = { session, previous };
  } catch {
    // a browser can expose the setting but refuse to change it
  }
}

export function yieldPlayback() {
  if (!route) return;
  const { session, previous } = route;
  route = undefined;
  try {
    if (session.type === 'playback') session.type = previous;
  } catch {
    // the device may already be gone
  }
}

export function listen(paused = false): void {
  if (muted || typeof AudioContext === 'undefined') return;
  if (!paused) playback();
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext();
      context.onstatechange = tell;
    }
    const current = context;
    if (current.state !== 'running') {
      void current.resume().catch(() => {
        if (context === current && current.state !== 'running') yieldPlayback();
        tell();
      });
    }
    tell();
  } catch {
    yieldPlayback();
  }
}

// returning from another app can leave Safari's context interrupted.
// only a reader who already asked for sound has a device to wake.
export function resumeSound() {
  if (context) listen();
}

export const listening = () => (!muted && context?.state === 'running' ? context : null);

export function onListening(fn: () => void) {
  changes.add(fn);
  return () => { changes.delete(fn); };
}

export function toggleMusic(paused = false) {
  muted = !!listening();
  if (!muted) listen(paused);
  else {
    yieldPlayback();
    tell();
  }
}

export function releaseSound() {
  yieldPlayback();
  const old = context;
  if (!old) return;
  context = null;
  old.onstatechange = null;
  // let the last note finish its short fade before retiring the device
  window.setTimeout(() => void old.close().catch(() => {}), 80);
  tell();
}
