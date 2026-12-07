import { BoxGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type PerspectiveCamera } from 'three';
import { lighten, pig, scale, type RGB } from '../../engine/colour';
import { FOG_GLSL, NOISE_GLSL } from '../../engine/glsl';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * a theatre's front curtain, as one cloth mesh whose folds are real depth, so the footlights pick
 * out every crest and the troughs fall dark. it is posed from its age alone: rise and fall move it
 * as a whole on the flies, part and close gather each half toward its own side.
 */

const v3 = (c: RGB) => new Vector3(c[0], c[1], c[2]);

const VERT = /* glsl */ `
uniform float uW;
uniform float uH;
uniform float uHem;
uniform float uLift;
uniform float uOpen;
uniform float uSway;
uniform float uAge;
uniform float uFolds;
uniform float uSide;
varying float vFold;
varying float vUp;
varying float vAcross;
varying float vLocalY;
varying vec3 vWorld;
void main() {
  // each half is its own mesh, measured from its outer edge (0) to the seam in the middle (1)
  float uh = position.x + 0.5;
  float v = position.y + 0.5;
  float side = uSide;
  float u = side < 0.0 ? uh * 0.5 : 1.0 - uh * 0.5;
  // opening, a half keeps a seventh of its width, gathered at its side
  float keep = 1.0 - uOpen * 0.86;
  float x = side * (1.0 - uh * keep) * 0.5 * uW;
  // the folds crowd together as the cloth gathers; a slow breath runs along the hem
  float ph = uh * uFolds * 6.2832 / max(keep, 0.14);
  float breath = sin(uAge * 0.8 + u * 5.0) * uSway * (1.0 - v) * 0.35;
  // a fold stands out about a third of its own width: deep velvet, never a venetian blind
  float depth = min(0.17 + 0.12 * uOpen, uW * 0.5 / uFolds * keep * 0.34 + 0.03 * uOpen);
  float z = sin(ph + breath) * depth + breath * 0.25;
  float drop = uH - uHem;
  float y = uHem + v * drop + uLift * uH * 1.06;
  vec3 local = vec3(x, y, z);
  vFold = ph + breath;
  vUp = v;
  vAcross = u;
  vLocalY = v * drop;
  vec4 world = modelMatrix * vec4(local, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAG = /* glsl */ `
${NOISE_GLSL}
${FOG_GLSL}
uniform vec3 uRed;
uniform vec3 uDeep;
uniform vec3 uLight;
uniform vec3 uFringe;
uniform float uW;
uniform float uH;
varying float vFold;
varying float vUp;
varying float vAcross;
varying float vLocalY;
varying vec3 vWorld;
void main() {
  // a crest faces the light, a trough is in its own shadow
  float crest = 0.5 + 0.5 * cos(vFold);
  vec3 c = mix(uDeep, uRed, smoothstep(0.02, 0.72, crest));
  c = mix(c, uLight, smoothstep(0.8, 1.0, crest) * 0.6);
  // the velvet's nap: a faint grain down the cloth
  c *= 0.92 + 0.1 * vnoise(vec2(vAcross * uW * 9.0, vUp * 3.0));
  // the footlights: warm and strongest at the hem, the top of the cloth lost in the flies' dark
  float above = vWorld.y;
  c *= 0.5 + 0.75 * exp(-max(above, 0.0) * 0.16);
  c *= 1.0 - 0.35 * smoothstep(0.55, 1.0, vUp);
  // the gold fringe along the hem, its tassels
  float fh = clamp(uH * 0.028, 0.08, 0.34);
  float inFringe = 1.0 - smoothstep(fh * 0.86, fh, vLocalY);
  float tassel = 0.55 + 0.45 * sin(vAcross * uW * 38.0);
  float drip = smoothstep(0.0, fh * 0.22, vLocalY + fh * 0.12 * tassel);
  vec3 gold = uFringe * (0.55 + 0.5 * tassel) * (0.75 + 0.35 * crest);
  c = mix(c, gold, inFringe * drip);
  // the seam where the halves meet
  c *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, 0.004, abs(vAcross - 0.5)));
  gl_FragColor = fogged(vec4(c, 1.0), vWorld);
}
`;

// the rod a hanging is threaded on: plain gilt, lit from below like everything on this stage
const ROD_VERT = /* glsl */ `
varying vec3 vWorld;
varying vec3 vN;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vN = normal;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const ROD_FRAG = /* glsl */ `
${FOG_GLSL}
uniform vec3 uFringe;
varying vec3 vWorld;
varying vec3 vN;
void main() {
  float lit = 0.55 + 0.45 * max(vN.z, 0.0) + 0.2 * max(-vN.y, 0.0);
  gl_FragColor = fogged(vec4(uFringe * lit, 1.0), vWorld);
}
`;

const _dir = new Vector3();
const _p = new Vector3();

