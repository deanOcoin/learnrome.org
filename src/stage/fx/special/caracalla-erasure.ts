import { CanvasTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PlaneGeometry, Vector4, type IUniform } from 'three';
import { css, lighten, mix, type RGB } from '../../engine/colour';
import { FOG_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * an inscription with a name hacked out of it, made for Geta: after his murder in December 211
 * his brother had his name cut from the stone all over the empire, and on their father's arch in
 * the Forum the hollow was filled with new words. the letters are laid out once on a canvas, the
 * old ones in the red channel and the new ones in the green, and everything else is worked out
 * from the effect's age: how far the first cutting has come, where the erasing chisel is, how far
 * the new words are cut. so a still or a seek shows exactly the stone as it stands by then.
 * the look's own pass does the carving, as for the res-gestae effect.
 */

const MAX_ROWS = 8;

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
uniform vec4 uRows[${MAX_ROWS}];
uniform float uN;
uniform vec4 uBand;
uniform float uHack;
uniform float uRecut;
uniform float uRecutSpd;
uniform vec3 uInk;
uniform vec3 uShallow;
uniform vec3 uPale;
uniform float uDeepen;
uniform float uAspect;
varying vec2 vUv;
varying vec3 vWorld;

float eHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float eNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(eHash(i), eHash(i + vec2(1.0, 0.0)), u.x), mix(eHash(i + vec2(0.0, 1.0)), eHash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec4 tx = texture2D(uMap, vUv);
  float old = tx.r * tx.a;
  float neu = tx.g * tx.a;
  // noise in square steps over the block, about a letter's width to a cell at 1.0
  vec2 q = vec2(vUv.x * uAspect, vUv.y) * 9.0;
  float bandH = max(uBand.z - uBand.w, 1e-4);
  // the hollow's edges are ragged, as a chisel leaves them
  float ragY = (eNoise(q * 3.1) - 0.5) * 0.16 * bandH;
  float ragX = (eNoise(q * 2.3 + 11.0) - 0.5) * 0.25 * bandH / uAspect;
  float inBand = step(uBand.w + ragY, vUv.y) * step(vUv.y, uBand.z - ragY) * step(uBand.x + ragX, vUv.x) * step(vUv.x, uBand.y - ragX);
  // the chisel's front, itself uneven
  float front = uHack + (eNoise(q * 4.0 + 5.0) - 0.5) * 0.5 * bandH / uAspect;
  float hacked = inBand * step(vUv.x, front);

  vec3 col;
  float k;
  if (hacked > 0.5) {
    // the floor of the hollow: pocked and uneven, darker than the face, a ghost of the old letters in it
    float n = eNoise(q * 6.0) * 0.55 + eNoise(q * 17.0 + 3.0) * 0.45;
    col = mix(uShallow, uInk, 0.12 + 0.42 * n);
    col = mix(col, uInk, old * 0.22);
    // where the chisel has just passed the stone is fresh and pale, and grey dust lies in it
    float fresh = 1.0 - smoothstep(0.0, 1.6 * bandH / uAspect, front - vUv.x);
    col = mix(col, uPale, fresh * 0.55 * (0.6 + 0.4 * n));
    k = 1.0;
    // the new words cut into the hollow behind their own chisel
    float behind = uRecut - vUv.x;
    float on = smoothstep(0.0, 0.006, behind) * neu;
    float aged = clamp(behind / max(uRecutSpd * uDeepen, 1e-5), 0.0, 1.0);
    col = mix(col, mix(uShallow, uInk, aged), on * mix(0.7, 1.0, aged));
  } else {
    // the first cutting, row by row, as the res-gestae effect does it
    float rev = -1.0;
    float spd = 1.0;
    for (int i = 0; i < ${MAX_ROWS}; i++) {
      if (float(i) >= uN) break;
      vec4 r = uRows[i];
      if (vUv.y <= r.x && vUv.y > r.y) { rev = r.z; spd = r.w; }
    }
    float behind = rev - vUv.x;
    float on = smoothstep(0.0, 0.006, behind);
    float a = old * on;
    if (a < 0.01) discard;
    float aged = clamp(behind / max(spd * uDeepen, 1e-5), 0.0, 1.0);
    col = mix(uShallow, uInk, aged);
    k = a * mix(0.6, 1.0, aged);
  }
  gl_FragColor = fogged(vec4(col * k, k), vWorld);
}
`;

interface Row {
  /** canvas pixels: the row's band, and the ink's left and right */
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  /** the line of the text this row comes from */
  readonly src: number;
}

interface Laid {
  readonly canvas: HTMLCanvasElement;
  readonly rows: readonly Row[];
  readonly cap: number;
  /** canvas pixels: the hollow the chisel makes, round every row of the erased line */
  readonly band: { readonly x0: number; readonly x1: number; readonly top: number; readonly bottom: number } | null;
  /** canvas pixels: where the new words run, left to right */
  readonly recut: { readonly left: number; readonly right: number } | null;
}

// roman capitals as near as a browser's serif comes: no font is loaded for it, so nothing can arrive late
const FONT = '"Trajan Pro", "Cinzel", "Times New Roman", Times, "Noto Serif", Georgia, serif';

/**
 * the rows laid out on a canvas, words parted by triangular stops: the old letters in red, and
 * in the erased line's rows the new words over them in green
 */
function layOut(rows: readonly string[], src: readonly number[], erased: number, recut: readonly string[], o: { readonly maxW: number; readonly first: number }): Laid {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) throw new Error('caracalla-erasure: no 2d canvas');
  const F0 = 100;
  const sizeOf = (i: number) => (src[i] === 0 ? F0 * o.first : F0);
  const track = 0.07;
  const stop = 0.42;
  const measure = (s: string, f: number) => {
    probe.font = `500 ${f}px ${FONT}`;
    return probe.measureText(s).width;
  };
  const widthOf = (line: string, f: number) => {
    const words = line.split(' ').filter(Boolean);
    let w = 0;
    words.forEach((word, wi) => {
      for (const ch of word) w += measure(ch, f) + track * f;
      if (wi < words.length - 1) w += stop * f;
    });
    return Math.max(1, w - track * f);
  };
  // the erased line's rows, in order, and the new words that go in each
  const erasedRows = rows.map((_, i) => i).filter((i) => src[i] === erased);
  const newOf = (i: number) => recut[erasedRows.indexOf(i)] ?? '';
  const widest = Math.max(...rows.map((l, i) => Math.max(widthOf(l, sizeOf(i)), src[i] === erased && newOf(i) ? widthOf(newOf(i), sizeOf(i)) : 0)));
  const pad = 0.34;
  const k = Math.min(1.6, (o.maxW - 2 * pad * F0) / widest);
  probe.font = `500 ${F0}px ${FONT}`;
  const capRatio = Math.max(0.55, Math.min(0.8, (probe.measureText('H').actualBoundingBoxAscent || 68) / F0));
  const gap = 0.7;
  const heights = rows.map((_, i) => sizeOf(i) * k * capRatio);
  const cap = F0 * k * capRatio;
  const W = Math.ceil(widest * k + 2 * pad * F0 * k);
  const H = Math.ceil(heights.reduce((a, b) => a + b, 0) + cap * gap * (rows.length - 1) + cap * 1.3);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(4, W);
  canvas.height = Math.max(4, H);
  const g = canvas.getContext('2d');
  if (!g) throw new Error('caracalla-erasure: no 2d canvas');
  g.textBaseline = 'alphabetic';
  // the two sets of letters add, so where new and old cross both channels keep their share
  g.globalCompositeOperation = 'lighter';

  const write = (line: string, f: number, h: number, base: number, fill: string) => {
    const w = widthOf(line, f / k) * k;
    let x = (W - w) / 2;
    g.fillStyle = fill;
    g.font = `500 ${f}px ${FONT}`;
    const words = line.split(' ').filter(Boolean);
    words.forEach((word, wi) => {
      for (const ch of word) {
        g.fillText(ch, x, base);
        x += g.measureText(ch).width + track * f;
      }
      if (wi < words.length - 1) {
        // the stop: a small triangle at half the letters' height, its point down
        const cx = x - track * f + (stop * f) / 2;
        const cy = base - h * 0.48;
        const s = h * 0.085;
        g.beginPath();
        g.moveTo(cx - s, cy - s * 0.8);
        g.lineTo(cx + s, cy - s * 0.8);
        g.lineTo(cx, cy + s);
        g.closePath();
        g.fill();
        x += stop * f;
      }
    });
    return { left: (W - w) / 2, right: (W - w) / 2 + w };
  };

  const out: Row[] = [];
  let band: { x0: number; x1: number; top: number; bottom: number } | null = null;
  let re: { left: number; right: number } | null = null;
  let y = cap * 0.65;
  rows.forEach((line, i) => {
    const f = sizeOf(i) * k;
    const h = heights[i];
    const base = y + h;
    const ink = write(line, f, h, base, 'rgb(255, 0, 0)');
    const half = (cap * gap) / 2;
    const top = Math.max(0, y - half);
    const bottom = Math.min(H, base + half);
    out.push({ top, bottom, left: ink.left, right: ink.right, src: src[i] });
    if (src[i] === erased) {
      // the hollow takes in the letters with a little stone round them, and the new words' run
      let left = ink.left;
      let right = ink.right;
      const nw = newOf(i);
      if (nw) {
        const ni = write(nw, f, h, base, 'rgb(0, 255, 0)');
        left = Math.min(left, ni.left);
        right = Math.max(right, ni.right);
        re = re ? { left: Math.min(re.left, ni.left), right: Math.max(re.right, ni.right) } : { left: ni.left, right: ni.right };
      }
      const m = cap * 0.28;
      const b = { x0: left - m, x1: right + m, top: y - cap * 0.22, bottom: base + cap * 0.2 };
      band = band ? { x0: Math.min(band.x0, b.x0), x1: Math.max(band.x1, b.x1), top: Math.min(band.top, b.top), bottom: Math.max(band.bottom, b.bottom) } : b;
    }
    y = base + cap * gap;
  });
  return { canvas, rows: out, cap, band, recut: re };
}

/** a line broken at the word nearest its middle */
function halve(line: string): [string, string] {
  const words = line.split(' ');
  if (words.length < 2) return [line, ''];
  let best = 1;
  let bestD = Infinity;
  let run = 0;
  for (let i = 0; i < words.length - 1; i++) {
    run += words[i].length + 1;
    const d = Math.abs(run - line.length / 2);
    if (d < bestD) {
      bestD = d;
      best = i + 1;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

/** for a narrow screen: long lines in two rows, and the new words split to match the erased line */
function narrowed(lines: readonly string[], erased: number, recut: string, most: number): { rows: string[]; src: number[]; recut: string[] } {
  const rows: string[] = [];
  const src: number[] = [];
  let re: string[] = recut ? [recut] : [];
  lines.forEach((line, i) => {
    const long = line.length > most || (i === erased && recut.length > most);
    if (!long) {
      rows.push(line);
      src.push(i);
      return;
    }
    const [a, b] = halve(line);
    rows.push(a, b);
    src.push(i, i);
    if (i === erased && recut) re = [...halve(recut)];
  });
  return { rows: rows.slice(0, MAX_ROWS), src: src.slice(0, MAX_ROWS), recut: re };
}

function texture(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = NoColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = 4;
  return t;
}

registerFx({
  kind: 'caracalla-erasure',
  create(spec, ctx) {
    const lines = pStr(spec, 'text', 'IMP CAES M AVRELIO ANTONINO AVG|ET P SEPTIMIO GETAE|S P Q R')
      .split('|')
      .map((l) => l.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, MAX_ROWS);
    const erased = Math.round(pNum(spec, 'line', 1));
    const recut = pStr(spec, 'recut', '').trim().toUpperCase();
    const start = Math.max(0, pNum(spec, 'start', 1));
    const hackTime = Math.max(0.1, pNum(spec, 'time', 4));
    const restart = pNum(spec, 'restart', start + hackTime + 0.6);
    const retime = Math.max(0.1, pNum(spec, 'retime', 3));
    const cutTime = Math.max(0, pNum(spec, 'cut', 0));
    const world = pBool(spec, 'world', false);
    const cx = pNum(spec, 'x', 0.5);
    const cy = pNum(spec, 'y', 0.22);
    const widthP = pNum(spec, 'width', world ? 4 : 0.8);
    const size = pNum(spec, 'size', 0.05);
    const first = Math.max(0.5, pNum(spec, 'first', 1));
    const deepen = Math.max(0.05, pNum(spec, 'deepen', 0.7));
    const maxW = ctx.small ? 1024 : 2048;

    // the ink the look cuts deepest; a fresh cut is that ink halfway to the stone, fresh stone paler still
    const ink: RGB = css(ctx.paint.mode === 'silhouette' ? ctx.paint.body : ctx.paint.ink);
    const paper: RGB = ctx.paint.paper ? css(ctx.paint.paper) : lighten(ink, 0.6);
    const shallow = mix(ink, paper, 0.55);
    const pale = lighten(paper, 0.35);

    const wide = layOut(lines, lines.map((_, i) => i), erased, recut ? [recut] : [], { maxW, first });
    const n = narrowed(lines, erased, recut, 20);
    const narrow = n.rows.length > lines.length ? layOut(n.rows, n.src, erased, n.recut, { maxW: Math.round(maxW * 0.62), first }) : wide;
    const tWide = texture(wide.canvas);
    const tNarrow = narrow === wide ? tWide : texture(narrow.canvas);

    const rowsU = Array.from({ length: MAX_ROWS }, () => new Vector4());
    const uniforms: Record<string, IUniform> = {
      ...ctx.shared,
      uMap: { value: tWide },
      uRows: { value: rowsU },
      uN: { value: 0 },
      uBand: { value: new Vector4(-1, -1, -1, -1) },
      uHack: { value: -1 },
      uRecut: { value: -1 },
      uRecutSpd: { value: 1 },
      uInk: { value: [ink[0], ink[1], ink[2]] },
      uShallow: { value: [shallow[0], shallow[1], shallow[2]] },
      uPale: { value: [pale[0], pale[1], pale[2]] },
      uDeepen: { value: deepen },
      uAspect: { value: 1 },
    };
    const mat = premultiplied({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthWrite: true, depthTest: true });
    mat.side = DoubleSide;
    const geo = new PlaneGeometry(1, 1);
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    // drawn after the scene's own cut-outs, so a figure passing behind never hides a letter
    mesh.renderOrder = 50;

    const pace = (laid: Laid) => {
      const total = laid.rows.reduce((s, r) => s + (r.right - r.left) + laid.cap * 1.4, 0);
      return cutTime > 0 ? total / cutTime : Infinity;
    };
    const paceWide = pace(wide);
    const paceNarrow = narrow === wide ? paceWide : pace(narrow);

    return {
      object: mesh,
      ready: () => true,
      update(f) {
        const cam = f.camera;
        const useNarrow = !world && cam.aspect < 1 && narrow !== wide;
        const laid = useNarrow ? narrow : wide;
        const perS = useNarrow ? paceNarrow : paceWide;
        const W = laid.canvas.width;
        const H = laid.canvas.height;
        uniforms.uMap.value = useNarrow ? tNarrow : tWide;
        uniforms.uAspect.value = W / H;

        // the first cutting: a finished row reads as long cut, one not reached yet as nothing
        let done = Number.isFinite(perS) ? Math.max(0, f.age) * perS : Infinity;
        laid.rows.forEach((r, i) => {
          const len = r.right - r.left;
          const fresh = len + laid.cap * 1.4;
          const speedU = Number.isFinite(perS) ? perS / W : 1;
          let at: number;
          if (done >= fresh) at = r.right / W + speedU * deepen * 4 + 1;
          else if (done <= 0) at = -1;
          else at = (r.left + Math.min(len, done)) / W;
          done -= fresh;
          rowsU[i].set(1 - r.top / H, 1 - r.bottom / H, at, speedU);
        });
        uniforms.uN.value = laid.rows.length;

        // the hollow, and how far along it the erasing chisel has come by now
        const b = laid.band;
        if (b) {
          (uniforms.uBand.value as Vector4).set(b.x0 / W, b.x1 / W, 1 - b.top / H, 1 - b.bottom / H);
          const u = Math.min(1, Math.max(0, (f.age - start) / hackTime));
          // eased a little at both ends: the first blows are tentative, the last tidy
          const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
          uniforms.uHack.value = f.age < start ? -1 : b.x0 / W + (e * (b.x1 - b.x0)) / W + (u >= 1 ? 1 : 0);
        } else {
          uniforms.uHack.value = -1;
        }
        const rc = laid.recut;
        if (rc && recut) {
          const len = (rc.right - rc.left) / W;
          const spd = len / retime;
          uniforms.uRecutSpd.value = spd;
          const age = f.age - restart;
          uniforms.uRecut.value = age <= 0 ? -1 : age >= retime ? rc.right / W + spd * deepen * 4 + 1 : rc.left / W + age * spd;
        } else {
          uniforms.uRecut.value = -1;
        }

        if (world) {
          const w = widthP;
          mesh.position.set(f.at[0], f.at[1], f.at[2]);
          mesh.quaternion.identity();
          mesh.scale.set(w, (w * H) / W, 1);
          return;
        }
        // fixed to the view: half a metre ahead of the eye, sized to the view at that distance,
        // narrower on an upright phone (the tablet's handles), and slid back up past the lens shift
        const D = 0.5;
        const viewH = 2 * D * Math.tan((cam.fov * Math.PI) / 360);
        const viewW = viewH * cam.aspect;
        const most = widthP * (cam.aspect < 1 ? 0.84 : 1);
        let h = ((size * viewH) / laid.cap) * H;
        let w = (h * W) / H;
        if (w > most * viewW) {
          w = most * viewW;
          h = (w * H) / W;
        }
        mesh.position.copy(cam.position);
        mesh.quaternion.copy(cam.quaternion);
        mesh.translateX((cx - 0.5) * viewW);
        // the lens's own slide as applied this frame (none in a coin or emblem scene), not the default for the aspect
        mesh.translateY((0.5 - cy) * viewH + (cam.projectionMatrix.elements[9] * viewH) / 2);
        mesh.translateZ(-D);
        mesh.scale.set(w, h, 1);
      },
      dispose() {
        geo.dispose();
        mat.dispose();
        tWide.dispose();
        if (tNarrow !== tWide) tNarrow.dispose();
      },
    };
  },
});
