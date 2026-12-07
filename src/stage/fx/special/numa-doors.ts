import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, type IUniform } from 'three';
import { FOG_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import type { Sprite } from '../../engine/sprites';
import { pNum, pStr, registerFx } from '../registry';

/**
 * a pair of doors swinging shut on their hinges in real depth: two leaves drawn by the kit, each
 * a card hung at its jamb, turning about the upright from standing open toward the viewer to
 * closed flat in the doorway (the shrine of Janus, shut for peace). evaluated from the effect's
 * age like every effect: open before it begins, shut once its time has run.
 */

const VERT = /* glsl */ `
uniform vec4 uQuad;
uniform vec4 uCell;
uniform float uH;
uniform float uFlip;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  // the leaf's hinge is its anchor: x runs away from the jamb (mirrored for the right-hand leaf)
  vec2 q = (uv - uQuad.zw) * vec2(uQuad.x, uQuad.y) * uH;
  vec3 p = vec3(q.x * uFlip, q.y, 0.0);
  vUv = vec2(uv.x * uCell.x, 1.0 - uCell.y + uv.y * uCell.y);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const FRAG = /* glsl */ `
${FOG_GLSL}
uniform sampler2D uMap;
uniform float uShade;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  vec4 c = texture2D(uMap, vUv);
  if (c.a < 0.004) discard;
  // a leaf turned away from the light darkens a little as it swings
  c.rgb *= uShade;
  gl_FragColor = fogged(c, vWorld);
}
`;

const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

registerFx({
  kind: 'numa-doors',
  create(spec, ctx) {
    const width = pNum(spec, 'width', 1.8);
    const height = pNum(spec, 'height', 2.4);
    const open = (pNum(spec, 'open', 75) * Math.PI) / 180;
    const time = Math.max(0.1, pNum(spec, 'time', 1.8));
    const art = ctx.art(pStr(spec, 'art', 'numa-door'));
    // a texture as tall as the leaf will ever stand on screen, near enough
    const sprite: Sprite = ctx.sprite(art, ctx.small ? 256 : 512);
    const sx = width / 2 / (Math.max(0.05, art.aspect) * height);
    const root = new Group();
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
    geo.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const leaves = [-1, 1].map((side) => {
      const uniforms: Record<string, IUniform> = {
        ...ctx.shared,
        uMap: { value: null },
        uQuad: { value: [1, 1, 0, 0] },
        uCell: { value: [1, 1, 1, 1] },
        uH: { value: height },
        uFlip: { value: side < 0 ? 1 : -1 },
        uShade: { value: 1 },
      };
      const mat = premultiplied({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthWrite: true });
      // the right-hand leaf is the left one mirrored, so its corners wind the other way
      mat.side = DoubleSide;
      const mesh = new Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.visible = false;
      // hung at its jamb, half the doorway from the middle
      mesh.position.set((side * width) / 2, 0, 0);
      root.add(mesh);
      return { mesh, mat, side };
    });
    const set4 = (u: IUniform, a: number, b: number, c: number, d: number) => {
      const x = u.value as number[];
      x[0] = a;
      x[1] = b;
      x[2] = c;
      x[3] = d;
    };
    return {
      object: root,
      ready: () => sprite.ready,
      update(f) {
        root.position.set(f.at[0], f.at[1], f.at[2]);
        // shut: 0, open: 1; the left leaf turns one way about its jamb, the right the other
        const k = 1 - ease(f.age / time);
        for (const l of leaves) {
          l.mesh.visible = sprite.ready && !!sprite.tex;
          if (!l.mesh.visible) continue;
          const u = l.mat.uniforms;
          u.uMap.value = sprite.tex;
          // the drawing's own box, its hinge as the anchor, stretched across to fill half the doorway
          set4(u.uQuad, sprite.rw * sx, sprite.rh, sprite.ax, sprite.ay);
          set4(u.uCell, sprite.cellU, sprite.cellV, sprite.strideU, sprite.strideV);
          l.mesh.rotation.y = l.side < 0 ? -open * k : open * k;
          u.uShade.value = 1 - 0.22 * k;
        }
      },
      dispose() {
        geo.dispose();
        for (const l of leaves) l.mat.dispose();
      },
    };
  },
});
