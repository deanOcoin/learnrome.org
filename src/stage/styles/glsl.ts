/**
 * the shared GLSL every style's finishing pass may call. post.ts puts it after the uniforms (so
 * it can read tScene, tDepth, uRes, uTime, uSeed and uAspect) and before the style's own `post`.
 *
 * GLSL 1 style, compiled by three as GLSL ES 3, written for phones as much as for desktops:
 * hashes without sine (sine of a big number is noise on a phone's precision), lattice indices
 * wrapped so hash inputs stay small, no pow() of a negative base, only small fixed loops. never
 * name anything `texture` (three defines texture2D as it) or `luminance` (three defines one).
 *
 * units: `uv` runs 0 to 1 over the frame, y up. `sq(uv)` is the same point in units of the
 * frame's short side (so circles stay round and a band is as thick on a phone as on a desktop,
 * relative to the screen); `centred(uv)` is that with the origin in the middle.
 */
export const GLSL_LIB = /* glsl */ `
#define LR_PI 3.14159265
#define LR_TAU 6.28318531

// ---------------------------------------------------------------- frame units

vec2 onePx() { return 1.0 / uRes; }
float shortSide() { return min(uRes.x, uRes.y); }
// the frame in units of its short side, origin bottom left
vec2 sq(vec2 uv) { return uv * uRes / min(uRes.x, uRes.y); }
// the same, origin in the middle
vec2 centred(vec2 uv) { return (uv - 0.5) * uRes / min(uRes.x, uRes.y); }
// the frame's half size in short-side units
vec2 halfSize() { return 0.5 * uRes / min(uRes.x, uRes.y); }
// an edge a pixel and a half wide, for signed distances in short-side units (negative inside)
float fillSd(float d) {
  float w = 1.2 / min(uRes.x, uRes.y);
  return 1.0 - smoothstep(-w, w, d);
}

// ---------------------------------------------------------------- hashes and noise

float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// value noise, smooth, 0 to 1. the lattice wraps every 289 cells: seamless, and small numbers
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * (3.0 - 2.0 * f);
  i = mod(i, 289.0);
  vec2 j = mod(i + 1.0, 289.0);
  float a = hash12(i);
  float b = hash12(vec2(j.x, i.y));
  float c = hash12(vec2(i.x, j.y));
  float d = hash12(j);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// fractal noise, 0 to 1: five octaves, each turned so the lattice never lines up
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    s += a * vnoise(p);
    p = r * p * 2.03 + 17.1;
    a *= 0.5;
  }
  return s / 0.96875;
}
// three octaves, for where five cost too much
float fbm3(vec2 p) {
  float s = 0.5 * vnoise(p);
  mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
  p = r * p * 2.03 + 17.1;
  s += 0.25 * vnoise(p);
  p = r * p * 2.03 + 17.1;
  s += 0.125 * vnoise(p);
  return s / 0.875;
}

// cells on a jittered grid. x: distance to the nearest cell edge (in cell units); y: the cell's
// id, 0 to 1; zw: the cell's centre, in the same units as p. jitter 0 is a plain grid; keep it
// under 0.8 (the edge search looks only at the nearest cell's neighbours)
vec4 voronoi(vec2 p, float jitter) {
  vec2 n = floor(p);
  vec2 f = p - n;
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.5 + (hash22(mod(n + g, 289.0)) - 0.5) * jitter;
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
      }
    }
  }
  float ed = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = 0.5 + (hash22(mod(n + g, 289.0)) - 0.5) * jitter;
      vec2 r = g + o - f;
      vec2 dr = r - mr;
      if (dot(dr, dr) > 0.00001) ed = min(ed, dot(0.5 * (mr + r), normalize(dr)));
    }
  }
  vec2 cell = mod(n + mg, 289.0);
  return vec4(ed, hash12(cell + 0.37), p + mr);
}

// tesserae set in rows, as a mosaicist lays them: the rows wander a little, the stones in a row
// are of uneven widths and heights. same answer as voronoi: x the distance to the stone's edge
// (cell units, under nought in the mortar), y its id, zw its centre
vec4 tessera(vec2 p, float jitter) {
  p.y += 0.22 * sin(p.x * 0.19 + 1.3) + 0.12 * sin(p.x * 0.53);
  float row = floor(p.y);
  float fy = p.y - row;
  float rw = mod(row, 289.0);
  float shift = hash12(vec2(rw, 1.7)) * 7.0;
  float xs = p.x + shift;
  float k = floor(xs);
  float a = k + (hash12(vec2(mod(k, 289.0), rw)) - 0.5) * jitter;
  float b = k + 1.0 + (hash12(vec2(mod(k + 1.0, 289.0), rw)) - 0.5) * jitter;
  if (xs < a) {
    b = a;
    k -= 1.0;
    a = k + (hash12(vec2(mod(k, 289.0), rw)) - 0.5) * jitter;
  } else if (xs > b) {
    a = b;
    k += 1.0;
    b = k + 1.0 + (hash12(vec2(mod(k + 1.0, 289.0), rw)) - 0.5) * jitter;
  }
  vec2 id2 = vec2(mod(k, 289.0) + 0.5, rw + 0.3);
  float t0 = (hash12(id2 + 4.1) - 0.5) * jitter * 0.35;
  float t1 = (hash12(id2 + 9.7) - 0.5) * jitter * 0.35;
  float dx = min(xs - a, b - xs);
  float dy = min(fy - t0, 1.0 + t1 - fy);
  // the centre back in p's own units (the rows' wander taken off again)
  float cx = (a + b) * 0.5 - shift;
  float cy = row + 0.5 + (t0 + t1) * 0.5 - (0.22 * sin(cx * 0.19 + 1.3) + 0.12 * sin(cx * 0.53));
  return vec4(min(dx, dy), hash12(id2), vec2(cx, cy));
}

// ---------------------------------------------------------------- reading the frame

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

// tDepth holds linear depth, 0 near to 1 far. a person at 10 m, a town at 200 m and a ridge at
// 3 km would all crowd near nought, so the styles read it on a log scale: the empty sky is 1
float depthP(float lin) { return clamp(log2(1.0 + max(lin, 0.0) * 1023.0) * 0.1, 0.0, 1.0); }
float depthAt(vec2 uv) { return depthP(texture2D(tDepth, uv).r); }
// how far a thing stands out from the background: 0 for the sky or the field, toward 1 near
float nearAt(vec2 uv) { return 1.0 - depthAt(uv); }

// the strength of the edges in a texture's brightness round uv; px is one step in uv
vec2 sobelGrad(sampler2D t, vec2 uv, vec2 px) {
  float a = luma(texture2D(t, uv + px * vec2(-1.0, 1.0)).rgb);
  float b = luma(texture2D(t, uv + px * vec2(0.0, 1.0)).rgb);
  float c = luma(texture2D(t, uv + px * vec2(1.0, 1.0)).rgb);
  float d = luma(texture2D(t, uv + px * vec2(-1.0, 0.0)).rgb);
  float e = luma(texture2D(t, uv + px * vec2(1.0, 0.0)).rgb);
  float f = luma(texture2D(t, uv + px * vec2(-1.0, -1.0)).rgb);
  float g = luma(texture2D(t, uv + px * vec2(0.0, -1.0)).rgb);
  float h = luma(texture2D(t, uv + px * vec2(1.0, -1.0)).rgb);
  return vec2((c + 2.0 * e + h) - (a + 2.0 * d + f), (a + 2.0 * b + c) - (f + 2.0 * g + h));
}
float sobel(sampler2D t, vec2 uv, vec2 px) { return length(sobelGrad(t, uv, px)); }

// a surface's normal with brightness read as height (bright is high): a carving lit from the
// frame. k is how deep the carving is
vec3 embossLuma(sampler2D t, vec2 uv, vec2 px, float k) {
  float l = luma(texture2D(t, uv - vec2(px.x, 0.0)).rgb);
  float r = luma(texture2D(t, uv + vec2(px.x, 0.0)).rgb);
  float d = luma(texture2D(t, uv - vec2(0.0, px.y)).rgb);
  float u = luma(texture2D(t, uv + vec2(0.0, px.y)).rgb);
  return normalize(vec3((l - r) * k, (d - u) * k, 1.0));
}
// the same with nearness read as height: what is nearer stands further out, as in a relief
// where the far things are carved shallow
vec3 embossDepth(vec2 uv, vec2 px, float k) {
  float l = nearAt(uv - vec2(px.x, 0.0));
  float r = nearAt(uv + vec2(px.x, 0.0));
  float d = nearAt(uv - vec2(0.0, px.y));
  float u = nearAt(uv + vec2(0.0, px.y));
  return normalize(vec3((l - r) * k, (d - u) * k, 1.0));
}

// ---------------------------------------------------------------- surfaces

// paper: a soft cloudy unevenness and a fine tooth, about 1 on average. p in short-side units
float paperTex(vec2 p) {
  float cloud = fbm3(p * 5.0 + 3.7);
  float tooth = vnoise(p * 420.0);
  float laid = vnoise(vec2(p.x * 30.0, p.y * 600.0));
  return 0.93 + cloud * 0.09 + (tooth - 0.5) * 0.05 + (laid - 0.5) * 0.025;
}

// papyrus: strips of pith laid across over strips laid along, beaten into one sheet. x is the
// brightness (about 1), y how near a strip's edge this is (1 on the seam)
vec2 fibres(vec2 p) {
  float wy = p.y * 17.0 + (vnoise(vec2(p.x * 1.7, p.y * 4.0)) - 0.5) * 0.9;
  float sy = fract(wy);
  float hy = hash12(vec2(mod(floor(wy), 289.0), 3.1));
  float seamH = 1.0 - smoothstep(0.0, 0.07, min(sy, 1.0 - sy));
  float alongH = vnoise(vec2(p.x * 9.0, p.y * 420.0)) * 0.6 + vnoise(vec2(p.x * 3.0, p.y * 160.0)) * 0.4;
  float wx = p.x * 13.0 + (vnoise(vec2(p.y * 1.3, p.x * 4.0)) - 0.5) * 0.9;
  float sx = fract(wx);
  float seamV = 1.0 - smoothstep(0.0, 0.05, min(sx, 1.0 - sx));
  float alongV = vnoise(vec2(p.x * 420.0, p.y * 9.0));
  float fine = vnoise(vec2(p.x * 14.0, p.y * 900.0));
  float b = 0.94 + (hy - 0.5) * 0.07 + (alongH - 0.5) * 0.2 + (fine - 0.5) * 0.08 + (alongV - 0.5) * 0.025;
  b -= seamH * 0.06 + seamV * 0.012;
  return vec2(b, max(seamH, seamV * 0.25));
}

// a woven cloth: threads across and along, x the light through it (about 1)
float weave(vec2 p, float threads) {
  vec2 t = p * threads;
  float a = 0.5 + 0.5 * sin(t.x * LR_TAU);
  float b = 0.5 + 0.5 * sin(t.y * LR_TAU);
  float over = step(0.5, fract(floor(t.x) * 0.5 + floor(t.y) * 0.5));
  return 0.9 + 0.1 * mix(a * (1.0 - b * 0.4), b * (1.0 - a * 0.4), over);
}

// ---------------------------------------------------------------- frames

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// the greek key: p.x along the band, p.y from 0 at its foot to 2 at its head, in steps of the
// key; the distance to the key's line (draw it where that is under about 0.2). one turn every
// 3 steps, one unbroken line, as a vase painter ran it
float meander(vec2 p) {
  vec2 q = vec2(mod(p.x, 3.0), p.y);
  float d = segDist(q, vec2(0.0, 0.0), vec2(0.0, 2.0));
  d = min(d, segDist(q, vec2(0.0, 2.0), vec2(2.0, 2.0)));
  d = min(d, segDist(q, vec2(2.0, 2.0), vec2(2.0, 1.0)));
  d = min(d, segDist(q, vec2(2.0, 1.0), vec2(1.0, 1.0)));
  d = min(d, segDist(q, vec2(1.0, 1.0), vec2(1.0, 0.0)));
  d = min(d, segDist(q, vec2(1.0, 0.0), vec2(3.0, 0.0)));
  d = min(d, segDist(q, vec2(3.0, 0.0), vec2(3.0, 2.0)));
  d = min(d, segDist(q, vec2(-2.0, 0.0), vec2(0.0, 0.0)));
  return d;
}

// a rounded box: signed distance from p to a box of half size b with corners of radius r
float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// how far inside the frame's edge p is (centred units): the distance to the nearest edge
float edgeDist(vec2 c) {
  vec2 h = halfSize();
  return min(h.x - abs(c.x), h.y - abs(c.y));
}

// a coin's field: signed distance to a circle of radius r (short-side units) round the middle
float roundel(vec2 c, float r) { return length(c) - r; }

// a ring of n beads (a coin's dotted border) at radius r, each of radius b: distance to the
// nearest bead's edge
float beads(vec2 c, float r, float n, float b) {
  float a = atan(c.y, c.x);
  float step1 = LR_TAU / n;
  float k = floor(a / step1 + 0.5);
  float a0 = k * step1;
  vec2 centre = vec2(cos(a0), sin(a0)) * r;
  return length(c - centre) - b;
}

// ---------------------------------------------------------------- the finish

// film grain, -0.5 to 0.5: a new field 24 times a second, the same at the same time
float grain(vec2 uv, float t) {
  float frame = mod(floor(t * 24.0), 61.0);
  float cell = max(1.0, min(uRes.x, uRes.y) / 760.0);
  vec2 p = mod(floor(uv * uRes / cell), 1024.0);
  return hash13(vec3(p, frame + 1.0)) - 0.5;
}

// darkening toward the edges, 0 in the middle to 1 in the corners, the same on any shape of screen
float vignetteOf(vec2 uv) {
  vec2 c = (uv - 0.5) * 2.0;
  return smoothstep(0.55, 1.45, length(c));
}
`;
