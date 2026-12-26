export type Music = 'ashes' | 'court' | 'hearth' | 'legions' | 'sea' | 'shadows' | 'siege' | 'temple' | 'throne' | 'triumph';
export type Accent = 'pluck' | 'answer' | 'toll' | 'bell' | 'drum' | 'crash' | 'rise' | 'hush';

export interface Passage {
  file: string;
  start: number;
  end: number;
  levels: [at: number, level: number][];
  offset: number;
  loop: boolean;
  closing: boolean;
}

export interface ScorePlan {
  length: number;
  passages: Passage[];
  accents: { name: Accent; at: number }[];
}

// the percussion and lyre share one recording. five seconds to a slot,
// including room for the bronze to ring out. the swell crests 1.5 s in.
export const strokes = {
  drum: [0, 2.2, 0.68],
  crash: [5, 3.3, 0.85],
  toll: [10, 4.95, 0.61],
  bell: [15, 3, 1.8],
  rise: [20, 4.5, 0.65],
  pluck: [25, 3.9, 0.7],
  answer: [30, 3, 0.66],
} as const;

const unit = (v: number) => Math.max(0, Math.min(1, v));

export function levelAt(part: Passage, t: number, length: number): number {
  let volume = part.levels[0][1];
  for (let i = 1; i < part.levels.length; i++) {
    const [at, next] = part.levels[i];
    if (at > t + 0.7) break;
    volume += (next - volume) * unit((t - at + 0.7) / 1.4);
  }
  const up = part.start === 0 ? unit(t / 0.12) : unit((t - part.start + 1.1) / 1.8);
  const down = part.end === length ? unit((length - t) / 1.5) : unit((part.end - t + 0.7) / 1.8);
  return volume * Math.sin(Math.min(up, down) * Math.PI / 2);
}

// the pause in the music belongs to the line even when reached by a seek
export function hushAt(at: number, t: number): number {
  const d = t - at;
  return d < 0 ? unit(-d / 0.22) : unit((d - 1.15) / 2.15);
}
