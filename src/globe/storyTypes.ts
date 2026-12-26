/**
 * how a ruler's story drives the app's own globe: types only, no three.js, so the story player
 * and the shell can import them without pulling the globe in (invariant 11).
 *
 * the player owns the clock. while a story beat is on the globe, the globe's own loop asks the
 * story for a frame (`drive`) every time it draws, and draws exactly that: the same time always
 * gives the same picture, so pausing, seeking and screenshots work. when the story ends the
 * globe is handed back as the app had it.
 */

/** degrees: [lon, lat] */
export type LonLat = readonly [number, number];

/**
 * a view: degrees, and distance in earth radii (0.035 close, 0.22 a region, 2.6 the planet), for
 * a 16:9 frame; a narrower screen stands back so the middle of the shot still fits
 */
export interface StoryView {
  readonly at: LonLat;
  readonly d: number;
  /** degrees, the bearing of screen-up; 0 north */
  readonly heading?: number;
  /** degrees from straight down; only possible close in */
  readonly tilt?: number;
}

export interface StoryRoute {
  readonly id: string;
  /** waypoints, drawn along great circles */
  readonly path: readonly LonLat[];
  /**
   * a CSS custom property holding the colour, as the globe takes all its colours ('--color-accent'),
   * or a story ink: accent, rome, rival, ink, sea
   */
  readonly ink: string;
  readonly dashed?: boolean;
  /** css pixels */
  readonly width?: number;
}

export interface StoryMark {
  readonly id: string;
  readonly at: LonLat;
  readonly text?: string;
  /** a glyph from the globe's label glyphs; 'land' for a name with no mark, set as the globe sets a power's own */
  readonly glyph?: string;
  /** a CSS custom property for the name's colour, where it is not the names' own (Rome's gold) */
  readonly ink?: string;
}

export interface StoryLit {
  readonly id: string;
  /**
   * a power of the world layer, a region of Rome's map, or a land the story draws itself where the
   * app has neither in that shape (the Morea in 1449): a ring drawn loosely round it, of which the
   * globe lights only the land (a ring may run out to sea), and the stretches of its edge worth a
   * line (a land border; a coast needs none). an area's id names one shape for the whole story
   */
  readonly target:
    | { readonly kind: 'polity' | 'region'; readonly id: string }
    | { readonly kind: 'area'; readonly id: string; readonly ring: readonly LonLat[]; readonly border?: readonly (readonly LonLat[])[] };
  readonly ink: string;
}

/** the whole picture on the globe at one moment of a story */
export interface GlobeFrame {
  /**
   * a still view, or a point along the flight between two views. u runs 0 to 1 and is already
   * eased by the story; the globe follows its flight path at u and adds no easing of its own
   */
  readonly view: StoryView | { readonly from: StoryView; readonly to: StoryView; readonly u: number };
  /** the world layer's year; never 0 */
  readonly year: number;
  /** Rome's lands as they stand after this corpus event; null leaves Rome's layer as it is */
  readonly roman: string | null;
  /** the opening runs through centuries in seconds. let adjacent changes overlap */
  readonly flowing?: boolean;
  /** route id to how much of it is drawn, 0 to 1; a route left out is hidden */
  readonly routes: Readonly<Record<string, number>>;
  /** how strongly the routes show, 0 to 1 (left out: fully): a beat that is leaving fades its lines with its marks */
  readonly routesO?: number;
  /** mark id to opacity */
  readonly marks: Readonly<Record<string, number>>;
  /** highlight id to opacity and a 0 to 1 pulse */
  readonly lit: Readonly<Record<string, { readonly o: number; readonly pulse: number }>>;
  /** which names show: all of the app's, only the story's marks, none */
  readonly names: 'all' | 'story' | 'none';
}

export interface GlobeStoryPort {
  /** false until the globe has drawn its first frame */
  readonly ready: boolean;
  /** what the story will show on the globe; replaces anything from before */
  begin(cast: {
    readonly routes: readonly StoryRoute[];
    readonly marks: readonly StoryMark[];
    readonly lit: readonly StoryLit[];
    /** keep the app's roads, walls and rivers on the globe under the story (the opening's film); a ruler's story has the land to itself */
    readonly works?: boolean;
  }): void;
  /** the story's frame, asked for by the globe's loop each time it draws; null stops driving */
  drive(frame: (() => GlobeFrame | null) | null): void;
  /** ask for a view's imagery ahead of time, without moving */
  prefetch(view: StoryView): void;
  /** build these years' world shapes ahead of time, a little each frame */
  prewarm(years: readonly number[]): void;
  /** where the camera is now, as a view a story could ask for on this screen: a film that begins from wherever the app left the globe */
  view(): StoryView;
  /** the opening's last shot fits the same ground as the card that follows it */
  empire(insets: { top: number; right: number; bottom: number; left: number }): StoryView;
  /** where a place is on the screen (css pixels in the globe's box), and whether it faces us */
  project(at: LonLat): { readonly x: number; readonly y: number; readonly front: boolean };
  /** called after each frame the globe draws; returns the way to stop */
  onFrame(cb: () => void): () => void;
  /**
   * the room the player's own chrome takes (css pixels from each edge: the captions' band, the
   * controls), so the planet centres in what is left, and the rectangles names keep clear of
   */
  chrome(
    insets: { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number },
    avoid: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[],
  ): void;
  /** stop drawing (the stage covers the globe); its canvas keeps its last frame */
  suspend(): void;
  resume(): void;
  /** drop everything the story added and give the globe back to the app */
  end(): void;
}
