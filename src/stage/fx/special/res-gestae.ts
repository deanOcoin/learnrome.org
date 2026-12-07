import { CanvasTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, PlaneGeometry, Vector4, type IUniform } from 'three';
import { css, lighten, mix, type RGB } from '../../engine/colour';
import { lensShift } from '../../engine/camera';
import { FOG_GLSL } from '../../engine/glsl';
import { premultiplied } from '../../engine/particles';
import { pBool, pNum, pStr, registerFx } from '../registry';

/**
 * Latin capitals cut into the picture as a mason cuts them, made for Augustus's own account of
 * his life (the Res Gestae, set up in bronze at his tomb and copied in stone across the empire).
 * the letters are laid out once on a canvas; the chisel's place along each line is worked out from
 * the effect's age, and behind it every stroke goes in shallow and deepens. the look's own pass
 * does the carving: in stone a dark stroke becomes a deep cut with old red paint in it.
 * evaluated from its age like every effect, so a still or a seek shows exactly what is cut by then.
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
uniform vec3 uInk;
uniform vec3 uShallow;
uniform float uDeepen;
varying vec2 vUv;
varying vec3 vWorld;
void main() {
  float a = texture2D(uMap, vUv).a;
  if (a < 0.01) discard;
  // the row this pixel belongs to: its top and bottom in v, where the chisel is, how fast it goes
  float rev = -1.0;
  float spd = 1.0;
  for (int i = 0; i < ${MAX_ROWS}; i++) {
    if (float(i) >= uN) break;
    vec4 r = uRows[i];
    if (vUv.y <= r.x && vUv.y > r.y) { rev = r.z; spd = r.w; }
  }
  float behind = rev - vUv.x;
  float on = smoothstep(0.0, 0.006, behind);
  if (on <= 0.0) discard;
  // seconds since the chisel passed here: a fresh cut is shallow and pale, then it deepens
  float aged = clamp(behind / max(spd * uDeepen, 1e-5), 0.0, 1.0);
  vec3 col = mix(uShallow, uInk, aged);
  float k = a * on * mix(0.6, 1.0, aged);
  gl_FragColor = fogged(vec4(col * k, k), vWorld);
}
`;

interface Glyph {
  readonly ch: string;
  readonly x0: number;
  readonly x1: number;
}

interface Row {
  /** canvas pixels: top and bottom of the row's band, and the ink's left and right */
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly glyphs: readonly Glyph[];
}

interface Laid {
  readonly canvas: HTMLCanvasElement;
  readonly rows: readonly Row[];
  /** canvas pixels of one ordinary letter's height */
  readonly cap: number;
}

// roman capitals as near as a browser's serif comes: no font is loaded for it, so nothing can arrive late
const FONT = '"Trajan Pro", "Cinzel", "Times New Roman", Times, "Noto Serif", Georgia, serif';

/** the lines laid out on a canvas, each word parted from the next by a triangular stop */
function layOut(lines: readonly string[], o: { readonly maxW: number; readonly first: number }): Laid {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) throw new Error('res-gestae: no 2d canvas');
  // measure at a working size, then scale everything to fit the widest line in maxW
  const F0 = 100;
  const sizeOf = (i: number) => (i === 0 ? F0 * o.first : F0);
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
  const widest = Math.max(...lines.map((l, i) => widthOf(l, sizeOf(i))));
  const pad = 0.3;
  const k = Math.min(1.6, (o.maxW - 2 * pad * F0) / widest);
  probe.font = `500 ${F0}px ${FONT}`;
  const capRatio = Math.max(0.55, Math.min(0.8, (probe.measureText('H').actualBoundingBoxAscent || 68) / F0));
  const gap = 0.62;
  const heights = lines.map((_, i) => sizeOf(i) * k * capRatio);
  const cap = F0 * k * capRatio;
  const W = Math.ceil(widest * k + 2 * pad * F0 * k);
  const H = Math.ceil(heights.reduce((a, b) => a + b, 0) + cap * gap * (lines.length - 1) + cap * 1.2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(4, W);
  canvas.height = Math.max(4, H);
  const g = canvas.getContext('2d');
  if (!g) throw new Error('res-gestae: no 2d canvas');
  g.fillStyle = 'rgb(255, 255, 255)';
  g.textBaseline = 'alphabetic';
  const rows: Row[] = [];
  let y = cap * 0.6;
  lines.forEach((line, i) => {
    const f = sizeOf(i) * k;
    const h = heights[i];
    const w = widthOf(line, sizeOf(i)) * k;
    let x = (W - w) / 2;
    const base = y + h;
    const glyphs: Glyph[] = [];
    const words = line.split(' ').filter(Boolean);
    g.font = `500 ${f}px ${FONT}`;
    words.forEach((word, wi) => {
      for (const ch of word) {
        const cw = g.measureText(ch).width;
        g.fillText(ch, x, base);
        glyphs.push({ ch, x0: x, x1: x + cw });
        x += cw + track * f;
      }
      if (wi < words.length - 1) {
        // the stop: a small triangle at half the letters' height, its point down, as cut at Ankara
        const cx = x - track * f + (stop * f) / 2;
        const cy = base - h * 0.48;
        const s = h * 0.085;
        g.beginPath();
        g.moveTo(cx - s, cy - s * 0.8);
        g.lineTo(cx + s, cy - s * 0.8);
        g.lineTo(cx, cy + s);
        g.closePath();
        g.fill();
        glyphs.push({ ch: ' ', x0: x - track * f, x1: x - track * f + stop * f });
        x += stop * f;
      }
    });
    const half = (cap * gap) / 2;
    rows.push({ top: Math.max(0, y - half), bottom: Math.min(H, base + half), left: (W - w) / 2, right: (W - w) / 2 + w, glyphs });
    y = base + cap * gap;
  });
  return { canvas, rows, cap };
}

