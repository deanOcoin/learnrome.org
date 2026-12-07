import type { TransitionKind } from '../script';
import { NOISE_GLSL } from './glsl';

/**
 * the stage's own full-screen passes: depth made linear for the styles' post shaders, and the
 * last pass, which joins two scenes by a transition and puts the frame on the screen.
 */

// the post shaders read depth as 0 near to 1 far, linear in distance (styles/types.ts)
export const DEPTH_FRAG = /* glsl */ `
uniform sampler2D tDepthRaw;
uniform float uNear;
uniform float uFar;
varying vec2 vUv;
void main() {
  float z = texture2D(tDepthRaw, vUv).r;
  // perspective depth back to distance along the view
  float viewZ = (uNear * uFar) / ((uFar - uNear) * z - uFar);
  float lin = clamp((-viewZ - uNear) / (uFar - uNear), 0.0, 1.0);
  gl_FragColor = vec4(lin, lin, lin, 1.0);
}
`;

export const TRANSITION_CODE: Readonly<Record<TransitionKind, number>> = {
  cut: 0,
  dip: 1,
  fade: 2,
  wipe: 3,
  iris: 4,
  ink: 5,
  flash: 6,
  turn: 7,
};

// the arriving scene (A) and the one it leaves (B), premultiplied, joined by a transition.
// p runs 0 to 1. what lies between them (a dip's colour, an iris's dark, the back of a page) is
// uDip. then the first-person vignette, the one finishing touch the styles don't own
export const COMPOSITE_FRAG = /* glsl */ `
${NOISE_GLSL}
uniform sampler2D tA;
uniform sampler2D tB;
uniform float uP;
uniform float uKind;
uniform vec3 uDip;
uniform vec3 uPaper;
uniform float uAspect;
uniform float uSeed;
uniform float uHole;     // first person: the dark round the edge of the view
uniform float uFade;     // the whole frame toward the dip colour (a story's opening)
uniform float uRound;    // a coin turned over into a coin: its radius, in screen heights (0: none)
uniform float uFloor;    // first person on an upright screen: the top of the floor held things stand on
uniform float uFloorBase; // and the look's own frame under it, left as it is (shares of the height)
uniform vec3 uFloorCol;
varying vec2 vUv;

vec4 dip() { return vec4(uDip, 1.0); }

void main() {
  vec2 uv = vUv;
  vec4 a = texture2D(tA, uv);
  vec4 c = a;
  float p = uP;
  if (uKind > 0.5) {
    vec4 b = texture2D(tB, uv);
    if (uKind < 1.5) {
      // dip: out to a colour, a breath, and in
      float o = smoothstep(0.0, 0.45, p);
      float i = smoothstep(0.55, 1.0, p);
      c = p < 0.5 ? mix(b, dip(), o) : mix(dip(), a, i);
    } else if (uKind < 2.5) {
      c = mix(b, a, smoothstep(0.0, 1.0, p));
    } else if (uKind < 3.5) {
      // wipe: a soft edge travelling left to right, leaning a little
      float x = uv.x + (uv.y - 0.5) * 0.12;
      float e = mix(-0.12, 1.12, p);
      float m = smoothstep(e - 0.06, e + 0.06, x);
      c = mix(a, b, m);
    } else if (uKind < 4.5) {
      // iris: the old scene closes to a point, the new one opens from it
      vec2 q = (uv - 0.5) * vec2(uAspect, 1.0);
      float d = length(q);
      float R = length(vec2(uAspect, 1.0)) * 0.5 + 0.02;
      float r = p < 0.5 ? mix(R, 0.0, smoothstep(0.0, 0.5, p)) : mix(0.0, R, smoothstep(0.5, 1.0, p));
      float m = 1.0 - smoothstep(r - 0.008, r + 0.008, d);
      c = mix(dip(), p < 0.5 ? b : a, m);
    } else if (uKind < 5.5) {
      // ink: a stain spreading from a few blots, its edge darker where the ink pools
      vec2 q = (uv - 0.5) * vec2(uAspect, 1.0);
      float n = fbm5(uv * vec2(uAspect, 1.0) * 3.0 + uSeed);
      float n2 = fbm3(uv * vec2(uAspect, 1.0) * 9.0 - uSeed);
      float field = length(q) * 0.9 + (n - 0.5) * 0.7 + (n2 - 0.5) * 0.12;
      float reach = mix(-0.25, 1.35, p);
      float inside = 1.0 - smoothstep(reach - 0.015, reach + 0.015, field);
      float rim = smoothstep(0.09, 0.0, abs(field - reach)) * (1.0 - smoothstep(0.75, 1.0, p));
      c = mix(b, a, inside);
      c.rgb = mix(c.rgb, uDip * c.a, rim * 0.85);
      c.a = max(c.a, rim * 0.85);
    } else if (uKind < 6.5) {
      // flash: a burst of light that hides the cut
      float f = 1.0 - abs(p - 0.5) * 2.0;
      f = f * f;
      c = p < 0.5 ? b : a;
      c = mix(c, vec4(uDip, 1.0), f);
    } else if (uRound > 0.0) {
      // a coin turned over on its upright axis, as one spun on a table: the old face narrows to its
      // rim and the new one widens from it, darker as it turns from the light, its milled edge
      // showing as it goes; round it the velvet, from the same row beyond the coin
      vec2 q = (uv - 0.5) * vec2(uAspect, 1.0);
      float th = p * 3.14159265;
      float ax = abs(cos(th));
      float edge = 0.045 * uRound * sin(th);
      float hw = sqrt(max(0.0, uRound * uRound - q.y * q.y));
      float side = p < 0.5 ? q.x : -q.x;
      c = p < 0.5 ? b : a;
      float rr = length(q);
      float rim = uRound * 1.02;
      if (rr < rim) {
        // where the coin stood, the velvet round it mirrored in across its rim: no seam at the rim,
        // and the coin's own shadow lies where it lay
        vec2 dir = rr > 1e-4 ? q / rr : vec2(1.0, 0.0);
        vec2 beyond = dir * (rim + (rim - rr) * 0.6) / vec2(uAspect, 1.0) + 0.5;
        c = p < 0.5 ? texture2D(tB, beyond) : texture2D(tA, beyond);
      }
      if (abs(q.y) < uRound && abs(q.x) < hw * ax) {
        vec2 su = vec2(q.x / max(ax, 1e-3), q.y) / vec2(uAspect, 1.0) + 0.5;
        c = p < 0.5 ? texture2D(tB, su) : texture2D(tA, su);
        c.rgb *= 0.55 + 0.45 * ax;
      } else if (abs(q.y) < uRound && side > 0.0 && side < hw * ax + edge) {
        float k = (side - hw * ax) / max(edge, 1e-4);
        float mill = 0.85 + 0.15 * step(0.5, fract(q.y * 260.0));
        c = vec4(uPaper * (0.7 + 0.5 * k) * mill, 1.0);
      }
    } else {
      // turn: the old page is folded over from its right edge, as a page is turned. right of the
      // fold the new page shows; the part folded over lies on the old page's left half, its back
      // shaded darker toward its free edge; each casts a shadow on what lies under its edge
      float slant = (uv.y - 0.5) * 0.12;
      float x = uv.x + slant;
      float f = mix(1.02, -0.02, smoothstep(0.0, 1.0, p));
      float e = 2.0 * f - 1.0 - 0.02;
      if (x >= f) {
        c = a;
        c.rgb *= 1.0 - 0.4 * (1.0 - smoothstep(f, f + 0.07, x)) * step(f, 0.999);
      } else if (x >= e) {
        float k = clamp((f - x) / max(f - e, 1e-3), 0.0, 1.0);
        vec3 paper = uPaper * (1.0 - 0.28 * k) + vec3(0.05) * (1.0 - smoothstep(0.0, 0.04, f - x));
        float grain = (hash12(uv * 731.0) - 0.5) * 0.03;
        c = vec4(paper + grain, 1.0);
      } else {
        c = b;
        c.rgb *= 1.0 - 0.35 * smoothstep(e - 0.06, e, x);
      }
    }
  }
  if (uHole > 0.0) {
    vec2 q = (uv - 0.5) * vec2(uAspect, 1.0);
    float d = length(q) / (length(vec2(uAspect, 1.0)) * 0.5);
    c.rgb *= 1.0 - uHole * smoothstep(0.55, 1.05, d);
  }
  if (uFloor > 0.0) {
    // the floor: dark from the look's own frame up to where the held drawing stands, its top soft
    // so the hands and reins come out of it
    float k = (1.0 - smoothstep(uFloor - 0.012, uFloor + 0.035, uv.y)) * step(uFloorBase, uv.y);
    c = mix(c, vec4(uFloorCol, 1.0), k);
  }
  if (uFade > 0.0) c = mix(c, vec4(uDip, 1.0), uFade);
  gl_FragColor = c;
}
`;

// what a scene shows when its style's own pass will not compile: the frame as drawn
export const PASS_FRAG = /* glsl */ `
uniform sampler2D tScene;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(tScene, vUv); }
`;
