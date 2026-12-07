/**
 * a ruler's story as data: what the stage and the globe show at every moment.
 *
 * types only, no three.js, so the player, the tests and the static pages can read a story
 * without the engine. times inside a scene are seconds from that scene's start; the story's
 * clock is the sum of the scenes before. space is metres: y up, the default camera looks
 * down -z, the ground is y = 0.
 *
 * a story is evaluated, never fired: the same time always gives the same picture, so pause,
 * seeking, chapters, reduced motion and screenshots all work the same way.
 */

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

/** how a value travels into a key from the key before it */
export type Ease = 'linear' | 'in' | 'out' | 'inOut' | 'hold' | 'outBack' | 'inBack' | 'spring';

/** at scene time t the value is v */
export interface Key<T> {
  readonly t: number;
  readonly v: T;
  readonly ease?: Ease;
}

/** fixed for the whole scene, or keyed over it (keys in time order) */
export type Track<T> = T | readonly Key<T>[];

/** a named colour from the pigments table (src/stage/paint/pigments.ts), never a hex value */
export type Pigment = string;

/** a drawing from the kit, by id, in a pose, with the kit's own options */
export interface ArtRef {
  readonly kit: string;
  readonly pose?: string;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
  /** varies faces, cloth and stance between copies of the same art */
  readonly seed?: number;
}

/** the looks a story can take; each is a paint for the drawers and a finishing pass */
export type StyleId =
  | 'cinema' // painted dusk silhouettes, film grain, the default
  | 'vase-black' // black-figure pottery: black figures, incised lines, terracotta ground
  | 'vase-red' // red-figure pottery: terracotta figures on black glaze
  | 'relief' // carved marble, lit from one side (Trajan's column)
  | 'mosaic' // floor mosaic in stone tesserae (the Alexander mosaic)
  | 'gold-mosaic' // glass and gold tesserae of a church vault (Ravenna, Constantinople)
  | 'fresco' // Pompeian wall painting on plaster
  | 'coin' // struck metal, embossed, in a round field
  | 'papyrus' // ink and wash on papyrus
  | 'ink' // pen and ink on parchment, hatched
  | 'theatre' // a lit stage: footlights, painted flats, a proscenium
  | 'shadow' // shadow puppets behind a backlit screen
  | 'blueprint' // an architect's drawing (Hadrian)
  | 'stone' // letters and pictures cut in stone, an inscription
  | 'woodcut'; // a late-antique manuscript or woodcut look, for the end of things

/* ------------------------------------------------------------------ the scenes */

export interface Caption {
  readonly at: number;
  readonly dur: number;
  /** plain text; *emphasis* for Latin and titles, as everywhere in the app. no markup */
  readonly text: string;
  /**
   * say: the narration (default). quote: words someone said or wrote (who says who and where).
   * title: a place or a date set over the picture. aside: a short note on the evidence
   */
  readonly kind?: 'say' | 'quote' | 'title' | 'aside';
  /** for a quote: the speaker, and where it is told ("Suetonius, Augustus 99") */
  readonly who?: string;
}

export type TransitionKind = 'cut' | 'dip' | 'fade' | 'wipe' | 'iris' | 'ink' | 'flash' | 'turn';

export interface Transition {
  readonly kind: TransitionKind;
  /** seconds; the transition ends where the scene starts its own time */
  readonly dur?: number;
  readonly colour?: Pigment;
}

interface SceneBase {
  /** unique within the story, kebab-case */
  readonly id: string;
  /** seconds, more than zero */
  readonly dur: number;
  /** a new chapter starts here, with this title (sentence case, a few words) */
  readonly chapter?: string;
  readonly captions: readonly Caption[];
  /** how this scene arrives; the style's own transition when left out */
  readonly into?: Transition;
  /** this scene's look when it is not the story's */
  readonly style?: StyleId;
  /** what the scene rests on, for reviewers and "about this story": "Arrian 3.13-15" */
  readonly sources: readonly string[];
  /** the scene time shown as a still under reduced motion; the middle when left out */
  readonly still?: number;
}

/* ----- stage: a diorama of drawn cut-outs in real 3D */

export interface StageScene extends SceneBase {
  readonly kind: 'stage';
  readonly set: SetSpec;
  readonly camera: CameraSpec;
  readonly cast: readonly CastSpec[];
  readonly fx?: readonly FxSpec[];
}

export type SkyPreset =
  | 'dawn'
  | 'morning'
  | 'noon'
  | 'afternoon'
  | 'dusk'
  | 'night'
  | 'moonlit'
  | 'storm'
  | 'overcast'
  | 'fire'
  | 'eclipse'
  | 'gold'
  | 'interior';