/** long lines broken at the word nearest their middle, for a narrow screen */
function narrowed(lines: readonly string[], most: number): string[] {
  const out: string[] = [];
  for (const line of lines) {
    if (line.length <= most) {
      out.push(line);
      continue;
    }
    const words = line.split(' ');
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
    out.push(words.slice(0, best).join(' '), words.slice(best).join(' '));
  }
  return out.slice(0, MAX_ROWS);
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
  kind: 'res-gestae',
  create(spec, ctx) {
    const lines = pStr(spec, 'text', 'RES GESTAE DIVI AVGVSTI')
      .split('|')
      .map((l) => l.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, MAX_ROWS);
    const world = pBool(spec, 'world', false);
    const cx = pNum(spec, 'x', 0.5);
    const cy = pNum(spec, 'y', 0.2);
    const widthP = pNum(spec, 'width', world ? 4 : 0.78);
    const size = pNum(spec, 'size', 0.05);
    const first = Math.max(0.5, pNum(spec, 'first', 1));
    const time = Math.max(0, pNum(spec, 'time', 6));
    const deepen = Math.max(0.05, pNum(spec, 'deepen', 0.7));
    const maxW = ctx.small ? 1024 : 2048;

    // the ink the look cuts deepest; a fresh cut is that ink halfway to the stone
    const ink: RGB = css(ctx.paint.mode === 'silhouette' ? ctx.paint.body : ctx.paint.ink);
    const paper: RGB = ctx.paint.paper ? css(ctx.paint.paper) : lighten(ink, 0.6);
    const shallow = mix(ink, paper, 0.55);

    const wide = layOut(lines, { maxW, first });
    const narrowLines = narrowed(lines, 18);
    const narrow = narrowLines.length > lines.length ? layOut(narrowLines, { maxW: Math.round(maxW * 0.62), first }) : wide;
    const tWide = texture(wide.canvas);
    const tNarrow = narrow === wide ? tWide : texture(narrow.canvas);

    const rowsU = Array.from({ length: MAX_ROWS }, () => new Vector4());
    const uniforms: Record<string, IUniform> = {
      ...ctx.shared,
      uMap: { value: tWide },
      uRows: { value: rowsU },
      uN: { value: 0 },
      uInk: { value: [ink[0], ink[1], ink[2]] },
      uShallow: { value: [shallow[0], shallow[1], shallow[2]] },
      uDeepen: { value: deepen },
    };
    const mat = premultiplied({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthWrite: true, depthTest: true });
    mat.side = DoubleSide;
    const geo = new PlaneGeometry(1, 1);
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    // drawn after the scene's own cut-outs, so a figure passing behind never hides a letter
    mesh.renderOrder = 50;

    /** the chisel's place: for each row of a layout, how far along it is cut at this age */
    const pace = (laid: Laid) => {
      const total = laid.rows.reduce((s, r) => s + (r.right - r.left) + laid.cap * 1.4, 0);
      return { total, perS: time > 0 ? total / time : Infinity };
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
        const p = useNarrow ? paceNarrow : paceWide;
        const tex = useNarrow ? tNarrow : tWide;
        const W = laid.canvas.width;
        const H = laid.canvas.height;
        uniforms.uMap.value = tex;

        // how far the chisel has come, in canvas pixels along the rows laid end to end
        let done = Number.isFinite(p.perS) ? Math.max(0, f.age) * p.perS : Infinity;
        laid.rows.forEach((r, i) => {
          const len = r.right - r.left;
          const fresh = len + laid.cap * 1.4;
          const speedU = Number.isFinite(p.perS) ? p.perS / W : 1;
          // a finished row reads as long cut; one not reached yet, as nothing
          let at: number;
          if (done >= fresh) at = r.right / W + speedU * deepen * 4;
          else if (done <= 0) at = -1;
          else at = (r.left + Math.min(len, done)) / W;
          done -= fresh;
          rowsU[i].set(1 - r.top / H, 1 - r.bottom / H, at, speedU);
        });
        uniforms.uN.value = laid.rows.length;

        if (world) {
          const w = widthP;
          mesh.position.set(f.at[0], f.at[1], f.at[2]);
          mesh.quaternion.identity();
          mesh.scale.set(w, (w * H) / W, 1);
          return;
        }
        // fixed to the view: half a metre ahead of the eye, sized to the view at that distance. an
        // upright phone's frame takes more of the width (the tablet's handles), so the block is
        // narrower there, and the lens slides the picture down on it: the block slides back up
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
        mesh.translateY((0.5 - cy) * viewH + (lensShift(cam.aspect) * viewH) / 2);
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
