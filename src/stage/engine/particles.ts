import {
  BufferAttribute,
  CustomBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { rng } from '../timeline/noise';

/**
 * the stage's one way to blend: premultiplied alpha. a colour with alpha covers what is behind
 * it; a colour with alpha 0 adds to it, as light does. so smoke and fire, cut-outs and glows, all
 * go through the same blend and sort together.
 */
export function premultiplied(o: {
  vertexShader: string;
  fragmentShader: string;
  uniforms: Record<string, IUniform>;
  depthWrite?: boolean;
  depthTest?: boolean;
}): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: o.vertexShader,
    fragmentShader: o.fragmentShader,
    uniforms: o.uniforms,
    transparent: true,
    depthWrite: o.depthWrite ?? false,
    depthTest: o.depthTest ?? true,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
  });
}

const QUAD_POS = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
const QUAD_UV = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
const QUAD_IDX = new Uint16Array([0, 1, 2, 0, 2, 3]);

/** n quads, each with four numbers of its own (aSeed, 0..1), drawn in one call */
export function particles(n: number, seed: number, material: ShaderMaterial, extra?: Record<string, Float32Array>): Mesh {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(QUAD_POS, 3));
  g.setAttribute('uv', new BufferAttribute(QUAD_UV, 2));
  g.setIndex(new BufferAttribute(QUAD_IDX, 1));
  const r = rng(seed);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < s.length; i++) s[i] = r();
  g.setAttribute('aSeed', new InstancedBufferAttribute(s, 4));
  for (const [k, v] of Object.entries(extra ?? {})) g.setAttribute(k, new InstancedBufferAttribute(v, v.length / n));
  g.instanceCount = n;
  const m = new Mesh(g, material);
  m.frustumCulled = false;
  return m;
}

/** a quad with its corner at the origin, 0..1 in x and y: what every cut-out is drawn on */
export function unitQuad(): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
  g.setAttribute('uv', new BufferAttribute(QUAD_UV, 2));
  g.setIndex(new BufferAttribute(QUAD_IDX, 1));
  return g;
}
