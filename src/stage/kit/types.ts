/**
 * the kit: every drawing a story can put on the stage, drawn by code onto a 2D canvas.
 *
 * a drawer never picks colours. it describes parts by role (skin, cloth, metal...) and detail
 * lines, and the style's paint decides how they look: one black silhouette with incised lines
 * on a vase, flat colours on a fresco, ink lines on papyrus. that is how one soldier can serve
 * thirty rulers in a dozen looks. no three.js here: the rulers list draws coins with the same
 * code, and the tests import the kit in node.
 */
import type { Vec2 } from '../script';

/** what a part of a drawing is made of; the paint gives each a colour */
export type Role =
  | 'skin'
  | 'hair'
  | 'cloth'
  | 'cloth2'
  | 'cloak'
  | 'metal'
  | 'gold'
  | 'leather'
  | 'wood'
  | 'stone'
  | 'marble'
  | 'plant'
  | 'water'
  | 'fire'
  | 'dark'
  | 'pale'
  | 'accent'
  | 'beast'
  | 'beast2'
  | 'sail'
  | 'rope'
  | 'earth';

export const ROLES: readonly Role[] = [
  'skin',
  'hair',
  'cloth',
  'cloth2',
  'cloak',
  'metal',
  'gold',
  'leather',
  'wood',
  'stone',
  'marble',
  'plant',
  'water',
  'fire',
  'dark',
  'pale',
  'accent',
  'beast',
  'beast2',
  'sail',
  'rope',
  'earth',
];

/**
 * how a style wants things drawn. colours are CSS colour strings, resolved by the style from
 * the pigments table.
 * - silhouette: every part in `body`, details as faint incised lines, a lit edge (cinema, black-figure)
 * - flat: each role its own colour, details in ink (fresco, red-figure, mosaic)
 * - painted: flat colours plus a lit edge and a shaded edge (theatre, gold mosaic)
 * - line: parts filled with `paper` and outlined in ink (papyrus, ink, blueprint)
 */
export interface Paint {
  readonly mode: 'silhouette' | 'flat' | 'painted' | 'line';
  readonly roles: Readonly<Record<Role, string>>;
  /** silhouette mode: the one colour of every part */
  readonly body: string;
  /** outlines and detail lines in flat, painted and line modes */
  readonly ink: string;
  /** detail lines in silhouette mode (the scratched lines of black-figure, a faint seam) */
  readonly incise: string;
  /** 0 to 1: how strongly silhouette details show */
  readonly incision: number;
  /** the lit edge; '' for none */
  readonly rim: string;
  /** units (the box is 100 units tall) */
  readonly rimWidth: number;
  /** painted mode: the shaded edge */
  readonly shade: string;
  /** line mode: what parts are filled with */
  readonly paper: string;
  /** an outline round the whole drawing, in ink; 0 for none (units) */
  readonly outline: number;
}

/** what a drawer draws with */
export interface Pen {
  readonly ctx: CanvasRenderingContext2D;
  readonly paint: Paint;
  /** canvas pixels per unit; the drawing box is 100 units tall */
  readonly u: number;
  /** a filled part, coloured by its role (or by a pigment, in the colour paints) */
  part(path: Path2D, role: Role, o?: { readonly alpha?: number; readonly pigment?: string }): void;
  /** a detail line: folds, armour plates, the lines a vase painter scratched. width in units */
  line(path: Path2D, o?: { readonly w?: number; readonly alpha?: number }): void;
  /** light, drawn as light in every paint: fire, a lamp, a halo. radius in units */
  glow(x: number, y: number, r: number, colour: string, alpha?: number): void;
  /** the colour a role takes in this paint */
  colour(role: Role, pigment?: string): string;
}

export interface DrawOpts {
  readonly pose: string;
  /** 0 to frames - 1 */
  readonly frame: number;
  readonly frames: number;
  readonly v: Readonly<Record<string, string | number | boolean>>;
  readonly seed: number;
  /** the lit side, -1 left or 1 right, already flipped for a drawing that faces left */
  readonly light: -1 | 1;
}

export type ArtKind =
  | 'figure' // a person standing or moving on foot
  | 'rider' // a person on a horse, camel or elephant, drawn as one
  | 'animal'
  | 'building'
  | 'nature'
  | 'ship'
  | 'prop'
  | 'engine' // siege engines, cannon
  | 'far' // a wide far layer: hills, a skyline (id 'far-' + FarSpec kind)
  | 'hold' // drawn fixed to the view in first person: hands, a horse's head
  | 'emblem'; // a coin, a seal, a sign for a card

export interface KitArt {
  /** kebab-case, unique in the kit */
  readonly id: string;
  readonly kind: ArtKind;
  /** the drawing box's natural height in metres */
  readonly h: number;
  /** box width / height */
  readonly aspect: number;
  /** pivot in the box, 0 to 1 from the top left; feet are [0.5, 1] */
  readonly anchor: Vec2;
  /** pose -> frame count (1 is a still); the first one listed is the default */
  readonly poses: Readonly<Record<string, number>>;
  /** documented options: name -> allowed values, the first being the default */
  readonly options?: Readonly<Record<string, readonly (string | number | boolean)[]>>;
  /**
   * pose -> how far it reaches above the box, in box units (a spear or a standard raised
   * overhead). the rasterizer leaves that room when asked (RasterOpts.headroom); the shared figures'
   * raise is measured in raster.ts, so an art says it only for a pose of its own
   */
  readonly headroom?: Readonly<Record<string, number>>;
  /** one line for the gallery and the authoring guide */
  readonly about: string;
  /**
   * draw one frame in a box 100 units tall and aspect * 100 wide, origin at the top left, y
   * down, facing right. the engine mirrors it for a cast facing left.
   */
  draw(pen: Pen, o: DrawOpts): void;
}