export interface SkySpec {
  readonly preset: SkyPreset;
  /** degrees: azimuth 0 ahead (-z), 90 right; elevation above the horizon */
  readonly sun?: { readonly az: number; readonly el: number; readonly size?: number };
  readonly moon?: { readonly az: number; readonly el: number; readonly phase?: number };
  /** 0 to 1 */
  readonly stars?: number;
  /** 0 to 1 */
  readonly clouds?: number;
  readonly tint?: Pigment;
}

export interface GroundSpec {
  readonly kind: 'grass' | 'dry' | 'sand' | 'snow' | 'mud' | 'stone' | 'marble' | 'floor' | 'water' | 'none';
  readonly tint?: Pigment;
  /**
   * a river or channel: by default it runs away from the camera, front to back, centred on x = at;
   * with along 'z' it crosses the view from side to side at z = at. width in metres. wobble: how
   * far its banks wander, a share of its width (0.35 when left out; 0 a straight shore)
   */
  readonly river?: { readonly at: number; readonly width: number; readonly along?: 'x' | 'z'; readonly wobble?: number };
}

/** a wide far layer drawn by the kit (art id 'far-' + kind), placed at depth z (negative) */
export interface FarSpec {
  readonly kind: 'hills' | 'mountains' | 'alps' | 'dunes' | 'sea' | 'forest' | 'city' | 'walls' | 'camp';
  readonly z: number;
  /** metres; the kit's own height when left out */
  readonly h?: number;
  readonly seed?: number;
  readonly v?: Readonly<Record<string, string | number | boolean>>;
}

export interface WeatherSpec {
  readonly kind: 'rain' | 'snow' | 'dust' | 'embers' | 'ash' | 'petals' | 'leaves' | 'sparks' | 'mist';
  /** 0 to 1 */
  readonly amount: Track<number>;
}

export interface SetSpec {
  readonly sky: SkySpec;
  readonly ground?: GroundSpec;
  readonly far?: readonly FarSpec[];
  /** 0 none to 1 thick; the colour follows the sky unless given */
  readonly fog?: { readonly density: number; readonly colour?: Pigment };
  readonly weather?: WeatherSpec;
  /** where the light comes from, for the drawers' lit edges */
  readonly light?: { readonly from: 'left' | 'right'; readonly strength?: number };
}

export interface CameraKey {
  readonly pos: Vec3;
  readonly look: Vec3;
  /** vertical field of view in degrees at 16:9; 40 when left out */
  readonly fov?: number;
  /** degrees */
  readonly roll?: number;
}

export interface CameraSpec {
  /** at least one; between keys the camera eases along */
  readonly keys: readonly Key<CameraKey>[];
  /**
   * first person: a rig that moves the view as a walker, a rider or a boat would, and what the
   * viewer holds or rides (drawn fixed to the view: a horse's head and mane, hands on a sword)
   */
  readonly rig?: {
    readonly kind: 'stand' | 'walk' | 'run' | 'ride' | 'gallop' | 'boat' | 'kneel';
    readonly amount?: number;
    readonly hold?: readonly ArtRef[];
  };
  /** 0 to 1 */
  readonly shake?: Track<number>;
  /**
   * the width and height (metres, at the look point) that must show on any screen. on a
   * narrow phone the view widens to keep it; the sky and the ground fill the rest
   */
  readonly keep?: Vec2;
}

export interface MotionSpec {
  readonly kind:
    | 'bob'
    | 'march'
    | 'walk'
    | 'run'
    | 'gallop'
    | 'sway'
    | 'float'
    | 'flicker'
    | 'tremble'
    | 'spin'
    | 'fall'
    | 'cheer'
    | 'row';
  /** cycles a second, or metres a second for the moving ones */
  readonly speed?: number;
  readonly amount?: number;
  /** for the moving ones: the direction of travel */
  readonly dir?: Vec3;
}

export interface CrowdSpec {
  readonly n: number;
  readonly shape?: 'block' | 'line' | 'wedge' | 'arc' | 'scatter' | 'column';
  readonly rows?: number;
  /** metres between copies, across and deep */
  readonly gap?: Vec2;
  /** 0 to 1: how far each copy strays from its place */
  readonly jitter?: number;
  /** copies cycle through these instead of the cast's own art */
  readonly variants?: readonly ArtRef[];
  readonly seed?: number;
}

export interface CastSpec {
  readonly id?: string;
  readonly art: ArtRef;
  /** where the art's anchor stands (its feet), metres */
  readonly at: Track<Vec3>;
  /** height in metres; the kit's natural height when left out */
  readonly h?: number;
  /** 1 faces right (the default), -1 faces left */
  readonly face?: 1 | -1;
  /** opacity, 0 to 1 */
  readonly show?: Track<number>;
  /** roll in degrees: a toppling statue, a tipping boat */
  readonly turn?: Track<number>;
  /** a multiplier on the size */
  readonly grow?: Track<number>;
  /** the art's pose, switched at keys */
  readonly pose?: Track<string>;
  readonly motion?: MotionSpec;
  readonly crowd?: CrowdSpec;
  /** 'camera': fixed to the view, for first person (x right, y up, z ahead negative) */
  readonly on?: 'world' | 'camera';
  /** scene seconds it exists between; the whole scene when left out */
  readonly from?: number;
  readonly to?: number;
  /** true: a flat card facing +z (a relief, a banner); otherwise it turns about y to face the camera */
  readonly flat?: boolean;
}