/** how high the view reaches on the plane z, and how far its top corners stand from x */
function viewAt(camera: PerspectiveCamera, x: number, z: number): { top: number; side: number } {
  camera.updateMatrixWorld();
  const o = camera.position;
  let top = -Infinity;
  let side = 0;
  for (const [nx, ny] of [
    [-1, 1],
    [1, 1],
    [0, 1],
  ] as const) {
    _p.set(nx, ny, 0.5).unproject(camera);
    _dir.copy(_p).sub(o).normalize();
    // a ray that never reaches the plane: fall back to a generous size
    if (_dir.z > -1e-4) return { top: o.y + 40, side: 40 };
    const t = (z - o.z) / _dir.z;
    top = Math.max(top, o.y + _dir.y * t);
    side = Math.max(side, Math.abs(o.x + _dir.x * t - x));
  }
  return { top, side };
}

/** 0 to 1 over the move, eased at both ends */
function eased(age: number, delay: number, time: number): number {
  const u = Math.min(1, Math.max(0, (age - delay) / Math.max(0.01, time)));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

registerFx({
  kind: 'stage-curtain',
  create(spec, ctx) {
    const width = pNum(spec, 'width', 24);
    const height = pNum(spec, 'height', 12);
    const move = pStr(spec, 'move', 'hang');
    const time = pNum(spec, 'time', 2.4);
    const delay = pNum(spec, 'delay', 0);
    const hem = pNum(spec, 'hem', 0);
    const colour = pStr(spec, 'colour', '');
    const red = colour ? pig(colour) : pig('curtain-red');
    const deep = colour ? scale(red, 0.4) : pig('curtain-dark');
    const light = colour ? lighten(red, 0.35) : pig('curtain-light');
    // one material a half, both holding the scene's shared uniforms by reference
    const half = (side: -1 | 1) =>
      new ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          ...ctx.shared,
          uSide: { value: side },
          uW: { value: width },
          uH: { value: height },
          uHem: { value: hem },
          uLift: { value: 0 },
          uOpen: { value: 0 },
          uSway: { value: Math.min(1, Math.max(0, pNum(spec, 'sway', 0.35))) },
          uAge: { value: 0 },
          uFolds: { value: Math.max(1, pNum(spec, 'folds', 9)) },
          uRed: { value: v3(red) },
          uDeep: { value: v3(deep) },
          uLight: { value: v3(light) },
          uFringe: { value: v3(pig('fringe')) },
        },
        side: DoubleSide,
        // the cloth is opaque: it writes depth and hides what stands behind it
        depthWrite: true,
        depthTest: true,
      });
    const mats = [half(-1), half(1)];
    // enough columns that a fold is a curve, few rows: it hangs straight. the halves are separate
    // meshes, so nothing stretches across the gap when they part
    const geo = new PlaneGeometry(1, 1, ctx.small ? 64 : 120, 6);
    const g = new Group();
    for (const mat of mats) {
      const m = new Mesh(geo, mat);
      // the shader places every vertex, so the plane's own unit bounds mean nothing
      m.frustumCulled = false;
      m.renderOrder = 2;
      g.add(m);
    }
    // a hanging in a room needs something to hang from; the stage's own curtain hangs in the flies
    let rod: { geo: BoxGeometry; mat: ShaderMaterial } | null = null;
    if (pBool(spec, 'rod', false)) {
      const rg = new BoxGeometry(width + 0.4, 0.11, 0.11);
      const rm = new ShaderMaterial({ vertexShader: ROD_VERT, fragmentShader: ROD_FRAG, uniforms: { ...ctx.shared, uFringe: { value: v3(pig('fringe')) } } });
      const r = new Mesh(rg, rm);
      r.position.set(0, height + 0.06, 0.05);
      g.add(r);
      rod = { geo: rg, mat: rm };
    }
    const fit = pBool(spec, 'fit', false);
    return {
      object: g,
      update(f) {
        g.position.set(f.at[0], f.at[1], f.at[2]);
        if (fit) {
          // a front curtain is cut to the view it hangs in: just taller and wider than what the
          // camera sees at its depth, so the whole of its rise is seen on any screen
          const { top, side } = viewAt(f.camera, f.at[0], f.at[2]);
          const h = Math.max(1, top - f.at[1] + 0.25);
          const w = Math.max(width * 0.25, 2 * side + 0.6);
          for (const mat of mats) {
            mat.uniforms.uH.value = h;
            mat.uniforms.uW.value = w;
          }
        }
        const k = eased(f.age, delay, time);
        // up is 1, down is 0; shut is 0, open is 1
        const lift = move === 'rise' ? k : move === 'fall' ? 1 - k : 0;
        const open = move === 'part' ? k : move === 'close' ? 1 - k : 0;
        for (const mat of mats) {
          mat.uniforms.uLift.value = lift;
          mat.uniforms.uOpen.value = open;
          // a still keeps the cloth as it hangs: no breath
          mat.uniforms.uAge.value = f.calm ? 0 : f.age;
        }
        // hidden once it has flown out of sight, so it costs nothing while the play goes on
        g.visible = lift < 0.999;
      },
      dispose() {
        geo.dispose();
        for (const mat of mats) mat.dispose();
        rod?.geo.dispose();
        rod?.mat.dispose();
      },
    };
  },
});
