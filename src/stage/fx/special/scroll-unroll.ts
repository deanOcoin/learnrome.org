import { Mesh, PlaneGeometry, Vector2, Vector3 } from 'three';
import { pig } from '../../engine/colour';
import { premultiplied } from '../../engine/particles';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * a scroll opening on the picture, or rolling shut on it: two rolls of the sheet part from the
 * middle of the screen and travel out to its edges, the picture between them, the table the
 * scroll lies on beyond them. a quad in clip space, so it fits a phone held upright as well as a
 * wide window, drawn over everything and writing no depth; the look's own pass then paints it
 * like the rest, so in the papyrus look the rolls take its fibres and ink.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform vec2 uRes;
uniform float uOpen;
uniform float uK;
uniform vec3 uPaper;
uniform vec3 uDark;
uniform vec3 uTable;
varying vec2 vUv;
void main() {
  vec2 p = vUv * uRes;
  float cx = uRes.x * 0.5;
  // the rolls are as thick on a phone as on a wide window: a share of the shorter side
  float r = 0.055 * min(uRes.x, uRes.y);
  // the middle of each roll, from just apart at the centre to the screen's edge
  float half_ = mix(r * 0.9, cx, uOpen);
  float d = abs(p.x - cx);
  if (d < half_ - r) discard;
  vec3 col = uTable;
  if (d < half_ + r) {
    // across a roll, -1 at its inner edge to 1 at its outer; lit from the left
    float u = (d - half_) / r;
    float lit = sqrt(max(0.0, 1.0 - u * u));
    float left = p.x < cx ? 1.0 : 0.7;
    col = mix(uDark, uPaper, 0.55 + 0.45 * lit * left);
    // a soft shine along the roll, its two edges inked, and the turns of the sheet faintly
    col += uPaper * 0.12 * exp(-(u + 0.3) * (u + 0.3) * 9.0);
    col = mix(col, uDark, (1.0 - smoothstep(0.82, 0.96, 1.0 - abs(u))) * 0.6);
    col = mix(col, uDark, smoothstep(0.55, 0.6, fract(u * 2.2 + 0.25)) * (1.0 - smoothstep(0.6, 0.66, fract(u * 2.2 + 0.25))) * 0.1);
  }
  gl_FragColor = vec4(col * uK, uK);
}
`;

registerFx({
  kind: 'scroll-unroll',
  create(spec, ctx) {
    const close = pBool(spec, 'close', false);
    const dur = Math.max(0.2, pNum(spec, 'dur', 2.4));
    const paper = pig(pStr(spec, 'paper', 'papyrus'));
    const dark = pig(pStr(spec, 'dark', 'sepia-wash'));
    const table = pig(pStr(spec, 'table', 'lamp-black'));
    const size = new Vector2();
    const mat = premultiplied({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uRes: { value: new Vector2(1, 1) },
        uOpen: { value: 1 },
        uK: { value: 0 },
        uPaper: { value: new Vector3(paper[0], paper[1], paper[2]) },
        uDark: { value: new Vector3(dark[0], dark[1], dark[2]) },
        uTable: { value: new Vector3(table[0], table[1], table[2]) },
      },
      depthTest: false,
      depthWrite: false,
    });
    const geo = new PlaneGeometry(2, 2);
    const m = new Mesh(geo, mat);
    m.frustumCulled = false;
    // after everything, what the viewer holds included
    m.renderOrder = 3000;
    return {
      object: m,
      update(f) {
        ctx.renderer.getDrawingBufferSize(size);
        mat.uniforms.uRes.value.set(Math.max(1, size.x), Math.max(1, size.y));
        // a still or reduced motion shows the picture whole, never the rolls
        if (f.calm) {
          mat.uniforms.uK.value = 0;
          return;
        }
        const u = Math.min(1, Math.max(0, f.age / dur));
        // slow to start, as a hand eases a roll open, and slowing again as it reaches the end
        const e = u * u * (3 - 2 * u);
        const open = close ? 1 - e : e;
        mat.uniforms.uOpen.value = open;
        // the rolls fade into the look's own roll ends as they reach the edges
        mat.uniforms.uK.value = 1 - Math.max(0, Math.min(1, (open - 0.92) / 0.08));
      },
      dispose() {
        geo.dispose();
        mat.dispose();
      },
    };
  },
});
