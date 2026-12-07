import { GLSL_LIB } from './glsl';
import type { StyleDef } from './types';

/**
 * a style's finishing pass as the three parameters of a ShaderMaterial:
 *
 *   const mat = new ShaderMaterial({ ...buildPostShader(def), depthTest: false, depthWrite: false });
 *   mat.uniforms.tScene.value = target.texture;      // the frame as drawn
 *   mat.uniforms.tDepth.value = depthTexture;        // its linear depth, 0 near to 1 far
 *   mat.uniforms.uRes.value = [w, h];                // drawing-buffer pixels
 *   mat.uniforms.uTime.value = storySeconds;
 *
 * drawn on a quad spanning -1 to 1 in x and y (PlaneGeometry(2, 2)); the camera is ignored.
 * the uniforms are exactly the contract's (tScene, tDepth, uRes, uTime, uSeed, uAspect) plus the
 * style's own (def.post.uniforms): a number is a float, an array of 2, 3 or 4 a vec2, vec3 or
 * vec4; anything else the style's frag declares itself (a palette as `uniform vec3 uStones[12]`).
 * vectors are plain arrays of numbers, which three takes as they are.
 *
 * after the style's own post(uv) the pass adds what the style's PostSpec asks: a glow round bright
 * things (bloom, from the frame as drawn), a vignette and film grain. the amounts are written into
 * the shader as constants, so they cost nothing when nought. post(uv)'s alpha says where the picture
 * is: 1 inside it, 0 on the look's own frame (a film's bars, the theatre's curtains, a border). the
 * glow is the picture's and is kept to it, so a bright sky never lights the bars or the curtain.
 *
 * opts.bloom false leaves the glow out; 'cheap' draws it from one ring of taps instead of two (small
 * screens: with none, a fire on a phone was a few pale shapes). opts.overlay keeps the frame's own
 * transparency, for cut-outs drawn over the globe: whatever the style adds where nothing was
 * drawn (a border, a field, a vignette) is dropped there.
 */
export interface PostShader {
  readonly vertexShader: string;
  readonly fragmentShader: string;
  readonly uniforms: Record<string, { value: unknown }>;
}

export interface PostOpts {
  readonly bloom?: boolean | 'cheap';
  readonly overlay?: boolean;
}

/** the contract's uniforms, in the order the shader declares them */
export const CONTRACT_UNIFORMS = ['tScene', 'tDepth', 'uRes', 'uTime', 'uSeed', 'uAspect'] as const;

const HEAD = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tDepth;
uniform vec2 uRes;
uniform float uTime;
uniform float uSeed;
uniform float uAspect;
varying vec2 vUv;
`;

export const POST_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

function glslType(name: string, v: number | readonly number[]): string {
  if (typeof v === 'number') return 'float';
  if (v.length === 2) return 'vec2';
  if (v.length === 3) return 'vec3';
  if (v.length === 4) return 'vec4';
  throw new Error(`style uniform ${name}: an array of ${v.length} must be declared by the style's frag`);
}

// a uniform the frag declares itself (arrays) is left to it
function declaredIn(frag: string, name: string): boolean {
  return new RegExp(`uniform\\s+\\w+\\s+${name}\\b`).test(frag);
}

function num(x: number): string {
  const s = Number.isFinite(x) ? String(Math.round(x * 10000) / 10000) : '0';
  return s.includes('.') || s.includes('e') ? s : `${s}.0`;
}

export function buildPostShader(def: StyleDef, opts: PostOpts = {}): PostShader {
  const own = def.post.uniforms ?? {};
  const uniforms: Record<string, { value: unknown }> = {
    tScene: { value: null },
    tDepth: { value: null },
    uRes: { value: [1, 1] },
    uTime: { value: 0 },
    uSeed: { value: 0 },
    uAspect: { value: 1 },
  };
  const decl: string[] = [];
  for (const [name, v] of Object.entries(own)) {
    if ((CONTRACT_UNIFORMS as readonly string[]).includes(name)) throw new Error(`style ${def.id}: ${name} is the engine's`);
    uniforms[name] = { value: typeof v === 'number' ? v : [...v] };
    if (!declaredIn(def.post.frag, name)) decl.push(`uniform ${glslType(name, v)} ${name};`);
  }
  const bloom = opts.bloom === false ? 0 : Math.max(0, Math.min(1, def.post.bloom ?? 0));
  // the cheap glow: the six taps of a single ring between the two, weighted up to the same light
  const cheap = opts.bloom === 'cheap';
  const grain = Math.max(0, Math.min(1, def.post.grain ?? 0));
  const vignette = Math.max(0, Math.min(1, def.post.vignette ?? 0));

  const finish = /* glsl */ `
const float LR_BLOOM = ${num(bloom)};
const float LR_GRAIN = ${num(grain)};
const float LR_VIGNETTE = ${num(vignette)};

// a soft glow round the frame's brightest things: two rings of taps, light above a knee
vec3 lrBloom(vec2 uv) {
  vec3 s = vec3(0.0);
  vec2 r = vec2(1.0 / uAspect, 1.0) * 0.011;
  for (int i = 0; i < ${cheap ? 6 : 12}; i++) {
    float a = float(i) * ${cheap ? '1.0472 + 0.52' : '0.5236 + 0.26'};
    float k = ${cheap ? '1.6' : 'i < 6 ? 1.0 : 2.4'};
    vec3 c = texture2D(tScene, uv + vec2(cos(a), sin(a)) * r * k).rgb;
    // by brightness, not by channel: only the sun, fire and lamps glow; a bright noon sky
    // washed whole stretches to white when every channel above 0.7 counted
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    s += c * smoothstep(0.8, 1.0, l) * ${cheap ? '1.6' : '(i < 6 ? 1.0 : 0.6)'};
  }
  return s * 0.3;
}

void main() {
  vec4 c = post(vUv);
  vec3 col = c.rgb;
  // the glow lights the picture, never the frame the look draws round it
  if (LR_BLOOM > 0.0) col += lrBloom(vUv) * LR_BLOOM * clamp(c.a, 0.0, 1.0);
  if (LR_VIGNETTE > 0.0) col *= 1.0 - LR_VIGNETTE * vignetteOf(vUv);
  if (LR_GRAIN > 0.0) {
    // grain shows most in the mids, as on film
    float l = luma(col);
    col += grain(vUv, uTime) * LR_GRAIN * (0.35 + 1.3 * l * (1.0 - l));
  }
  col = clamp(col, 0.0, 1.0);
${
  opts.overlay
    ? `  float a = texture2D(tScene, vUv).a;
  gl_FragColor = vec4(col * a, a);`
    : `  gl_FragColor = vec4(col, 1.0);`
}
}
`;

  const fragmentShader = [HEAD, decl.join('\n'), GLSL_LIB, def.post.frag, finish].join('\n');
  return { vertexShader: POST_VERT, fragmentShader, uniforms };
}
