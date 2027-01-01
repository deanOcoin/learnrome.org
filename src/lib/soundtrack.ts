import { fetchBytes, retryIn } from '../globe/fetching';
import { listening } from './listening';
import { hushAt, levelAt, strokes, type Passage, type ScorePlan } from './scorePlan';

// vite puts the recordings beside the lazy chunks. only the current phrase
// and its immediate neighbors need to be in memory, even in a long chain.
const files = import.meta.glob<string>('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
const AHEAD = 6;

type Voice = { source: AudioBufferSourceNode; gain: GainNode };
type Entry = { buffer?: AudioBuffer; tries: number; retry?: number; request?: AbortController };
type Cue = ScorePlan['accents'][number];

function fade(voice: Voice) {
  const now = voice.gain.context.currentTime;
  voice.gain.gain.cancelScheduledValues(now);
  voice.gain.gain.setTargetAtTime(0, now, 0.008);
  voice.source.stop(now + 0.05);
}

export class Soundtrack {
  private buffers = new Map<string, Entry>();
  private voices = new Map<Passage | Cue, Voice>();
  private bus?: GainNode;
  private context?: AudioContext;
  private plan?: ScorePlan;
  private last = -1;
  private pending = 0;

  load(plan: ScorePlan, from = 0) {
    this.stop();
    this.plan = plan;
    const context = listening();
    if (context) this.prepare(context, from);
  }

  retime(plan: ScorePlan) {
    this.pause();
    this.plan = plan;
  }

  pause() {
    for (const voice of this.voices.values()) fade(voice);
    this.voices.clear();
    this.last = -1;
  }

  stop() {
    this.pause();
    for (const entry of this.buffers.values()) entry.request?.abort();
    this.buffers.clear();
    this.plan = undefined;
    this.bus = undefined;
    this.context = undefined;
  }

  private ask(context: AudioContext, file: string) {
    const previous = this.buffers.get(file);
    if (previous && (previous.retry == null || performance.now() < previous.retry)) return;
    if (this.pending >= 3) return;
    const url = files['../music/' + file + '.mp3'];
    if (!url) return;
    const request = new AbortController();
    const entry: Entry = { tries: (previous?.tries ?? 0) + 1, request };
    this.buffers.set(file, entry);
    this.pending++;
    // a missing track never holds a frame or replays a missed cue
    void fetchBytes(url, 10_000, 1_200_000, request)
      .then(async (bytes) => {
        if (this.buffers.get(file) !== entry) return;
        // a decoder interrupted by a phone call can recover on the next try
        entry.buffer = await context.decodeAudioData(bytes.slice().buffer);
      })
      .catch((err) => {
        const delay = retryIn(err, entry.tries);
        if (delay != null) entry.retry = performance.now() + delay;
      })
      .finally(() => {
        entry.request = undefined;
        this.pending--;
      });
  }

  private prepare(context: AudioContext, t: number) {
    const plan = this.plan!;
    for (const [file, entry] of this.buffers) {
      if (file === 'accents' || (!entry.buffer && !entry.request)) continue;
      if (!plan.passages.some((p) => p.file === file && p.start < t + AHEAD && p.end > t - 2)) {
        entry.request?.abort();
        this.buffers.delete(file);
      }
    }
    for (const p of plan.passages) {
      if (p.start < t + AHEAD && p.end > t - 1) this.ask(context, p.file);
    }
    if (plan.accents.length) this.ask(context, 'accents');
  }

  private start(context: AudioContext, key: Passage | Cue, buffer: AudioBuffer, delay: number, offset: number, duration?: number) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = 'loop' in key && key.loop;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(this.bus!);
    source.onended = () => {
      gain.disconnect();
      source.disconnect();
    };
    source.start(context.currentTime + delay, offset, duration);
    const voice = { source, gain };
    this.voices.set(key, voice);
    return voice;
  }

  // called by the same frame that puts the words on screen. keep the
  // instruments in tune at every pace, moving the cuts and hits instead.
  frame(t: number, rate = 1) {
    const plan = this.plan;
    if (!plan) return;
    const context = listening();
    if (!context || t >= plan.length || document.hidden) {
      if (this.voices.size) this.pause();
      return;
    }
    if (this.context !== context) {
      this.pause();
      this.context = context;
      this.bus = context.createGain();
      this.bus.gain.value = 0.69;
      this.bus.connect(context.destination);
    }
    if (t < this.last || t - this.last > 0.45) this.pause();
    if (t - this.last < 0.022) return;
    if (this.last < 0 || Math.floor(t * 3) !== Math.floor(this.last * 3)) this.prepare(context, t);
    this.last = t;

    const now = context.currentTime;
    const hits = this.buffers.get('accents')?.buffer;
    let dip = 1;
    for (const cue of plan.accents) {
      if (cue.name === 'hush') {
        dip = Math.min(dip, hushAt(cue.at, t));
        continue;
      }
      if (!hits) continue;
      const [slot, duration, gain] = strokes[cue.name];
      const elapsed = (t - cue.at) / rate + (cue.name === 'rise' ? 1.5 : 0);
      if (elapsed >= duration) {
        this.voices.delete(cue);
      } else if (elapsed >= -0.24 && !this.voices.has(cue)) {
        const skip = Math.max(0, elapsed);
        const delay = Math.max(0, -elapsed);
        const v = this.start(context, cue, hits, delay, slot + skip, duration - skip);
        v.gain.gain.setTargetAtTime(gain, now + delay, skip > 0.04 ? 0.01 : 0.001);
      }
    }
    for (const part of plan.passages) {
      let voice = this.voices.get(part);
      if (t < part.start - 1.1 || t >= part.end + 0.7) {
        if (voice) {
          fade(voice);
          this.voices.delete(part);
        }
        continue;
      }
      const buffer = this.buffers.get(part.file)?.buffer;
      if (!buffer) continue;
      if (!voice) {
        const position = part.closing
          ? buffer.duration - (plan.length - t) / rate
          : part.offset + (t - Math.max(0, part.start - 1.1)) / rate;
        voice = this.start(context, part, buffer, 0, Math.max(0, position) % buffer.duration);
      }
      voice.gain.gain.setTargetAtTime(levelAt(part, t, plan.length) * dip, now, 0.035);
    }
  }
}
