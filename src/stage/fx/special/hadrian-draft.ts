import { DoubleSide, Mesh, PlaneGeometry, type IUniform } from 'three';
import { css } from '../../engine/colour';
import { FOG_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import type { Sprite } from '../../engine/sprites';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * a kit drawing drawn up while you watch, made for Hadrian's sheets. the art is made into a texture
 * once; a front moves across it (or up it, or round a centre like a compass arm) and behind the
 * front the drawing is inked, with a bright band where the pen is working. ahead of the front the
 * sheet shows only as faint pencil. evaluated from the effect's age, so a still or a seek shows
 * exactly what is drawn by then; a still or reduced motion shows it finished.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform vec4 uCell;
uniform float uU;
uniform float uMode;
uniform vec2 uC;
uniform float uStart;
uniform float uAspect;
uniform float uGhost;
uniform float uGlow;
uniform float uBand;
uniform float uErase;
uniform float uPaperL;
uniform vec3 uLine;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 tex = texture2D(uMap, uCell.xy + vUv * uCell.zw);
  if (tex.a < 0.01) discard;
  // where this pixel comes in the drawing's order, 0 first to 1 last
  float p;
  if (uMode < 0.5) p = vUv.x;
  else if (uMode < 1.5) p = vUv.y;
  else if (uMode < 2.5) p = 1.0 - vUv.y;
  else {
    vec2 d = (vUv - uC) * vec2(uAspect, 1.0);
    p = fract((atan(d.x, d.y) - uStart) / 6.2831853 + 2.0);
  }
  float soft = max(uBand * 0.3, 0.002);
  float drawn = uErase < 0.5 ? 1.0 - smoothstep(uU - soft, uU, p) : smoothstep(uU, uU + soft, p);
  float k = max(drawn, uGhost * (1.0 - uErase));
  if (k < 0.004) discard;
  // the pen's band, just behind the front: a line paint's fill is the paper itself, so what is
  // lighter than the paper is ink. the ink flares there, and the sheet takes a little of its light
  float lum = dot(tex.rgb / max(tex.a, 0.0001), vec3(0.299, 0.587, 0.114));
  float ink = clamp((lum - uPaperL) * 3.0, 0.0, 1.0);
  float live = step(0.001, uU) * step(uU, 0.999);
  float pen = (1.0 - smoothstep(0.0, uBand, abs(p - uU))) * live;
  vec4 c = tex * k;
  c.rgb += uLine * pen * uGlow * tex.a * (ink * 0.7 + (1.0 - ink) * 0.24);
  gl_FragColor = fogged(c, vWorld);
}
`;

function opts(s: string): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const pair of s.split(',')) {
    const [k, v] = pair.split('=').map((x) => x.trim());
    if (!k || v === undefined) continue;
    out[k] = v === 'true' ? true : v === 'false' ? false : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
  }
  return out;
}

const MODES: Readonly<Record<string, number>> = { right: 0, up: 1, down: 2, radial: 3 };

registerFx({
  kind: 'hadrian-draft',
  create(spec, ctx) {
    const art = ctx.art(pStr(spec, 'art', 'test-block'));
    const h = pNum(spec, 'h', art.h);
    const dur = Math.max(0.05, pNum(spec, 'dur', 4));
    const erase = pBool(spec, 'erase', false);
    const mode = MODES[pStr(spec, 'mode', 'right')] ?? 0;
    const px = ctx.small ? Math.min(640, pNum(spec, 'px', 1024)) : pNum(spec, 'px', 1024);
    const v = opts(pStr(spec, 'opts', ''));
    const sprite: Sprite = ctx.sprite(art, px, { v, seed: pNum(spec, 'seed', 0), pose: pStr(spec, 'pose', Object.keys(art.poses)[0] ?? 'still') });
    const line = css(ctx.paint.ink);
    const paperL = ctx.paint.mode === 'line' && ctx.paint.paper ? (([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b)(css(ctx.paint.paper)) : 0.45;

    const uniforms: Record<string, IUniform> = {
      ...ctx.shared,
      uMap: { value: null },
      uCell: { value: [0, 0, 1, 1] },
      uU: { value: 0 },
      uMode: { value: mode },
      uC: { value: [pNum(spec, 'cx', 0.5), 1 - pNum(spec, 'cy', 0.5)] },
      uStart: { value: (pNum(spec, 'start', 0) * Math.PI) / 180 },
      uAspect: { value: 1 },
      uGhost: { value: Math.min(1, Math.max(0, pNum(spec, 'ghost', 0.28))) },
      uGlow: { value: pNum(spec, 'glow', 1) },
      uBand: { value: Math.max(0.004, pNum(spec, 'band', 0.035)) },
      uErase: { value: erase ? 1 : 0 },
      uPaperL: { value: paperL },
      uLine: { value: [line[0], line[1], line[2]] },
    };
    const mat = premultiplied({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthWrite: false, depthTest: true });
    mat.side = DoubleSide;
    const geo = new PlaneGeometry(1, 1);
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;

    return {
      object: mesh,
      ready: () => sprite.ready,
      update(f) {
        mesh.visible = sprite.ready && !!sprite.tex;
        if (!mesh.visible) return;
        uniforms.uMap.value = sprite.tex;
        uniforms.uCell.value = [0, 1 - sprite.cellV, sprite.cellU, sprite.cellV];
        const qw = sprite.rw * h;
        const qh = sprite.rh * h;
        uniforms.uAspect.value = qw / Math.max(qh, 1e-6);
        mesh.scale.set(qw, qh, 1);
        mesh.position.set(f.at[0] + (0.5 - sprite.ax) * qw, f.at[1] + (0.5 - sprite.ay) * qh, f.at[2]);
        // an even pen, slowing a little as it starts and finishes
        const u = Math.min(1, Math.max(0, f.age / dur));
        const eased = 0.5 * u + 0.5 * (0.5 - 0.5 * Math.cos(Math.PI * u));
        uniforms.uU.value = f.calm ? 1 : eased;
      },
      dispose() {
        geo.dispose();
        mat.dispose();
      },
    };
  },
});
