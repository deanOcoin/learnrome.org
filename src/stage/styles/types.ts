import type { Paint } from '../kit/types';
import type { Pigment, StyleId, TransitionKind } from '../script';

/**
 * the finishing pass of a style, run over the whole rendered frame.
 *
 * `frag` is GLSL (written GLSL 1 style, compiled by three as GLSL ES 3) that defines
 *   vec4 post(vec2 uv)
 * and returns the colour for the screen, its alpha saying where the picture is (1 inside, 0 on
 * the look's own frame: bars, curtains, a border), which keeps the engine's glow off the frame.
 * the engine supplies, before it:
 *   uniform sampler2D tScene;   // the frame as drawn, display colour, premultiplied alpha
 *   uniform sampler2D tDepth;   // its depth, 0 near to 1 far, linearised
 *   uniform vec2 uRes;          // drawing-buffer size in pixels
 *   uniform float uTime;        // story seconds
 *   uniform float uSeed;        // a per-story number for grain and tesserae
 *   uniform float uAspect;      // width / height
 * plus the shared library (src/stage/styles/glsl.ts: hash, noise, fbm, luma...) and the
 * style's own uniforms. the stage works in display colour throughout: what a drawer paints is
 * what reaches the screen, with no colour management on the way.
 */
export interface PostSpec {
  readonly frag: string;
  readonly uniforms?: Readonly<Record<string, number | readonly number[]>>;
  /** 0 to 1, added by the engine after the style's own pass */
  readonly grain?: number;
  readonly vignette?: number;
  /** a soft glow round bright things, 0 to 1 (skipped on small screens) */
  readonly bloom?: number;
}

export interface StyleDef {
  readonly id: StyleId;
  /** one line for the lab and the authoring guide */
  readonly about: string;
  /** what the kit draws with in this style */
  readonly paint: Paint;
  /**
   * what the viewer holds in first person (a 'hold' drawing on the camera: reins, a torch, a
   * sword) is drawn with this instead, where the style's own paint would make it one dark shape: a
   * silhouette look's hands, mane and reins must read. lit by the scene's light (Stage, build.ts)
   */
  readonly held?: Paint;
  readonly world: {
    /** natural: the sky presets; flat: one field of colour (a vase's clay, a relief's marble) */
    readonly sky: 'natural' | 'flat';
    readonly field?: Pigment;
    /** distance fading into the sky's colour */
    readonly fog: boolean;
    /** natural: a ground plane; line: a painted ground line (pottery); none */
    readonly ground: 'natural' | 'line' | 'none';
  };
  readonly post: PostSpec;
  /** how the captions look over this style; the player sets it as a class */
  readonly words: 'plain' | 'serif' | 'carved' | 'hand';
  /** a border the post pass draws round the picture */
  readonly frame: 'none' | 'meander' | 'border' | 'roundel' | 'scroll' | 'proscenium' | 'letterbox';
  /** the style's own way from one scene to the next */
  readonly into: TransitionKind;
}