/** an effect from the engine's fx registry (fire, smoke, arrows, a sign in the sky...) */
export interface FxSpec {
  readonly kind: string;
  readonly at?: Track<Vec3>;
  readonly from?: number;
  readonly to?: number;
  readonly p?: Readonly<Record<string, number | string | boolean | readonly number[]>>;
}

/* ----- globe: a beat on the app's own globe */

/** a view of the globe: lon and lat in degrees; d in earth radii (0.035 close, 0.22 a region, 2.6 the planet) */
export interface Shot {
  readonly at: Vec2;
  readonly d: number;
  /** degrees, the bearing of screen-up; 0 north */
  readonly heading?: number;
  /** degrees from straight down; only possible close in */
  readonly tilt?: number;
}

export type GlobeInk = 'accent' | 'rome' | 'rival' | 'ink' | 'sea';

export interface RouteSpec {
  readonly id: string;
  /** lon, lat waypoints; drawn along great circles */
  readonly path: readonly Vec2[];
  /** scene seconds over which the line grows from the first waypoint to the last */
  readonly from: number;
  readonly to: number;
  readonly ink?: GlobeInk;
  readonly dashed?: boolean;
}

export interface MarkSpec {
  readonly id: string;
  readonly at: Vec2;
  readonly text?: string;
  readonly glyph?: 'dot' | 'battle' | 'siege' | 'founding' | 'death' | 'crown' | 'ship' | 'city';
  readonly from: number;
  readonly to?: number;
}

/**
 * a land the story draws itself, where the app has no region or power of that shape (the Morea in
 * 1449): a ring of lon, lat drawn loosely round it (the globe lights only the land inside, so it may
 * run out to sea) and the stretches of its edge worth a line (a land border; a coast needs none).
 * its id names one shape for the whole story
 */
export interface LitArea {
  readonly id: string;
  readonly ring: readonly Vec2[];
  readonly border?: readonly (readonly Vec2[])[];
}

export interface LitSpec {
  readonly target: { readonly polity: string } | { readonly region: string } | { readonly area: LitArea };
  readonly from: number;
  readonly to?: number;
  readonly ink?: GlobeInk;
  readonly pulse?: boolean;
}

export interface GlobeScene extends SceneBase {
  readonly kind: 'globe';
  /** the world layer's year; never 0 (there is no year 0); keys hold until the next */
  readonly year: Track<number>;
  /** Rome's lands as they stand after this corpus event; keys hold */
  readonly roman?: Track<string>;
  /** the camera; between keys a flight is evaluated at story time */
  readonly shots: readonly Key<Shot>[];
  readonly routes?: readonly RouteSpec[];
  readonly marks?: readonly MarkSpec[];
  readonly lit?: readonly LitSpec[];
  /** which names the globe shows during the beat: all, only the story's, none */
  readonly names?: 'all' | 'story' | 'none';
  /**
   * cut-outs drawn by the stage over the globe (an army's silhouette crossing the map), seen by a
   * fixed camera at (0, 1.7, 12) looking at (0, 1.7, 0) with a 40 degree field of view
   */
  readonly over?: readonly CastSpec[];
}

/* ----- card: words over a drawn backdrop */

export interface CardScene extends SceneBase {
  readonly kind: 'card';
  /** the backdrop, drawn by the stage in the scene's style; the style's plain ground when left out */
  readonly set?: SetSpec;
  readonly card: {
    readonly title?: string;
    readonly lines?: readonly string[];
    /** a number that matters, with what it counts and how far to trust it */
    readonly figure?: { readonly value: string; readonly label: string; readonly note?: string };
    /** a drawn coin, seal or sign above the words */
    readonly emblem?: ArtRef;
  };
}

export type Scene = StageScene | GlobeScene | CardScene;

export interface Story {
  /** the ruler's id */
  readonly id: string;
  /** the look of most scenes */
  readonly style: StyleId;
  readonly scenes: readonly Scene[];
  /** the works the story draws on, for "about this story" */
  readonly sources: readonly string[];
  /**
   * the story's own settings for its styles' finishing passes, by uniform name: a number, a vector,
   * or a pigment's name for a colour. Vespasian's coins are bronze:
   * { uMetal: 'bronze', uMetalLight: 'gold-light', uMetalDark: 'bronze-dark' }
   */
  readonly tune?: Readonly<Record<string, number | readonly number[] | string>>;
}
